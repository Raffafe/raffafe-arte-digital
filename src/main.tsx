import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import PublicPage, { type CatalogSnapshot } from "./pages/PublicPage";
import "./index.css";

const root = document.getElementById("root")!;
const snapshot = document.getElementById("catalog-snapshot");
if (snapshot?.textContent) {
  const data: CatalogSnapshot = JSON.parse(snapshot.textContent);
  hydrateRoot(root, <BrowserRouter><PublicPage snapshot={data} /></BrowserRouter>);
} else {
  createRoot(root).render(<App />);
}
