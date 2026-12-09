import { createProductParams, generateBreadcrumbs, validateProductParams } from '../productHelper';
import ProductFixture from './__fixtures__/Product';

describe('product helper', () => {
  it('should generate breadcrumbs', () => {
    const breadcrumbs = generateBreadcrumbs(ProductFixture, 'home');

    expect(breadcrumbs).toStrictEqual([
      { name: 'home', link: '/' },
      { name: 'Gear', link: '/gear' },
      { name: 'Headphones Capybara', link: '#' },
    ]);
  });

  it.each([
    [{ slug: ['_8454'], sep: '_', itemId: '209556' }, { id: '8454', variationId: '209556' }],
    [{ slug: ['herren', '_8454'], sep: '_', itemId: '209556' }, { id: '8454', variationId: '209556' }],
    [{ slug: ['shirt'], sep: '_', itemId: '8454_209556' }, { id: '8454', variationId: '209556' }],
    [{ sep: '_', itemId: '8454' }, { id: '8454' }],
    [{ sep: 'a-', itemId: '8454' }, { id: '8454' }],
    [{ slug: ['shirt_8454'], sep: '_', itemId: '209556' }, { id: '209556' }],
  ])('should read the item and variation id of %j', (params, expected) => {
    expect(validateProductParams(params)).toBe(true);
    expect(createProductParams(params).productParams).toEqual(expected);
  });
});
