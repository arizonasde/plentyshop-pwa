import type { RouteParams } from 'vue-router';
import type { Breadcrumb, Product, ProductParams } from '@plentymarkets/shop-api';
import { productGetters, breadcrumbGetters } from '@plentymarkets/shop-api';

/**
 * Returns the name shown to shoppers: `name2` (the descriptive shop name),
 * falling back to `name1` when no secondary name is maintained.
 */
export const getDisplayName = (product: Product): string =>
  productGetters.getName2(product) || productGetters.getName(product);

/**
 * Arizona: the route `/:slug*:sep(/a-|_):itemId` reads the short address `/_8454_209556`
 * (no product name) as slug `_8454` + item id `209556`. That item does not exist, so the page sent
 * visitors through two 301s to the item without its variation. Joins the ids back together.
 */
export const getProductIdParam = (params: RouteParams): string => {
  const itemId = String(params.itemId ?? '');
  const slug = params.slug;
  const lastSlug = Array.isArray(slug) ? slug[slug.length - 1] : slug;
  const itemFromSlug = typeof lastSlug === 'string' ? lastSlug.match(/^_(\d+)$/)?.[1] : undefined;
  return itemFromSlug && params.sep === '_' && /^\d+$/.test(itemId) ? `${itemFromSlug}_${itemId}` : itemId;
};

export const validateProductParams = (params: RouteParams): boolean => {
  const itemId = getProductIdParam(params);
  if (!itemId) return false;

  const pieces = itemId.split('_');
  if (pieces.length === 0 || pieces.length > 2) return false;
  if (!pieces[0] || isNaN(Number(pieces[0]))) return false;
  if (pieces.length === 2 && (!pieces[1] || isNaN(Number(pieces[1])))) return false;

  return true;
};

export const createProductParams = (params: RouteParams) => {
  const productPieces = getProductIdParam(params).split('_');

  const productParams: ProductParams = {
    id: productPieces[0] ?? '',
  };

  if (productPieces[1]) {
    productParams.variationId = productPieces[1];
  }

  return { productParams, productId: productParams.id.toString() };
};

export const updateProductURLPathForVariation = (
  currentPath: string,
  itemId: string | number,
  variationId: string | number,
) => {
  const trailingSlash = currentPath.endsWith('/');
  const normalizedPath = trailingSlash ? currentPath.slice(0, -1) : currentPath;
  const pathSegments = normalizedPath.split('/');
  let lastSegment = pathSegments.pop();
  if (!lastSegment) return currentPath;

  const lastSegmentParts = lastSegment.split('_');
  const itemIdPosition = lastSegmentParts.length - 1;

  itemId = String(itemId);
  variationId = String(variationId);

  if (lastSegmentParts[itemIdPosition] === itemId) {
    lastSegmentParts.push(variationId);
  } else {
    lastSegmentParts[itemIdPosition] = variationId;
  }

  lastSegment = lastSegmentParts.join('_');
  pathSegments.push(lastSegment);

  const result = pathSegments.join('/');
  return trailingSlash ? result + '/' : result;
};

export const generateBreadcrumbs = (product: Product, home: string): Breadcrumb[] => {
  const breadcrumbs = breadcrumbGetters.mapFromCategoryBreadcrumbs(product.breadcrumbs ?? []);
  const productName = getDisplayName(product);

  breadcrumbs.unshift({ name: home, link: '/' });
  breadcrumbs.push({ name: productName, link: `#` });

  return breadcrumbs;
};
