/**
 * Arizona: product sitemap with one address per item, colour and language.
 *
 * plentyONE lists every size of every colour (about 90,000 addresses). Sizes of one colour point to the
 * first variation of that colour via canonical, so Google spends its crawl on duplicates. The files are built
 * by seo_sitemap_kanonisch.py (one address per colour, hreflang between the languages) and read here from the
 * webspace; the shop no longer depends on the plentyONE sitemap.
 */

import type { FetchText } from './types';

const escapeXml = (value: string): string =>
  value
    .replace(/&(?!amp;|lt;|gt;|quot;|apos;)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

let lastGood: Record<string, string> = {};

/** Reads sitemaps.json and every listed language file; falls back to the last complete state on any error. */
export const loadArizonaProductSitemaps = async (
  fetchText: FetchText,
  baseUrl: string,
): Promise<Record<string, string>> => {
  try {
    const { sprachen = {} } = JSON.parse(await fetchText(`${baseUrl}/sitemaps.json`)) as {
      sprachen?: Record<string, number>;
    };
    const languages = Object.keys(sprachen).filter((language) => /^[a-z]{2}$/.test(language));
    if (languages.length === 0) throw new Error('sitemaps.json lists no language');
    const files = await Promise.all(languages.map((language) => fetchText(`${baseUrl}/sitemap-${language}.xml`)));
    files.forEach((xml, index) => {
      if (!xml.includes('</urlset>')) throw new Error(`sitemap-${languages[index]}.xml is incomplete`);
    });
    lastGood = Object.fromEntries(languages.map((language, index) => [language, files[index]!]));
    return lastGood;
  } catch (error) {
    if (Object.keys(lastGood).length > 0) return lastGood;
    throw error;
  }
};

export const resetArizonaProductSitemapsForTest = () => {
  lastGood = {};
};

export const buildSitemapIndex = (locations: string[], lastmod: string): string =>
  '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  locations
    .map((loc) => `<sitemap>\n<loc>${escapeXml(loc)}</loc>\n<lastmod>${lastmod}</lastmod>\n</sitemap>`)
    .join('\n') +
  '\n</sitemapindex>\n';
