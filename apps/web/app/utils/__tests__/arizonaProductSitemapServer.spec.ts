import {
  buildProductSitemaps,
  buildSitemapIndex,
  getCanonicalVariationIds,
  parseSitemapEntries,
} from '~~/server/utils/arizonaProductSitemap';

const ORIGIN = 'https://www.arizona-shopping.de';
const url = (loc: string, extra = '') =>
  `<url>\n<loc>${ORIGIN}${loc}</loc>\n<image:image>\n<image:loc>https://cdn/x.jpg</image:loc>\n</image:image>\n` +
  `<xhtml:link rel="alternate" hreflang="de" href="${ORIGIN}${loc}" />\n<lastmod>2026-12-01</lastmod>${extra}\n</url>`;

const xml = `<urlset>${[
  url('/damenmode/pulli_10_100'),
  url('/damenmode/pulli_10_101'),
  url('/damenmode/pulli_10_200'),
  url('/fr/femmes/pull_10_100'),
  url('/fr/femmes/pull_10_101'),
  url('/herrenmode/neu_20_300'),
  url('/herrenmode/ohne-variante_30'),
].join('')}</urlset>`;

describe('parseSitemapEntries', () => {
  it('reads language, ids and keeps images and lastmod', () => {
    const entries = parseSitemapEntries(xml, ORIGIN);
    expect(entries).toHaveLength(6);
    expect(entries[3]).toMatchObject({ language: 'fr', itemId: 10, variationId: 100 });
    expect(entries[0]?.rest).toContain('<image:loc>https://cdn/x.jpg</image:loc>');
    expect(entries[0]?.rest).toContain('<lastmod>2026-12-01</lastmod>');
    expect(entries[0]?.rest).not.toContain('xhtml:link');
  });
});

describe('getCanonicalVariationIds', () => {
  it('keeps the lowest listed id per colour group and unknown ids', () => {
    // group [99,100,101]: 99 is not listed (not visible in the shop) -> 100 is canonical
    expect([...getCanonicalVariationIds([100, 101, 200, 300], [[99, 100, 101], [200]])].sort()).toEqual([
      100, 200, 300,
    ]);
  });
});

describe('buildProductSitemap', () => {
  const sitemaps = buildProductSitemaps(parseSitemapEntries(xml, ORIGIN), [[100, 101], [200]]);
  const result = Object.values(sitemaps).join('\n');

  it('drops sizes that point to another variation by canonical', () => {
    expect(result).toContain(`<loc>${ORIGIN}/damenmode/pulli_10_100</loc>`);
    expect(result).not.toContain('pulli_10_101<');
    expect(result).not.toContain('pull_10_101<');
    expect(result).toContain(`<loc>${ORIGIN}/damenmode/pulli_10_200</loc>`);
    expect(result).toContain(`<loc>${ORIGIN}/herrenmode/neu_20_300</loc>`);
  });

  it('links the languages of one address with hreflang and x-default German', () => {
    const block = result.split('<url>').find((part) => part.includes('<loc>https://www.arizona-shopping.de/fr/'));
    expect(block).toContain(`hreflang="de" href="${ORIGIN}/damenmode/pulli_10_100"`);
    expect(block).toContain(`hreflang="fr" href="${ORIGIN}/fr/femmes/pull_10_100"`);
    expect(block).toContain(`hreflang="x-default" href="${ORIGIN}/damenmode/pulli_10_100"`);
  });

  it('builds one complete urlset per language', () => {
    expect(Object.keys(sitemaps).sort()).toEqual(['de', 'fr']);
    expect(sitemaps.fr).not.toContain('<loc>https://www.arizona-shopping.de/damenmode/');
    for (const xmlOfLanguage of Object.values(sitemaps)) {
      expect(xmlOfLanguage.startsWith('<?xml')).toBe(true);
      expect(xmlOfLanguage).toContain('xmlns:image=');
      expect(xmlOfLanguage.trim().endsWith('</urlset>')).toBe(true);
    }
  });
});

describe('buildProductSitemaps with hidden variations', () => {
  it('leaves out variations the shop hides and takes the next one of the colour', () => {
    const sitemaps = buildProductSitemaps(parseSitemapEntries(xml, ORIGIN), [[100, 101], [200]], [100]);
    const all = Object.values(sitemaps).join('\n');
    expect(all).not.toContain('pulli_10_100<');
    expect(all).toContain(`<loc>${ORIGIN}/damenmode/pulli_10_101</loc>`);
  });
});

describe('buildSitemapIndex', () => {
  it('lists the language sitemaps', () => {
    const index = buildSitemapIndex([`${ORIGIN}/seo/sitemap-produkte/de`], '2026-12-07');
    expect(index).toContain('<sitemapindex');
    expect(index).toContain(`<loc>${ORIGIN}/seo/sitemap-produkte/de</loc>`);
    expect(index).toContain('<lastmod>2026-12-07</lastmod>');
  });
});
