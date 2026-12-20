import { CATEGORIES, MONTHS, type Product } from "./products";

export interface DbProduct {
  id: string;
  titulo: string;
  preco: number;
  categoria: string;
  mes: number | null;
  tema: string | null;
  publico: string | null;
  imagem_url: string | null;
  link_hotmart: string | null;
  ativo: boolean;
  ordem: number;
  destaque_ordem: number | null;
  created_at: string;
  updated_at?: string | null;
  slug?: string | null;
  descricao?: string | null;
}

export const SITE_URL = "https://raffafe.com.br";
export const PURCHASE_REL = "sponsored nofollow noopener";
export const HOME = {
  title: "Recursos pedagógicos em PDF para imprimir | Raffafe",
  description: "Kits e atividades em PDF prontos para imprimir para educação infantil e anos iniciais: volta às aulas, datas comemorativas e materiais por mês para professoras.",
  heading: "Recursos pedagógicos prontos para imprimir",
  intro: "Materiais em PDF para educação infantil e anos iniciais do ensino fundamental. Escolha por mês ou tema, compre e receba o arquivo para imprimir e usar em sala.",
};

export const slugify = (text: string) => text.normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

export const dbToProduct = (row: DbProduct): Product => ({
  id: row.id,
  title: row.titulo,
  slug: row.slug?.trim() || (slugify(row.titulo).slice(0, 100).replace(/-$/, "") || "material") + "-" + row.id,
  description: row.descricao ?? "",
  lastmod: row.updated_at || row.created_at,
  price: Number(row.preco) || 0,
  category: row.categoria as Product["category"],
  month: row.mes,
  theme: row.tema ?? "",
  audience: row.publico ?? "",
  image: row.imagem_url ?? "/placeholder.svg",
  hotmartUrl: row.link_hotmart ?? "#",
});

export const productPath = (product: Product) => "/produto/" + encodeURIComponent(product.slug || product.id);
export const isPdf = (product: Product) => /\bpdf\b|pront[oa]s? para imprimir/i.test(
  [product.title, product.theme, product.description].join(" "),
) || /^https?:\/\/([a-z0-9-]+\.)*hotmart\.com(?:\/|$)/i.test(product.hotmartUrl);

export const monthPath = (month: number) => {
  const slug = slugify(MONTHS[month - 1]);
  return (month <= 2 || month === 12 ? "/" : "/loja/") + slug;
};

const categorySlug = (category: string) => slugify(category);
export const categoryPath = (category: string) => "/loja/" + categorySlug(category);
export const formatPrice = (price: number) => price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const TOP_PAGES = {
  "/volta-as-aulas": {
    heading: "Materiais de volta às aulas em PDF",
    intro: "Kits, painéis e dinâmicas de acolhimento em PDF, prontos para imprimir no primeiro dia de aula com turmas da educação infantil e dos anos iniciais.",
    label: "Volta às aulas",
  },
  "/janeiro": {
    heading: "Atividades de janeiro em PDF",
    intro: "Materiais de janeiro em PDF, prontos para imprimir, para educação infantil e anos iniciais. Encontre recursos de acolhimento, planejamento e temas do mês.",
    label: "Janeiro",
  },
  "/fevereiro": {
    heading: "Atividades de fevereiro e volta às aulas em PDF",
    intro: "Atividades de acolhimento, painéis e kits de volta às aulas em PDF para imprimir e usar com turmas da educação infantil e dos anos iniciais.",
    label: "Fevereiro",
  },
  "/dezembro": {
    heading: "Atividades de dezembro em PDF",
    intro: "Materiais em PDF para formatura, encerramento do ano letivo, Natal e as campanhas Dezembro Vermelho e Dezembro Laranja, para educação infantil e anos iniciais.",
    label: "Dezembro",
  },
  "/educacao-infantil": {
    heading: "Atividades para educação infantil em PDF",
    intro: "Materiais em PDF, prontos para imprimir, para trabalhar acolhimento, rotina e atividades lúdicas na educação infantil.",
    label: "Educação infantil",
  },
  "/anos-iniciais": {
    heading: "Atividades para os anos iniciais em PDF",
    intro: "Kits e atividades em PDF, prontos para imprimir, para os anos iniciais do ensino fundamental. Escolha recursos por tema para o planejamento da sua turma.",
    label: "Anos iniciais",
  },
};

const THEME_PAGES: Record<string, string> = {
  "copa-do-mundo": "Copa do Mundo",
  "festa-junina": "Festa Junina",
};

export interface Collection {
  heading: string;
  intro: string;
  canonical: string;
  category?: Product["category"];
  month?: number;
  extraMonthCategory?: Product["category"];
  search?: string;
  audience?: RegExp;
  pdfOnly?: boolean;
}

export function getCollection(path: string, products: Product[]): Collection | undefined {
  const top = TOP_PAGES[path as keyof typeof TOP_PAGES];
  if (top) {
    const collection = { heading: top.heading, intro: top.intro, canonical: path };
    if (path === "/janeiro") return { ...collection, month: 1 };
    if (path === "/fevereiro") return { ...collection, month: 2, extraMonthCategory: "Volta às Aulas" };
    if (path === "/dezembro") return { ...collection, month: 12 };
    if (path === "/volta-as-aulas") return { ...collection, category: "Volta às Aulas" };
    const audience = path === "/educacao-infantil"
      ? /\b(infantil|bercario|maternal|pre escola)\b/
      : /\b(anos iniciais|ensino fundamental|fundamental|[1-5] ano|[1-5]o ano)\b/;
    return { ...collection, audience, pdfOnly: true };
  }

  if (!/^\/loja\/[^/]+$/.test(path)) return;
  const slug = path.slice("/loja/".length);
  const month = MONTHS.findIndex((month) => slugify(month) === slug) + 1;
  if (month) {
    const canonical = monthPath(month);
    if (canonical !== path) return getCollection(canonical, products);
    const label = MONTHS[month - 1];
    return { heading: "Materiais de " + label.toLowerCase(), intro: "Explore os recursos de " + label.toLowerCase() + " para a turma.", canonical, month };
  }

  const category = [...CATEGORIES, "Criações Artísticas", ...products.map((p) => p.category)]
    .find((category) => categorySlug(category) === slug);
  if (category) {
    const canonical = category === "Volta às Aulas" ? "/volta-as-aulas" : path;
    return canonical === path
      ? { heading: category, intro: "Explore os materiais e produtos da categoria " + category + " na Raffafe.", canonical, category: category as Product["category"] }
      : getCollection(canonical, products);
  }

  const search = THEME_PAGES[slug];
  if (search) return { heading: search, intro: "Encontre atividades e materiais de " + search + " em PDF para imprimir e usar em sala.", canonical: path, search };
}

type CatalogFilters = Pick<Collection, "category" | "month" | "search" | "audience" | "pdfOnly" | "extraMonthCategory">;

export const normalizeCatalogSearch = (text: string) => text
  .replace(/<[^>]*>/g, " ")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function matchesCatalogFilters(product: Product, filters: CatalogFilters) {
  if (filters.category && product.category !== filters.category) return false;
  if (filters.month && product.month !== filters.month && !(filters.month === 2 && product.category === filters.extraMonthCategory)) return false;
  if (filters.pdfOnly && !isPdf(product)) return false;
  if (filters.audience && !filters.audience.test(slugify(product.audience).replace(/-/g, " "))) return false;
  const terms = normalizeCatalogSearch(filters.search ?? "").split(" ").filter(Boolean);
  if (!terms.length) return true;
  const text = normalizeCatalogSearch([
    product.title, product.theme, product.description, product.category,
    product.audience, product.month ? MONTHS[product.month - 1] : "",
  ].filter(Boolean).join(" "));
  return terms.every(term => text.includes(term));
}

export function catalogPaths(products: Product[]) {
  const candidates = new Set([
    ...Object.keys(TOP_PAGES),
    ...MONTHS.map((_, index) => monthPath(index + 1)),
    ...Object.keys(THEME_PAGES).map((slug) => "/loja/" + slug),
    ...[...CATEGORIES, "Criações Artísticas", ...products.map((p) => p.category)]
      .map(categoryPath),
  ]);
  const paths = new Set(["/", "/atividades", "/fevereiro", "/dezembro"]);
  for (const path of candidates) {
    const collection = getCollection(path, products);
    if (collection && products.some((product) => matchesCatalogFilters(product, collection))) {
      paths.add(collection.canonical);
    }
  }
  return paths;
}

export function getProduct(path: string, products: Product[]) {
  if (!/^\/produto\/[^/]+$/.test(path)) return;
  return products.find((product) => productPath(product) === path)
    ?? products.find((product) => path.endsWith("-" + product.id) && product.slug?.endsWith("-" + product.id));
}

export function productDescription(product: Product) {
  if (product.description?.trim()) return product.description;
  const format = isPdf(product) ? "Material em PDF pronto para imprimir." : "";
  const theme = product.theme.split(",").map((part) => part.trim())
    .filter((part) => part && !/^pdf pronto para imprimir$/i.test(part)).join(", ");
  return [
    product.title + ".",
    format,
    theme && "Temas: " + theme + ".",
    product.audience && "Indicado para " + product.audience.trim() + ".",
  ].filter(Boolean).join(" ");
}

export const productTitle = (product: Product) => {
  if (!isPdf(product)) return product.title + " | Raffafe";
  if (/\bpara imprimir\b/i.test(product.title)) return product.title + " | Raffafe";
  if (/\bpdf\b/i.test(product.title)) return product.title + " para imprimir | Raffafe";
  return product.title + " em PDF para imprimir | Raffafe";
};

export function catalogCalendar() {
  const date = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Lisbon", month: "numeric", year: "numeric" })
    .formatToParts(new Date());
  return {
    month: Number(date.find((part) => part.type === "month")?.value),
    year: Number(date.find((part) => part.type === "year")?.value),
  };
}
