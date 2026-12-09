import {
  buildSitemapIndex,
  loadArizonaProductSitemaps,
  resetArizonaProductSitemapsForTest,
} from '~~/server/utils/arizonaProductSitemap';

const ORIGIN = 'https://www.arizona-shopping.de';
const BASE = 'https://cdn/arizona-seo';
const urlset = (loc: string) => `<?xml version="1.0"?>\n<urlset>\n<url><loc>${ORIGIN}${loc}</loc></url>\n</urlset>\n`;

const webspace = (files: Record<string, string>) => async (url: string) => {
  const file = files[url.slice(BASE.length + 1)];
  if (file === undefined) throw new Error(`404 ${url}`);
  return file;
};

const complete = {
  'sitemaps.json': JSON.stringify({ stand: '2026-12-09T03:30:00+01:00', sprachen: { de: 1, pl: 1 } }),
  'sitemap-de.xml': urlset('/damenmode/pulli_10_100'),
  'sitemap-pl.xml': urlset('/pl/kobiety/sweter_10_100'),
};

describe('loadArizonaProductSitemaps', () => {
  beforeEach(() => resetArizonaProductSitemapsForTest());

  it('reads every language listed in sitemaps.json from the webspace', async () => {
    const sitemaps = await loadArizonaProductSitemaps(webspace(complete), BASE);
    expect(Object.keys(sitemaps).sort()).toEqual(['de', 'pl']);
    expect(sitemaps.pl).toContain('/pl/kobiety/sweter_10_100');
  });

  it('keeps the last good state when the webspace fails', async () => {
    await loadArizonaProductSitemaps(webspace(complete), BASE);
    const sitemaps = await loadArizonaProductSitemaps(webspace({}), BASE);
    expect(sitemaps.de).toContain('/damenmode/pulli_10_100');
  });

  it('keeps the last good state when a language file is incomplete', async () => {
    await loadArizonaProductSitemaps(webspace(complete), BASE);
    const broken = { ...complete, 'sitemap-pl.xml': '<urlset><url>' };
    const sitemaps = await loadArizonaProductSitemaps(webspace(broken), BASE);
    expect(sitemaps.pl).toContain('/pl/kobiety/sweter_10_100');
  });

  it('fails without any good state, so the error is visible', async () => {
    await expect(loadArizonaProductSitemaps(webspace({}), BASE)).rejects.toThrow();
  });

  it('ignores keys that are not language codes', async () => {
    const odd = { ...complete, 'sitemaps.json': JSON.stringify({ sprachen: { de: 1, '../x': 1 } }) };
    expect(Object.keys(await loadArizonaProductSitemaps(webspace(odd), BASE))).toEqual(['de']);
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
