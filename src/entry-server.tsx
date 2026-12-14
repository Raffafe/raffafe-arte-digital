import { readFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import {
  catalogCalendar, catalogPaths, categoryPath, dbToProduct, getCollection, getProduct,
  HOME, productDescription, productPath, productTitle, SITE_URL, type DbProduct,
} from "./data/catalog";
import type { Product } from "./data/products";
import PublicPage, { type CatalogSnapshot } from "./pages/PublicPage";
import { relatedProducts } from "./pages/ProductDetails";

const sharingImage = SITE_URL + "/raffafe-compartilhamento.webp";
const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]!);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

async function readProducts() {
  const pageSize = 500;
  const url = new URL("/rest/v1/produtos", import.meta.env.VITE_SUPABASE_URL);
  url.searchParams.set("select", "*");
  url.searchParams.set("ativo", "eq.true");
  url.searchParams.set("order", "destaque_ordem.desc.nullslast,created_at.desc,id.asc");
  url.searchParams.set("limit", String(pageSize));

  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const products: Product[] = [];
  for (let offset = 0; ; offset += pageSize) {
    url.searchParams.set("offset", String(offset));
    const response = await fetch(url, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Supabase catalog status: " + response.status);
    const rows: DbProduct[] = await response.json();
    products.push(...rows.filter((row) => row.ativo).map(dbToProduct));
    if (rows.length < pageSize) return products;
  }
}

function structuredProductName(title: string) {
  const name = title.trim().replace(/\s+/g, " ");
  return name.match(/^.{1,150}(?=\s|$)/)?.[0] ?? "Produto Raffafe";
}

const instantDelivery = { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" };

const digitalOfferDetails = {
  shippingDetails: {
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "BRL" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "BR" },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: instantDelivery,
      transitTime: instantDelivery,
    },
  },
  hasMerchantReturnPolicy: {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "BR",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 7,
  },
};

function productSchema(product: Product, url: string, image: string) {
  const breadcrumbs = [
    { name: "Início", item: SITE_URL + "/" },
    { name: product.category, item: SITE_URL + categoryPath(product.category) },
    { name: product.title, item: url },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: structuredProductName(product.title),
        brand: { "@type": "Brand", name: "Raffafe" },
        description: productDescription(product),
        image,
        url,
        ...(product.hotmartUrl !== "#" && {
          offers: {
            "@type": "Offer",
            price: product.price.toFixed(2),
            priceCurrency: "BRL",
            availability: "https://schema.org/InStock",
            url,
            ...(/^https?:\/\/go\.hotmart\.com(?:\/|$)/i.test(product.hotmartUrl) && digitalOfferDetails),
          },
        }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem", position: index + 1, ...crumb,
        })),
      },
    ],
  };
}

function metaSummary(text: string) {
  const summary = text.replace(/\s+/g, " ").trim();
  if (summary.length <= 165) return summary;
  return summary.slice(0, 165).replace(/\s+\S*$/, "").replace(/[:,;.!?]+$/, "") + "…";
}

function head(path: string, products: Product[], product?: Product) {
  const collection = getCollection(path, products);
  const title = product ? productTitle(product)
    : collection ? collection.heading + " | Raffafe"
    : path === "/atividades" ? "Atividades criativas para a sua turma | Raffafe" : HOME.title;
  const description = product ? metaSummary(productDescription(product))
    : collection?.intro ?? (path === "/atividades"
      ? "Atividades artísticas e ideias criativas em vídeo para o planejamento da sua turma."
      : HOME.description);
  const url = SITE_URL + (product ? productPath(product) : collection?.canonical ?? (path === "/loja" ? "/" : path));
  const image = product ? new URL(product.image, SITE_URL).href : sharingImage;
  return [
    "<title>" + escape(title) + "</title>",
    '<meta name="description" content="' + escape(description) + '">',
    '<link rel="canonical" href="' + escape(url) + '">',
    ...Object.entries({
      "og:type": product ? "product" : "website",
      "og:locale": "pt_BR",
      "og:site_name": "Raffafe.arte",
      "og:url": url,
      "og:title": title,
      "og:description": description,
      "og:image": image,
      "og:image:alt": product?.title ?? "Raffafe.arte",
    }).map(([key, value]) => '<meta property="' + key + '" content="' + escape(value) + '">'),
    ...Object.entries({
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
      "twitter:image:alt": product?.title ?? "Raffafe.arte",
    }).map(([key, value]) => '<meta name="' + key + '" content="' + escape(value) + '">'),
    product ? '<script type="application/ld+json">' + safeJson(productSchema(product, url, image)) + "</script>" : "",
  ].join("\n");
}

function sitemap(products: Product[]) {
  const entries = new Map<string, string | undefined>();
  for (const path of catalogPaths(products)) entries.set(path, undefined);
  for (const product of products) {
    const date = product.lastmod ? new Date(product.lastmod) : null;
    entries.set(productPath(product), date && !Number.isNaN(date.valueOf()) ? date.toISOString() : undefined);
  }

  return '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + [...entries].map(([path, date]) =>
      "<url><loc>" + escape(SITE_URL + path) + "</loc>" + (date ? "<lastmod>" + date + "</lastmod>" : "") + "</url>",
    ).join("\n") + "\n</urlset>\n";
}

const template = () => readFile(new URL("./template.html", import.meta.url), "utf8");

export default async function catalog(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  const request = new URL(req.url ?? "/", SITE_URL);
  const routedPath = request.searchParams.get("__catalog_path") ?? request.pathname;
  const path = routedPath.replace(/\/$/, "") || "/";
  const send = (status: number, type: string, body: string) => {
    res.writeHead(status, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store" });
    res.end(req.method === "HEAD" ? undefined : body);
  };

  try {
    const products = path === "/atividades" ? [] : await readProducts();
    if (path === "/sitemap.xml") {
      send(200, "application/xml", sitemap(products));
      return;
    }

    const product = getProduct(path, products);
    if (product && productPath(product) !== path) {
      res.writeHead(301, { Location: productPath(product), "Cache-Control": "no-store" }).end();
      return;
    }
    const found = ["/", "/loja", "/atividades"].includes(path) || Boolean(product || getCollection(path, products));
    const snapshot: CatalogSnapshot = {
      calendar: catalogCalendar(),
      products: path === "/atividades" ? undefined : product ? [product, ...relatedProducts(product, products)] : found ? products : [],
    };
    const body = renderToString(<StaticRouter location={path}><PublicPage snapshot={snapshot} /></StaticRouter>);
    const html = (await template())
      .replace(/<!-- catalog-head:start -->[\s\S]*?<!-- catalog-head:end -->/, () =>
        found ? head(path, products, product) : '<title>Página não encontrada | Raffafe</title><meta name="robots" content="noindex">',
      )
      .replace('<div id="root"></div>', () =>
        '<div id="root">' + body + '</div><script id="catalog-snapshot" type="application/json">'
        + safeJson(snapshot) + "</script>",
      );
    send(found ? 200 : 404, "text/html", html);
  } catch (error) {
    console.error("Could not render the public catalog", error);
    res.setHeader("Retry-After", "60");
    send(503, "text/plain", "Catálogo temporariamente indisponível. Tente novamente em instantes.");
  }
}
