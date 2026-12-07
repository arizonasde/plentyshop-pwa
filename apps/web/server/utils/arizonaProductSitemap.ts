/**
 * Arizona: product sitemap with one address per item, colour and language.
 *
 * plentyONE lists every size of every colour (about 90,000 addresses). Sizes of one colour point to the
 * first variation of that colour via canonical, so Google spends its crawl on duplicates and reports them as
 * "Alternative page with proper canonical tag". This keeps only the canonical address of each colour and adds
 * hreflang links between the languages (plentyONE only links each address to itself).
 */

import type { SitemapEntry } from './types';

const LANGUAGE_PREFIXES = new Set(['fr', 'it', 'es', 'nl', 'pl', 'en']);

export const parseSitemapEntries = (xml: string, origin: string): SitemapEntry[] => {
  const entries: SitemapEntry[] = [];
  for (const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const body = block[1] ?? '';
    const loc = body.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim();
    const ids = loc?.match(/_(\d+)_(\d+)$/);
    if (!loc || !ids) continue;
    const firstSegment = loc.slice(origin.length).split('/')[1] ?? '';
    entries.push({
      loc,
      language: LANGUAGE_PREFIXES.has(firstSegment) ? firstSegment : 'de',
      itemId: Number(ids[1]),
      variationId: Number(ids[2]),
      rest: body
        .replace(/<loc>[^<]*<\/loc>/, '')
        .replace(/<xhtml:link[^>]*\/>/g, '')
        .replace(/\n\s*\n/g, '\n')
        .trim(),
    });
  }
  return entries;
};

/**
 * Canonical variation of every listed variation: the lowest id of its colour group among the variations
 * plentyONE lists (only those are visible in the shop, same rule as the product page).
 * Variations without a known group (e.g. items created after the group list) stay as they are.
 */
export const getCanonicalVariationIds = (listedIds: Iterable<number>, groups: number[][]): Set<number> => {
  const groupOf = new Map<number, number>();
  groups.forEach((ids, index) => ids.forEach((id) => groupOf.set(id, index)));

  const lowestPerGroup = new Map<number, number>();
  const canonical = new Set<number>();
  for (const id of listedIds) {
    const group = groupOf.get(id);
    if (group === undefined) {
      canonical.add(id);
      continue;
    }
    lowestPerGroup.set(group, Math.min(lowestPerGroup.get(group) ?? id, id));
  }
  lowestPerGroup.forEach((id) => canonical.add(id));
  return canonical;
};

const escapeXml = (value: string): string =>
  value
    .replace(/&(?!amp;|lt;|gt;|quot;|apos;)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/**
 * Builds one urlset per language (Google allows 50 MB / 50,000 addresses per file; all languages together
 * are larger). Keys are the language codes, `de` for addresses without prefix.
 */
export const buildProductSitemaps = (
  entries: SitemapEntry[],
  groups: number[][],
  hidden: number[] = [],
): Record<string, string> => {
  // variations the shop hides (no stock + "invisible if net stock ≤ 0"): their addresses redirect or end in 404
  const hiddenIds = new Set(hidden);
  const canonical = getCanonicalVariationIds(
    entries.map((entry) => entry.variationId).filter((id) => !hiddenIds.has(id)),
    groups,
  );
  const kept = entries.filter((entry) => canonical.has(entry.variationId));

  const byVariation = new Map<number, Map<string, string>>();
  for (const entry of kept) {
    const languages = byVariation.get(entry.variationId) ?? new Map<string, string>();
    if (!languages.has(entry.language)) languages.set(entry.language, entry.loc);
    byVariation.set(entry.variationId, languages);
  }

  const seen = new Set<string>();
  const urlsByLanguage: Record<string, string[]> = {};
  for (const entry of kept) {
    if (seen.has(entry.loc)) continue;
    seen.add(entry.loc);
    const urls = (urlsByLanguage[entry.language] ??= []);
    const languages = byVariation.get(entry.variationId) ?? new Map<string, string>();
    const links = [...languages.entries()].map(
      ([language, href]) => `<xhtml:link rel="alternate" hreflang="${language}" href="${escapeXml(href)}" />`,
    );
    const xDefault = languages.get('de');
    if (xDefault) links.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(xDefault)}" />`);
    urls.push(`<url>\n<loc>${escapeXml(entry.loc)}</loc>\n${entry.rest}\n${links.join('\n')}\n</url>`);
  }

  return Object.fromEntries(
    Object.entries(urlsByLanguage).map(([language, urls]) => [
      language,
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" ' +
        'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
        `${urls.join('\n')}\n</urlset>\n`,
    ]),
  );
};

export const buildSitemapIndex = (locations: string[], lastmod: string): string =>
  '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  locations
    .map((loc) => `<sitemap>\n<loc>${escapeXml(loc)}</loc>\n<lastmod>${lastmod}</lastmod>\n</sitemap>`)
    .join('\n') +
  '\n</sitemapindex>\n';
