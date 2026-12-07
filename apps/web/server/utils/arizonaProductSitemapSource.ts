import { defineCachedFunction } from 'nitropack/runtime';
import { buildProductSitemaps, parseSitemapEntries } from './arizonaProductSitemap';
import type { SitemapEntry } from './types';

// Arizona: source of the cleaned product sitemaps (see arizonaProductSitemap.ts). plentyONE regenerates its
// sitemap at night; the group list comes from seo_sitemap_kanonisch.py in the webspace.
export const ARIZONA_SHOP_ORIGIN = 'https://www.arizona-shopping.de';
const GROUPS_URL = 'https://cdn02.plentyone.com/f05ilw2rfpls/frontend/arizona-seo/kanonisch.json';

export const getArizonaProductSitemaps = defineCachedFunction(
  async (): Promise<Record<string, string>> => {
    const index = await $fetch<string>(`${ARIZONA_SHOP_ORIGIN}/sitemap.xml`, { responseType: 'text' });
    const itemSitemaps = [...index.matchAll(/<loc>([^<]*\/Sitemap_item(?:_\d+)?\.xml)<\/loc>/g)].map((m) => m[1]!);
    const { gruppen = [], verborgen = [] } = await $fetch<{ gruppen?: number[][]; verborgen?: number[] }>(
      GROUPS_URL,
    ).catch(() => ({ gruppen: [], verborgen: [] }));

    const entries: SitemapEntry[] = [];
    for (const url of itemSitemaps) {
      entries.push(...parseSitemapEntries(await $fetch<string>(url, { responseType: 'text' }), ARIZONA_SHOP_ORIGIN));
    }
    if (entries.length === 0) throw new Error('plentyONE item sitemap is empty');
    return buildProductSitemaps(entries, gruppen, verborgen);
  },
  { name: 'arizona-product-sitemaps', maxAge: 6 * 60 * 60, swr: true, getKey: () => 'all' },
);
