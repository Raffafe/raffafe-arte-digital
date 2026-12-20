import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Index from "../pages/Index";
import type { Product } from "../data/products";
afterEach(cleanup);
it("mostra vitrines curtas e permite chegar ao catálogo completo sem mudar o link afiliado", () => {
  const products: Product[] = Array.from({length: 17}, (_, i) => ({id:String(i),title:`Natal ${i}`,price:10,category:"Datas Comemorativas",month:12,theme:"Natal",audience:"Educação Infantil",image:"original.jpg",hotmartUrl:`https://go.hotmart.com/teste${i}?ap=original`}));
  render(<Index products={products} loading={false} pathname="/" calendar={{month:12,year:2026}} />);
  expect(screen.getAllByRole("link",{name:/Adquirir material:/})).toHaveLength(4);
  expect(screen.getAllByRole("link",{name:/Adquirir material:/})[0].getAttribute("href")).toBe(products[0].hotmartUrl);
  fireEvent.click(screen.getByRole("button",{name:"Materiais digitais"}));
  expect(screen.getAllByRole("link",{name:/Adquirir material:/})).toHaveLength(12);
  fireEvent.click(screen.getByRole("button",{name:"Mostrar mais"}));
  expect(screen.getAllByRole("link",{name:/Adquirir material:/})).toHaveLength(17);
});
it("busca da página inicial inclui autorais, físicos e palavras da descrição", () => {
  const base: Product = {id:"autoral",title:"Atelier de Bolso",description:"Um encontro de criação",price:47,category:"Arte que Acolhe",month:null,theme:"Arte",audience:"Adultos",image:"original.jpg",hotmartUrl:"https://go.hotmart.com/original?ap=aff"};
  render(<Index products={[base,{...base,id:"fisico",title:"Livro de artes",hotmartUrl:"https://amzn.to/original"}]} loading={false} pathname="/" calendar={{month:12,year:2026}} />);
  fireEvent.change(screen.getByRole("searchbox",{name:"Buscar materiais"}),{target:{value:"atelier"}});
  expect(screen.getByRole("link",{name:/Adquirir material: Atelier/}).getAttribute("href")).toBe(base.hotmartUrl);
  fireEvent.change(screen.getByRole("searchbox",{name:"Buscar materiais"}),{target:{value:"livro"}});
  expect(screen.getByRole("link",{name:/Ver na Amazon: Livro/}).getAttribute("href")).toBe("https://amzn.to/original");
  fireEvent.change(screen.getByRole("searchbox",{name:"Buscar materiais"}),{target:{value:"encontro criacao"}});
  expect(screen.getByRole("heading",{name:"2 materiais encontrados"})).toBeTruthy();
  fireEvent.change(screen.getByRole("searchbox",{name:"Buscar materiais"}),{target:{value:"2027"}});
  expect(screen.getByText(/Não encontramos produtos para “2027”/)).toBeTruthy();
  expect(screen.queryByText("Em breve, novos materiais por aqui.")).toBeNull();
});
