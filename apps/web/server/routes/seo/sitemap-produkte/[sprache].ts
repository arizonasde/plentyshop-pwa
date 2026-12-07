import { createError, defineEventHandler, getRouterParam, setHeader } from 'h3';
import { getArizonaProductSitemaps } from '../../../utils/arizonaProductSitemapSource';

// Arizona: cleaned product sitemap of one language (de, fr, it, es, nl, pl).
export default defineEventHandler(async (event) => {
  const language = getRouterParam(event, 'sprache') ?? '';
  const sitemap = (await getArizonaProductSitemaps())[language];
  if (!sitemap) throw createError({ statusCode: 404, statusMessage: 'Sitemap not found' });
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  return sitemap;
});
