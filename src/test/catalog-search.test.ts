import { describe, expect, it } from "vitest";
import { matchesCatalogFilters } from "../data/catalog";
import type { Product } from "../data/products";
const product: Product = {id:"busca",title:"Painel Boas-vindas",description:"Proposta de ano novo para 2027.",price:10,category:"Kits para Sala",theme:"Volta às aulas, acolhimento",audience:"Educação Infantil",month:1,image:"original.jpg",hotmartUrl:"https://go.hotmart.com/exemplo"};
describe("busca em todo o cadastro público do produto", () => {
  it.each(["boas vindas", "VOLTA AS AULAS", "acolhimento", "Kits para Sala", "educacao infantil", "janeiro", "ano novo", "2027", "2027 ano novo", "acolhimento painel"])("encontra %s", search => {
    expect(matchesCatalogFilters(product,{search})).toBe(true);
  });
  it("não inventa uma edição de outro ano", () => {
    expect(matchesCatalogFilters(product,{search:"2028"})).toBe(false);
  });
});
