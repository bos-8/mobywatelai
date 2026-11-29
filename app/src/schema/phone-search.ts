export function normalizePhoneSearch(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/ł/g, "l").replace(/ß/g, "ss").trim();
}

const stopWords = new Set(["jak", "czy", "gdzie", "sie", "mi", "moj", "moja", "moje", "co", "to", "how", "do", "can", "i", "my", "the", "where", "is", "wie", "wo", "ich", "mein", "meine", "der", "die", "das"]);

/** Ranks local display metadata only. Personal/medical fields are never indexed. */
export function searchPhoneItems<T extends { label: string; keywords?: string }>(query: string, items: readonly T[], limit = 8): T[] {
  const normalized = normalizePhoneSearch(query);
  const terms = normalized.split(/[^\p{L}\p{N}]+/u).filter(term => term.length >= 2 && !stopWords.has(term));
  if (!terms.length) return [];
  return items.map((item, index) => {
    const label = normalizePhoneSearch(item.label), text = `${label} ${normalizePhoneSearch(item.keywords || "")}`;
    const labelWords = label.match(/[\p{L}\p{N}]+/gu) || [], words = text.match(/[\p{L}\p{N}]+/gu) || [];
    const matches = (candidates: readonly string[], term: string) => candidates.some(word => word.startsWith(term) || (word === "mdowod" && "dowod".startsWith(term)));
    const matched = terms.reduce((sum, term) => sum + (matches(labelWords, term) ? 10 : matches(words, term) ? 3 : term.length >= 5 && matches(words, term.slice(0, 6)) ? 2 : 0), 0);
    const score = matched > 0 ? matched + (label.includes(normalized) ? 100 : 0) : 0;
    return { item, index, score };
  }).filter(result => result.score > 0).sort((a, b) => b.score - a.score || a.index - b.index).slice(0, limit).map(result => result.item);
}
