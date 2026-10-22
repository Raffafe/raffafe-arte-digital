interface PinterestIdentity {
  title: string;
  mediaUrl: string;
  link: string;
  board: string;
}

export function buildPinterestCsv(input: (PinterestIdentity & { description: string })[]) {
  const field = (value: string) => {
    const text = value.replace(/[\r\n\t]+/g, " ").trim();
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const header = ["Title", "Media URL", "Pinterest board", "Thumbnail", "Description", "Link", "Publish date", "Keywords"];
  return [header.map(field).join(","), ...input.map((row) =>
    [row.title, row.mediaUrl, row.board, "", row.description, row.link, "", ""].map(field).join(",")
  )].join("\r\n") + "\r\n";
}

/** Deduplicate the selected export, without changing product records. */
export function uniquePinterestRows<T extends PinterestIdentity>(input: T[]) {
  const rows: T[] = [];
  const duplicates: T[] = [];
  const conflicts: T[] = [];
  const publications = new Set<string>();
  const titles = new Set<string>();
  for (const row of input) {
    const title = row.title.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR");
    const identity = JSON.stringify([title, row.mediaUrl, row.link, row.board]);
    if (publications.has(identity)) {
      duplicates.push(row);
      continue;
    }
    publications.add(identity);
    if (titles.has(title)) conflicts.push(row);
    titles.add(title);
    rows.push(row);
  }
  return { rows, duplicates, conflicts };
}
