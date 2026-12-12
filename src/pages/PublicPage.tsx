import { useLocation } from "react-router-dom";
import { catalogCalendar, getCollection, getProduct } from "@/data/catalog";
import type { Product } from "@/data/products";
import { useActiveProducts } from "@/hooks/useProducts";
import Index from "./Index";
import NotFound from "./NotFound";
import { ProductDetails } from "./ProductDetails";

export interface CatalogSnapshot {
  products?: Product[];
  calendar: ReturnType<typeof catalogCalendar>;
}

export default function PublicPage({ snapshot }: { snapshot?: CatalogSnapshot }) {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "") || "/";
  const { products, loading } = useActiveProducts(snapshot?.products);

  if (path.startsWith("/produto/")) {
    if (loading) return <p role="status">Carregando material…</p>;
    const product = getProduct(path, products);
    return product ? <ProductDetails product={product} products={products} /> : <NotFound />;
  }

  if (!["/", "/loja", "/atividades"].includes(path) && !getCollection(path, products) && !loading) {
    return <NotFound />;
  }

  return <Index key={path} pathname={path} products={products} loading={loading} calendar={snapshot?.calendar ?? catalogCalendar()} />;
}
