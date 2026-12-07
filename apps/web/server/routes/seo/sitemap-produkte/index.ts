import { defineEventHandler, setHeader } from 'h3';
import { buildSitemapIndex } from '../../../utils/arizonaProductSitemap';
import { ARIZONA_SHOP_ORIGIN, getArizonaProductSitemaps } from '../../../utils/arizonaProductSitemapSource';

// Arizona: index of the cleaned product sitemaps, one per language. Submit this address in Search Console.
// Served without ".xml": paths with a file extension are answered by CloudFront, not by this shop.
export default defineEventHandler(async (event) => {
  const sitemaps = await getArizonaProductSitemaps();
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  return buildSitemapIndex(
    Object.keys(sitemaps)
      .sort()
      .map((language) => `${ARIZONA_SHOP_ORIGIN}/seo/sitemap-produkte/${language}`),
    new Date().toISOString().slice(0, 10),
  );
});
