import { describe, expect, it } from "vitest";
import { buildPinterestCsv, uniquePinterestRows } from "./pinterestExport";

const pin = { title: "Novembro Azul", mediaUrl: "https://example.com/a.png", link: "https://example.com/a", board: "Saúde" };

describe("Pinterest export selection", () => {
  it("exports eight columns without BOM, dates or keywords and escapes quoted text", () => {
    const csv = buildPinterestCsv([{ ...pin, description: 'Painel, "especial"\nNovembro' }]);
    expect(csv.charCodeAt(0)).not.toBe(0xfeff);
    expect(csv.split("\r\n")[0]).toBe('"Title","Media URL","Pinterest board","Thumbnail","Description","Link","Publish date","Keywords"');
    expect(csv).toContain('"Painel, ""especial"" Novembro"');
    expect(csv.split("\r\n")[1]).toMatch(/,"",""$/);
  });
  it("keeps optional columns empty even when input contains dates and keywords", () => {
    const rows = [
      { ...pin, description: "A", keywords: "educação, saúde", publishDate: "2026-11-01", "Publish date": "2026-11-01" },
      { ...pin, title: "Outro painel", description: "B", keywords: "escola", publishDate: "2026-11-02", "Publish date": "2026-11-02" },
    ];
    const lines = buildPinterestCsv(rows).trimEnd().split("\r\n");
    expect(lines).toHaveLength(3);
    for (const line of lines.slice(1)) {
      const fields = line.slice(1, -1).split('","');
      expect(fields).toHaveLength(8);
      expect(fields.slice(6)).toEqual(["", ""]);
    }
  });
  it("removes the same publication even when descriptions differ", () => {
    const result = uniquePinterestRows([{ ...pin, description: "A" }, { ...pin, description: "B" }]);
    expect(result.rows).toHaveLength(1);
    expect(result.duplicates).toHaveLength(1);
    expect(result.conflicts).toHaveLength(0);
  });
  it("flags different publications sharing the exported title", () => {
    const result = uniquePinterestRows([pin, { ...pin, title: " NOVEMBRO  AZUL ", mediaUrl: "https://example.com/b.png" }]);
    expect(result.rows).toHaveLength(2);
    expect(result.conflicts).toHaveLength(1);
  });
  it("does not reject a distinct title or mutate the input", () => {
    const input = [pin, { ...pin, title: "Outro painel" }];
    expect(uniquePinterestRows(input).rows).toEqual(input);
    expect(input).toHaveLength(2);
    expect(uniquePinterestRows([input[1]]).conflicts).toHaveLength(0);
  });
});
