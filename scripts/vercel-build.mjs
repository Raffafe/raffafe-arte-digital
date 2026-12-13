import { cp, mkdir, writeFile } from "node:fs/promises";
import { build } from "vite";

const output = ".vercel/output";
const catalog = output + "/functions/catalog.func";

await build({ build: { outDir: "dist" } });
await mkdir(catalog, { recursive: true });

await build({
  ssr: { noExternal: true },
  build: {
    ssr: "src/entry-server.tsx",
    outDir: catalog,
    emptyOutDir: false,
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: "index.mjs" } },
  },
});

await cp("dist", output + "/static", { recursive: true });
await cp("dist/index.html", catalog + "/template.html");
await writeFile(catalog + "/.vc-config.json", JSON.stringify({
  runtime: "nodejs22.x",
  handler: "index.mjs",
  launcherType: "Nodejs",
}));
await writeFile(output + "/config.json", JSON.stringify({
  version: 3,
  routes: [
    {
      src: "^/(.*)$",
      has: [{ type: "host", value: "www.raffafe.com.br" }],
      status: 301,
      headers: { Location: "https://raffafe.com.br/$1" },
    },
    { src: "^/index\\.html$", status: 301, headers: { Location: "/" } },
    { src: "^/$", dest: "/catalog?__catalog_path=/" },
    {
      src: "^(/(?:loja(?:/[^/]+)?|produto/[^/]+|atividades|volta-as-aulas|janeiro|fevereiro|dezembro|educacao-infantil|anos-iniciais|sitemap\\.xml)/?)$",
      dest: "/catalog?__catalog_path=$1",
    },
    { handle: "filesystem" },
    { src: "^/(?:admin(?:/.*)?|reset-password)/?$", dest: "/index.html" },
    { src: "^(/.*)$", dest: "/catalog?__catalog_path=$1" },
  ],
}));
