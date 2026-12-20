import { isAuthorial, isPhysical, seasonalThemes, productThemes } from "@/data/storefront";
import { useState, useEffect } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ProductSection } from "@/components/ProductSection";
import { ProductFilters } from "@/components/ProductFilters";
import { ActivitiesSection } from "@/components/ActivitiesSection";
import { ContactCard } from "@/components/ContactCard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MONTHS, type Category, type Product } from "@/data/products";
import { getCollection, HOME, matchesCatalogFilters, monthPath } from "@/data/catalog";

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
  const [theme, setTheme] = useState("");
  const [stage, setStage] = useState("");
  const [section, setSection] = useState("inicio");
  const [menuOpen, setMenuOpen] = useState(false);
  const go = (value: string) => { setSection(value); setTheme(""); setStage(""); setSearch(""); setMonth("all"); setCategory("all"); setTab("loja"); setMenuOpen(false); };
  useEffect(() => {
    const applyHash = () => { const key = window.location.hash.slice(1); if (["inicio", "digitais", "criacoes", "achadinhos", "ajuda"].includes(key)) go(key); };
    applyHash(); const query = new URLSearchParams(window.location.search).get("tema"); if (query) { go("digitais"); setTheme(query); }
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);
  const currentMonth = calendar.month;
  const nextMonth = (currentMonth % 12) + 1;
  const normalizedSearch = search.trim().toLowerCase();

  const filters = {
    ...page,
    category: category === "all" ? undefined : category,
    month: month === "all" ? undefined : month,
    search: normalizedSearch,
  };
  const globalSearch = isHome && section === "inicio" && normalizedSearch.length > 0;
  const selected = products.filter(p => globalSearch ? true : section === "criacoes" ? isAuthorial(p) : section === "achadinhos" ? isPhysical(p) : !isPhysical(p) && !isAuthorial(p));
  const filtered = (page ? products.filter(p => !page.month || (!isPhysical(p) && !isAuthorial(p))) : selected).filter((product) => matchesCatalogFilters(product, filters) && (!theme || productThemes(product).includes(theme)) && (!stage || new RegExp(stage, "i").test(product.audience)));

  const hasActiveFilter = category !== "all" || month !== "all" || normalizedSearch.length > 0 || !!theme || !!stage;
  const current = filtered.filter((p) => p.month === currentMonth);
  const next = filtered.filter((p) => p.month === nextMonth);
  const authorial = products.filter(isAuthorial);
  const physical = products.filter(isPhysical);
  const wellbeing = physical.filter(p => /yoga|bem-estar/i.test(p.category));
  const reading = physical.filter(p => !wellbeing.includes(p));
  const themes = seasonalThemes(products, currentMonth);
  const viewMonth = (value: number) => { go("digitais"); setMonth(value); };
  const nav = [["inicio", "Início"], ["digitais", "Materiais digitais"], ["criacoes", "Criações da Raffa"], ["achadinhos", "Achadinhos"], ["ajuda", "Ajuda"]];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <nav aria-label="Menu principal" className="border-b border-border/60 px-4 py-3">
        <button className="md:hidden rounded-full border px-4 py-2 text-sm" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰ Menu</button>
        <div className={`${menuOpen ? "flex" : "hidden"} md:flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-foreground`}>
          {nav.map(([key,label]) => page ? <a href={key === "inicio" ? "/" : "/#" + key} key={key}>{label}</a> : <button key={key} onClick={() => go(key)} aria-current={section === key ? "page" : undefined} className={section === key ? "text-primary underline underline-offset-4" : ""}>{label}</button>)}
        </div>
      </nav>

      <main className="container max-w-[1180px] mx-auto px-4 pb-16 flex-1">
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
                <h1 className="font-display text-2xl md:text-4xl text-foreground">{page?.heading ?? HOME.heading}</h1>
                <p className="mt-2 text-muted-foreground">{page?.intro ?? HOME.intro}</p>
                <nav aria-label="Materiais por mês ou tema" className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-primary">
                  {[currentMonth, nextMonth].map(m => <a className="underline underline-offset-4" href={monthPath(m)} key={m}>{MONTHS[m-1]}</a>)}
                  {themes.map(theme => <a className="underline underline-offset-4" key={theme} href={"/?tema=" + encodeURIComponent(theme)}>{theme}</a>)}
                  <a className="underline underline-offset-4" href="/educacao-infantil">Educação infantil</a>
                  <a className="underline underline-offset-4" href="/anos-iniciais">Anos iniciais</a>
                </nav>
              </div>
            )}

            <form role="search" className="mx-auto flex max-w-xl gap-2 py-4" onSubmit={e => { e.preventDefault(); setTab("loja"); }}>
              <label className="sr-only" htmlFor="catalog-search">Buscar materiais</label>
              <input id="catalog-search" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar materiais, temas, datas…" className="min-w-0 flex-1 rounded-full border border-border bg-card px-5 py-3 shadow-card-soft" />
              <button type="submit" className="rounded-full bg-[#80569e] px-4 py-3 text-sm font-medium text-white">Buscar</button>
            </form>
            {!page?.pdfOnly && section !== "ajuda" && (section !== "inicio" || !!page || hasActiveFilter) && (
              <ProductFilters
                themes={[...new Set(selected.flatMap(productThemes))].sort((a,b) => a.localeCompare(b,"pt"))}
                theme={theme} onThemeChange={setTheme} stage={stage} onStageChange={setStage} physical={section === "achadinhos"}
                category={category}
                month={month}
                onCategoryChange={setCategory}
                onMonthChange={setMonth}
                onClear={() => {
                  setCategory("all"); setSearch(""); setTheme(""); setStage("");
                  setMonth("all");
                }}
              />
            )}

            {loading ? (
              <p role="status" className="py-10 text-center text-muted-foreground">Carregando materiais…</p>
            ) : section === "ajuda" ? (
              <section className="mx-auto max-w-2xl py-10 space-y-4"><h2 className="font-display text-3xl">Como adquirir</h2><p>Escolha o material e clique em “Adquirir material”. A compra é concluída na página do produtor. Confira o conteúdo e as condições antes de comprar.</p><p>Nos achadinhos, os botões levam à loja parceira, onde você pode conferir preço, entrega e disponibilidade.</p><p>Alguns links são de afiliada: posso receber uma comissão, sem custo extra para você.</p></section>
            ) : page || hasActiveFilter || section !== "inicio" ? (
              <>
              <ProductSection
                subtitle="Resultados"
                title={section === "criacoes" ? "Criações da Raffa" : section === "achadinhos" ? "Achadinhos para professoras" : `${filtered.length} ${filtered.length === 1 ? "material encontrado" : "materiais encontrados"}`}
                products={filtered}
                emptyMessage={search.trim() ? `Não encontramos produtos para “${search.trim()}” nos títulos, temas, descrições, categorias ou público cadastrados. Tente outra palavra ou remova os filtros.` : "Nenhum produto corresponde aos filtros selecionados. Tente remover um filtro."}
              />
              {filtered.length === 0 && search.trim() && <div className="pb-8 text-sm text-muted-foreground"><p>Você também pode explorar estes temas relacionados:</p><div className="mt-3 flex flex-wrap gap-5 text-primary"><a className="underline" href="/janeiro">Materiais de janeiro</a><a className="underline" href="/volta-as-aulas">Volta às aulas</a></div>{/20\d{2}/.test(search) && <p className="mt-3">Confira o ano na descrição de cada produto. Estas sugestões não indicam uma edição de {search.match(/20\d{2}/)?.[0]}.</p>}</div>}
              </>
            ) : (
              <>
                {current.length > 0 && (
                  <ProductSection subtitle={MONTHS[currentMonth - 1] + " • agora"} title="Materiais do mês" products={current} preview onViewAll={() => viewMonth(currentMonth)} />
                )}
                {next.length > 0 && (
                  <ProductSection subtitle={MONTHS[nextMonth - 1] + " • em breve"} title="Prepare-se para o próximo mês" products={next} preview onViewAll={() => viewMonth(nextMonth)} />
                )}
                <div><ProductSection title="Criações da Raffa" subtitle="Materiais e experiências autorais" products={authorial} preview onViewAll={() => go("criacoes")} /></div>
                <section className="py-7"><h2 className="font-display text-3xl md:text-4xl">Achadinhos para professoras</h2><p className="mt-2 text-muted-foreground">Uma seleção para o cuidado e a inspiração na sua rotina.</p>
                  <ProductSection title="Yoga e bem-estar" products={wellbeing} preview onViewAll={() => { go("achadinhos"); setCategory("Yoga & Bem-estar"); }} />
                  <ProductSection title="Leitura e cantinho de criação" products={reading} preview onViewAll={() => go("achadinhos")} />
                  <p className="text-sm text-muted-foreground">Links de afiliada: posso receber uma comissão, sem custo extra para você. Confira preço e disponibilidade na loja parceira.</p>
                </section>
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
