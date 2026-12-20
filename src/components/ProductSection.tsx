import { useState } from "react";
import { ProductCard } from "./ProductCard";
import type { Product } from "@/data/products";

interface Props {
  title: string;
  subtitle?: string;
  emptyMessage?: string;
  products: Product[];
  preview?: boolean;
  onViewAll?: () => void;
}

export const ProductSection = ({ title, subtitle, products, preview = false, onViewAll, emptyMessage = "Em breve, novos materiais por aqui." }: Props) => {
  const [limit, setLimit] = useState(12);
  const visible = products.slice(0, preview ? 4 : limit);
  return (
    <section className="py-7">
      <div className="mb-6">
        {subtitle && (
          <p className="text-xs uppercase tracking-[0.2em] text-primary/80 font-medium">
            {subtitle}
          </p>
        )}
        <h2 className="font-display text-3xl md:text-4xl text-foreground mt-1">
          {title}
        </h2>
        {preview && products.length > 4 && <button className="mt-2 text-sm text-primary underline underline-offset-4" onClick={onViewAll}>Ver todos ({products.length})</button>}
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl bg-card/60 border border-dashed border-border p-10 text-center text-muted-foreground">
          {emptyMessage}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
      {!preview && products.length > limit && <button className="mt-6 rounded-full border border-border px-6 py-3" onClick={() => setLimit(n => n + 12)}>Mostrar mais</button>}
    </section>
  );
};
