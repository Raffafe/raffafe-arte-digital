import { purchaseLabel } from "@/data/storefront";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactCard } from "@/components/ContactCard";
import { ProductSection } from "@/components/ProductSection";
import { Button } from "@/components/ui/button";
import { categoryPath, formatPrice, monthPath, productDescription, PURCHASE_REL } from "@/data/catalog";
import { MONTHS, type Product } from "@/data/products";

export const relatedProducts = (product: Product, products: Product[]) => {
  const others = products.filter((item) => item.id !== product.id);
  const sameCategory = others.filter((item) => item.category === product.category);
  const sameMonth = others.filter((item) => product.month && item.month === product.month && item.category !== product.category);
  return [...sameCategory, ...sameMonth].slice(0, 4);
};

export function ProductDetails({ product, products }: { product: Product; products: Product[] }) {
  const category = categoryPath(product.category);
  const month = product.month && MONTHS[product.month - 1] ? product.month : null;
  const related = relatedProducts(product, products);
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container mx-auto px-4 pb-16">
        <nav className="py-5 text-sm text-primary" aria-label="Caminho da página">
          <a className="underline" href="/">Início</a>
          <span aria-hidden="true"> / </span>
          <a className="underline" href={category}>{product.category}</a>
        </nav>

        <article className="grid gap-8 rounded-2xl border border-border/60 bg-card-gradient p-5 shadow-card-soft md:grid-cols-2 md:p-8">
          <img className="max-h-[36rem] w-full rounded-xl object-contain" src={product.image} alt={product.title} />
          <div className="space-y-4">
            <h1 className="font-display text-3xl leading-tight text-foreground md:text-4xl">{product.title}</h1>
            <p className="whitespace-pre-line text-muted-foreground">{productDescription(product)}</p>
            {month && <p className="text-sm"><a className="text-primary underline" href={monthPath(month)}>{MONTHS[month - 1]}</a></p>}
            <p className="font-display text-2xl text-primary">{formatPrice(product.price)}</p>
            {product.hotmartUrl !== "#" && (
              <Button asChild size="lg" className="purchase-button">
                <a href={product.hotmartUrl} data-metric="catalog_checkout_click" target="_blank" rel={PURCHASE_REL}>{purchaseLabel(product)}</a>
              </Button>
            )}
          </div>
        </article>
        {related.length > 0 && <ProductSection title="Materiais relacionados" products={related} />}
        <ContactCard />
      </main>
    </div>
  );
}
