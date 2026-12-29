import { isAuthorial, isPhysical, purchaseLabel } from "@/data/storefront";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice, productPath, PURCHASE_REL } from "@/data/catalog";
import type { Product } from "@/data/products";

export const ProductCard = ({ product }: { product: Product }) => {
  const price = formatPrice(product.price);
  const details = productPath(product);

  return (
    <Card className="group flex flex-col overflow-hidden bg-card-gradient border-border/60 shadow-card-soft hover:shadow-soft transition-smooth hover:-translate-y-1 rounded-2xl">
      <a href={details} className="block aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain"
        />
      </a>
      <div className="p-3 md:p-4 flex flex-1 flex-col gap-3">
        <Badge variant="secondary" className="bg-accent/60 text-accent-foreground font-normal">
          {isAuthorial(product) ? "Criação da Raffa" : isPhysical(product) ? "Produto físico" : "PDF para imprimir"}
        </Badge>
        <h3 className="font-display text-base md:text-lg leading-snug text-foreground line-clamp-2">
          <a href={details}>{product.title}</a>
        </h3>
        <div className="mt-auto flex flex-col items-start gap-3 pt-1">
          <span className="font-display text-xl text-primary">{price}</span>
          <Button
            asChild
            size="sm"
            className="purchase-button"
          >
            <a href={product.hotmartUrl} data-metric={product.hotmartUrl !== "#" ? "catalog_checkout_click" : undefined} rel={PURCHASE_REL} target="_blank" aria-label={`${purchaseLabel(product)}: ${product.title}`}>
              {purchaseLabel(product)}
            </a>
          </Button>
        </div>
      </div>
    </Card>
  );
};
