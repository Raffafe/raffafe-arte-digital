import type { Product } from "./products";
export const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const isPhysical = (p: Product) => /amazon|amzn\.|meli\.|mercadolivre|mercadolibre/i.test(p.hotmartUrl) || ["Yoga & Bem-estar", "Livros", "Leitura & Aconchego"].includes(p.category);
export const isAuthorial = (p: Product) => !isPhysical(p) && /atelier de bolso|baralho de escuta criativa/i.test(p.title);
export const purchaseLabel = (p: Product) => /amazon|amzn\./i.test(p.hotmartUrl) ? "Ver na Amazon" : /meli\.|mercadolivre|mercadolibre/i.test(p.hotmartUrl) ? "Ver no Mercado Livre" : isPhysical(p) ? "Ver na loja" : "Adquirir material";
// Rótulos editoriais; a presença e a ordem dependem dos produtos publicados.
const topics: [string, RegExp][] = [
  ["Volta às aulas", /volta as aulas|acolhida|acolhimento|boas.vindas/],
  ["Janeiro Branco", /janeiro branco/], ["Janeiro Roxo", /janeiro roxo/],
  ["Carnaval", /carnaval/], ["Páscoa", /pascoa/],
  ["Dia da Mulher", /dia da mulher|dia das mulheres/],
  ["Água e natureza", /dia da agua|dia mundial da agua|dia da arvore|meio ambiente|natureza/],
  ["Dia das Mães", /dia das maes/], ["Festa Junina", /festa junina|arraia/],
  ["Férias", /ferias/], ["Dia dos Pais", /dia dos pais/],
  ["Folclore", /folclore|lendas brasileiras/], ["Independência do Brasil", /independencia/],
  ["Dia das Crianças", /dia das criancas/], ["Dia dos Professores", /dia dos professores/],
  ["Consciência Negra", /consciencia negra|antirracista|afro.brasileir/],
  ["Natal", /natal|natalin/], ["Formatura", /formatura|formandos/],
  ["Encerramento do ano", /encerramento|aula da saudade|fim de ano/],
  ["Dezembro Vermelho", /dezembro vermelho/], ["Dezembro Laranja", /dezembro laranja/],
  ["Alfabetização", /alfabetizacao|alfabeto/], ["Leitura", /leitura|literatura/],
  ["Emoções", /emocoes|socioemocional/], ["Inclusão", /inclusao|inclusiva/],
  ["Copa do Mundo", /copa do mundo/],
];
export const productThemes = (p: Product) => {
  const text = normalize(p.title + " " + p.theme);
  return topics.filter(([,pattern]) => pattern.test(text)).map(([label]) => label);
};
export const seasonalThemes = (products: Product[], month: number) => {
  const rank = (m: number) => {
    const counts = new Map<string, number>();
    products.filter(p => !isPhysical(p) && !isAuthorial(p) && p.month === m).forEach(p => productThemes(p).forEach(t => counts.set(t,(counts.get(t) ?? 0)+1)));
    return [...counts].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0],"pt")).map(([label]) => label);
  };
  const current = rank(month), next = rank(month % 12 + 1);
  return [...new Set([...current.slice(0,2), ...next.slice(0,1), ...current.slice(2), ...next.slice(1)])].slice(0,3);
};
