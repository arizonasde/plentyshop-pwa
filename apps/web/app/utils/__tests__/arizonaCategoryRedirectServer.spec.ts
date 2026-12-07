import { getCategoryRedirect } from '~~/server/utils/arizonaCategoryRedirect';

describe('getCategoryRedirect', () => {
  it('moves a renamed category', () => {
    expect(getCategoryRedirect('/pl/kobiety/oberteile-i-t-shirty')).toBe('/pl/kobiety/bluzki-i-koszulki');
    expect(getCategoryRedirect('/nl/heren/kleding/')).toBe('/nl/heren/tops-shirts/');
  });

  it('moves subcategories and products below it', () => {
    expect(getCategoryRedirect('/pl/kobiety/oberteile-i-t-shirty/swetry-dzianinowe/sweter_9327_223172')).toBe(
      '/pl/kobiety/bluzki-i-koszulki/swetry-dzianinowe/sweter_9327_223172',
    );
  });

  it('uses the most specific renamed path', () => {
    expect(getCategoryRedirect('/nl/sport/meisjes-sport/oberteile-shirts/langarmshirt')).toBe(
      '/nl/sport/meisjes-sport/tops-shirts/longsleeves',
    );
    expect(getCategoryRedirect('/nl/sport/meisjes-sport/kleider-rocke/kleid/x_1')).toBe(
      '/nl/sport/meisjes-sport/jurken-rokken/jurk/x_1',
    );
  });

  it('leaves other paths alone', () => {
    expect(getCategoryRedirect('/pl/kobiety/oberteile-i-t-shirtyx')).toBeUndefined();
    expect(getCategoryRedirect('/herrenmode/oberteile')).toBeUndefined();
    expect(getCategoryRedirect('/pl/kobiety/bluzki-i-koszulki')).toBeUndefined();
  });
});
