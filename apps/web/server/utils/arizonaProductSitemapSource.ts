import { defineCachedFunction } from 'nitropack/runtime';
import { loadArizonaProductSitemaps } from './arizonaProductSitemap';

// Arizona: source of the cleaned product sitemaps. seo_sitemap_kanonisch.py builds one file per language from
// plentyONE (one address per item and colour, hreflang, images) and uploads it to the webspace every night.
// The shop no longer reads the plentyONE sitemap (Sitemap_item*.xml): it disappears as soon as "Artikel" is
// unticked in the plentyONE sitemap settings. If the webspace cannot be read, the last good state stays online.
export const ARIZONA_SHOP_ORIGIN = 'https://www.arizona-shopping.de';
const WEBSPACE_URL = 'https://cdn02.plentyone.com/f05ilw2rfpls/frontend/arizona-seo';

export const getArizonaProductSitemaps = defineCachedFunction(
  () => loadArizonaProductSitemaps((url) => $fetch<string>(url, { responseType: 'text' }), WEBSPACE_URL),
  { name: 'arizona-product-sitemaps-webspace', maxAge: 60 * 60, swr: true, getKey: () => 'all' },
);
