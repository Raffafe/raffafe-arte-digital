import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ProductSection } from "@/components/ProductSection";
import { ProductFilters } from "@/components/ProductFilters";
import { ActivitiesSection } from "@/components/ActivitiesSection";
import { ContactCard } from "@/components/ContactCard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MONTHS, type Category, type Product } from "@/data/products";
import { getCollection, HOME, isPdf, slugify, TOP_PAGES } from "@/data/catalog";

interface IndexProps {
  products: Product[];
  loading: boolean;
  pathname: string;
  calendar: { month: number; year: number };
}

const Index = ({ products, loading, pathname, calendar }: IndexProps) => {
  const page = getCollection(pathname, products);
  const isActivities = pathname === "/atividades";
  const isHome = pathname === "/" || pathname === "/loja";
  const [search, setSearch] = useState(page?.search ?? "");
  const [category, setCategory] = useState<Category | "all">(page?.category ?? "all");
  const [month, setMonth] = useState<number | "all">(page?.month ?? "all");
  const [tab, setTab] = useState<"loja" | "atividades">(isActivities ? "atividades" : "loja");
  const currentMonth = calendar.month;
  const nextMonth = (currentMonth % 12) + 1;
  const normalizedSearch = search.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    if (month !== "all" && p.month !== month) return false;
    if (page?.pdfOnly && !isPdf(p)) return false;
    if (page?.audience && !page.audience.test(slugify(p.audience).replace(/-/g, " "))) return false;
    const searchable = [p.title, p.theme, p.category, p.audience].join(" ").toLowerCase();
    return searchable.includes(normalizedSearch);
  });

  const hasActiveFilter = category !== "all" || month !== "all" || normalizedSearch.length > 0;
  const current = filtered.filter((p) => p.month === currentMonth);
  const next = filtered.filter((p) => p.month === nextMonth);
  const evergreen = filtered.filter((p) => p.month == null);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader search={search} onSearchChange={setSearch} />

      <main className="container mx-auto px-4 pb-16 flex-1">
        <Tabs value={tab} onValueChange={(v) => setTab(v as "loja" | "atividades")} className="mt-2">
          <TabsList className="mx-auto flex w-fit rounded-full bg-card/70 backdrop-blur border border-border/60 p-1 shadow-card-soft">
            <TabsTrigger value="loja" className="rounded-full px-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Loja
            </TabsTrigger>
            <TabsTrigger value="atividades" className="rounded-full px-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Atividades
            </TabsTrigger>
          </TabsList>

          <TabsContent value="loja" className="mt-8 space-y-2">
            {(isHome || page) && (
              <div className="mx-auto mb-6 max-w-3xl text-center">
                <h1 className="font-display text-3xl md:text-4xl text-foreground">{page?.heading ?? HOME.heading}</h1>
                <p className="mt-2 text-muted-foreground">{page?.intro ?? HOME.intro}</p>
                <nav aria-label="Materiais por mês ou tema" className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-primary">
                  {Object.entries(TOP_PAGES).map(([href, item]) =>
                    page?.canonical !== href && <a className="underline underline-offset-4" href={href} key={href}>{item.label}</a>,
                  )}
                </nav>
              </div>
            )}

            {!page?.pdfOnly && (
              <ProductFilters
                category={category}
                month={month}
                onCategoryChange={setCategory}
                onMonthChange={setMonth}
                onClear={() => {
                  setCategory("all");
                  setMonth("all");
                }}
              />
            )}

            {loading ? (
              <p role="status" className="py-10 text-center text-muted-foreground">Carregando materiais…</p>
            ) : page || hasActiveFilter ? (
              <ProductSection
                subtitle="Resultados"
                title={`${filtered.length} ${filtered.length === 1 ? "material encontrado" : "materiais encontrados"}`}
                products={filtered}
              />
            ) : (
              <>
                {current.length > 0 && (
                  <ProductSection subtitle={MONTHS[currentMonth - 1] + " • agora"} title="Materiais do mês" products={current} />
                )}
                {next.length > 0 && (
                  <ProductSection subtitle={MONTHS[nextMonth - 1] + " • em breve"} title="Prepare-se para o próximo mês" products={next} />
                )}
                {evergreen.length > 0 && (
                  <ProductSection subtitle="Sempre disponíveis" title="Outros materiais" products={evergreen} />
                )}
                {current.length + next.length + evergreen.length === 0 && (
                  <ProductSection title="Materiais disponíveis" products={filtered} />
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="atividades" className="mt-8">
            {isActivities && <h1 className="font-display text-3xl text-foreground">Atividades criativas para a sua turma</h1>}
            <ActivitiesSection onGoToShop={() => { window.location.href = "/loja"; }} />
          </TabsContent>
        </Tabs>
      </main>

      <ContactCard />

      <footer className="border-t border-border/60 bg-card/40 backdrop-blur">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          Feito com carinho • Raffafe.arte © {calendar.year}
        </div>
      </footer>
    </div>
  );
};

export default Index;
