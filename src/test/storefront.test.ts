import { describe, expect, it } from "vitest";
import { isAuthorial, isPhysical, purchaseLabel, seasonalThemes } from "../data/storefront";
import type { Product } from "../data/products";
const product = (changes: Partial<Product> = {}): Product => ({ id: "1", title: "Painel de Natal", price: 10, category: "Datas Comemorativas", month: 12, theme: "Natal, PDF pronto para imprimir", audience: "Educação Infantil", image: "original.jpg", hotmartUrl: "https://go.hotmart.com/EXEMPLO?ap=abc", ...changes });
describe("organização da loja", () => {
  it("separa produtos físicos e autorais dos PDFs afiliados", () => {
    expect(isPhysical(product())).toBe(false);
    expect(isAuthorial(product({ title: "Atelier de Bolso — Jornada Acompanhada" }))).toBe(true);
    expect(isAuthorial(product({ title: "Baralho de Escuta Criativa" }))).toBe(true);
    expect(isPhysical(product({hotmartUrl: "https://amzn.to/abc"}))).toBe(true);
    expect(isPhysical(product({hotmartUrl: "https://meli.la/abc"}))).toBe(true);
  });
  it("mantém o texto de compra conforme a loja", () => {
    expect(purchaseLabel(product())).toBe("Adquirir material");
    expect(purchaseLabel(product({hotmartUrl: "https://www.amazon.com.br/dp/abc?tag=original"}))).toBe("Ver na Amazon");
    expect(purchaseLabel(product({hotmartUrl: "https://meli.la/abc"}))).toBe("Ver no Mercado Livre");
  });
  it("vira de dezembro para janeiro, limita sugestões e ignora físicos e formato", () => {
    const products = [product(), product({title:"Acolhida",month:1,theme:"Acolhida"}), product({title:"Carnaval",month:2,theme:"Carnaval"}), product({month:12,theme:"Luminária",hotmartUrl:"https://amzn.to/abc"})];
    expect(seasonalThemes(products,12)).toEqual(["Natal", "Volta às aulas"]);
    expect(seasonalThemes(products,1)).toEqual(["Volta às aulas", "Carnaval"]);
  });
});
