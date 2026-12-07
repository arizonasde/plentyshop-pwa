// Arizona: entry of the plentyONE item sitemap, see arizonaProductSitemap.ts
export interface SitemapEntry {
  loc: string;
  language: string;
  itemId: number;
  variationId: number;
  /** everything inside <url> except <loc> and <xhtml:link> (images, lastmod, changefreq) */
  rest: string;
}
