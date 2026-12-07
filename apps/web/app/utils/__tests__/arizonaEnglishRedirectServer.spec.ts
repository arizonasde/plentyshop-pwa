import { getEnglishRedirect } from '~~/server/utils/arizonaEnglishRedirect';

describe('getEnglishRedirect', () => {
  it('sends old English product addresses to the German product', () => {
    expect(getEnglishRedirect('/en/mens-long-sleeve-shirt_9982_237052')).toBe('/mens-long-sleeve-shirt_9982_237052');
    expect(getEnglishRedirect('/en/womens-fashion/jeans/slim-fit/slim-fit-j_10464')).toBe(
      '/womens-fashion/jeans/slim-fit/slim-fit-j_10464',
    );
  });

  it('sends /en to the start page', () => {
    expect(getEnglishRedirect('/en')).toBe('/');
    expect(getEnglishRedirect('/en/')).toBe('/');
  });

  it('leaves other paths alone', () => {
    expect(getEnglishRedirect('/en/womens-fashion/')).toBeUndefined();
    expect(getEnglishRedirect('/enten/abc_1_2')).toBeUndefined();
    expect(getEnglishRedirect('/fr/abc_1_2')).toBeUndefined();
    expect(getEnglishRedirect('/abc_1_2')).toBeUndefined();
  });
});
