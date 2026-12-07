import {
  getArizonaCategoryRobots,
  getProductSlugRedirect,
  hasContentQueryParams,
  isPageBeyondLast,
  stripUrlQuery,
  toGroupVariationUrl,
} from '~/utils/arizonaSeo';

describe('hasContentQueryParams', () => {
  it('ignores tracking parameters from Google Shopping, ads and newsletters', () => {
    expect(hasContentQueryParams({ ReferrerID: '7' })).toBe(false);
    expect(hasContentQueryParams({ srsltid: 'x', gclid: 'y', utm_source: 'google' })).toBe(false);
  });

  it('counts parameters that change the content', () => {
    expect(hasContentQueryParams({ ReferrerID: '7', sort: 'price' })).toBe(true);
  });
});

describe('stripUrlQuery', () => {
  it('removes query and hash', () => {
    expect(stripUrlQuery('https://www.arizona-shopping.de/a/b_1_2?ReferrerID=7#x')).toBe(
      'https://www.arizona-shopping.de/a/b_1_2',
    );
    expect(stripUrlQuery('/a/b_1_2')).toBe('/a/b_1_2');
  });
});

describe('getProductSlugRedirect', () => {
  const plItem = '/pl/kobiety/oberteile-i-t-shirty/swetry-dzianinowe/sweater-paski_9327';

  it('redirects a slug of another language to the right one and keeps the variation', () => {
    expect(getProductSlugRedirect('/pl/donna/top-e-t-shirt/maglioni/maglioncino_9327_223172', plItem)).toBe(
      `${plItem}_223172`,
    );
  });

  it('redirects an old or shortened slug of an item url', () => {
    expect(getProductSlugRedirect('/pl/falsch_9327', plItem)).toBe(plItem);
  });

  it('does not redirect when the path is already right (case, encoding and trailing slash ignored)', () => {
    expect(getProductSlugRedirect(`${plItem}_223172`, plItem)).toBeUndefined();
    expect(getProductSlugRedirect(`${plItem.toUpperCase()}_223172/`, plItem)).toBeUndefined();
    expect(getProductSlugRedirect('/damen/k%C3%A4se_5', '/damen/käse_5')).toBeUndefined();
  });

  it('does not redirect when the item ids differ or the expected slug is empty', () => {
    expect(getProductSlugRedirect('/a/b_1_2', '/a/b_3')).toBeUndefined();
    expect(getProductSlugRedirect('/a/b_1_2', '/_1')).toBeUndefined();
    expect(getProductSlugRedirect('/pl/a/b_1_2', '/pl/_1')).toBeUndefined();
  });
});

describe('getArizonaCategoryRobots', () => {
  it('keeps the category setting on the first page of a filled category', () => {
    expect(getArizonaCategoryRobots('ALL', 1, 1, 48)).toBe('ALL');
  });

  it('sets noindex on later pages and on empty categories', () => {
    expect(getArizonaCategoryRobots('ALL', 2, 1, 48)).toBe('noindex, follow');
    expect(getArizonaCategoryRobots('ALL', 1, 1, 0)).toBe('noindex, follow');
  });

  it('respects a higher number of indexed pages', () => {
    expect(getArizonaCategoryRobots('ALL', 3, 3, 10)).toBe('ALL');
  });
});

describe('isPageBeyondLast', () => {
  it('detects page numbers behind the last page', () => {
    expect(isPageBeyondLast(3, 50, 48)).toBe(true);
    expect(isPageBeyondLast(2, 50, 48)).toBe(false);
    expect(isPageBeyondLast(2, 0, 48)).toBe(true);
  });

  it('never treats the first page as missing', () => {
    expect(isPageBeyondLast(1, 0, 48)).toBe(false);
  });
});

describe('toGroupVariationUrl', () => {
  it('swaps the variation id and keeps a trailing slash', () => {
    expect(toGroupVariationUrl('https://x.de/fr/a/b_9663_231834', 231833)).toBe('https://x.de/fr/a/b_9663_231833');
    expect(toGroupVariationUrl('/a/b_1_5/', 4)).toBe('/a/b_1_4/');
  });

  it('leaves the URL alone without group or without variation id', () => {
    expect(toGroupVariationUrl('/a/b_1_5')).toBe('/a/b_1_5');
    expect(toGroupVariationUrl('/a/b_1', 4)).toBe('/a/b_1');
  });
});
