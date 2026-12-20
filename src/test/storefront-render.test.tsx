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
