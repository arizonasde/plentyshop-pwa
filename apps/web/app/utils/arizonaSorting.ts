import type { Product } from '@plentymarkets/shop-api';
import { arizonaNoCacheConfig } from '~/utils/arizonaNoCache';

/**
 * Arizona: sorting options of the shop (07.12.2026, order as requested by the shop owner).
 *
 * plentyONE cannot sort by sales or by discount. "arizona.beliebt" and "arizona.rabatt" are therefore read from
 * list files in the webspace, written nightly per category by shop_sortierung.py:
 * arizona-bestand/sortierung/<categoryId>.json = { beliebt: variationId[], rabatt: variationId[] }.
 * With active filters (or without a list) these two fall back to the plentyONE default order.
 */
export const ARIZONA_CATEGORY_SORT_OPTIONS = [
  'arizona.beliebt',
  'arizona.rabatt',
  'sorting.price.avg_desc',
  'sorting.price.avg_asc',
  'variation.createdAt_desc',
];
export const ARIZONA_SEARCH_SORT_OPTIONS = [
  'item.score',
  'sorting.price.avg_desc',
  'sorting.price.avg_asc',
  'variation.createdAt_desc',
];
export const ARIZONA_DEFAULT_CATEGORY_SORT = 'arizona.beliebt';
export const ARIZONA_DEFAULT_SEARCH_SORT = 'item.score';
/** plentyONE order used for the facet request (filters, totals) and as fallback of the list sortings */
export const ARIZONA_LIST_SORT_FALLBACK = 'item.score';

const LISTS_URL = 'https://cdn02.plentyone.com/f05ilw2rfpls/frontend/arizona-bestand/sortierung/';
const BY_IDS_CHUNK = 20;

export const arizonaSortOptions = (search: boolean): string[] =>
  search ? ARIZONA_SEARCH_SORT_OPTIONS : ARIZONA_CATEGORY_SORT_OPTIONS;

export const arizonaDefaultSort = (search: boolean): string =>
  search ? ARIZONA_DEFAULT_SEARCH_SORT : ARIZONA_DEFAULT_CATEGORY_SORT;

export const arizonaSortList = (sort?: string): 'beliebt' | 'rabatt' | null => {
  if (sort === 'arizona.beliebt') return 'beliebt';
  if (sort === 'arizona.rabatt') return 'rabatt';
  return null;
};

/** Variation ids of a category in list order; empty when the file is missing or unreadable */
export const readArizonaSortList = async (categoryId: number, list: 'beliebt' | 'rabatt'): Promise<number[]> => {
  if (!Number.isInteger(categoryId) || categoryId <= 0) return [];
  try {
    const file = await $fetch<Partial<Record<'beliebt' | 'rabatt', number[]>>>(`${LISTS_URL}${categoryId}.json`, {
      query: { v: Math.floor(Date.now() / 600_000) },
    });
    return (file?.[list] ?? []).map(Number).filter((id) => id > 0);
  } catch {
    return [];
  }
};

/** Products of the given variations, in the given order (variations the shop does not deliver are left out) */
export const fetchArizonaProductsInOrder = async (ids: number[]): Promise<Product[]> => {
  const chunks: number[][] = [];
  for (let index = 0; index < ids.length; index += BY_IDS_CHUNK) chunks.push(ids.slice(index, index + BY_IDS_CHUNK));
  const answers = await Promise.all(
    chunks.map((variationIds) =>
      (
        useSdk().plentysystems.getProductsByIds as unknown as (
          p: { variationIds: number[] },
          c: unknown,
        ) => ReturnType<ReturnType<typeof useSdk>['plentysystems']['getProductsByIds']>
      )({ variationIds }, arizonaNoCacheConfig()),
    ),
  );
  const products = answers.flatMap((answer) => answer?.data?.products ?? []);
  const position = (product: Product) => ids.indexOf(Number(product.variation?.id));
  return products.filter((product) => position(product) >= 0).sort((a, b) => position(a) - position(b));
};
