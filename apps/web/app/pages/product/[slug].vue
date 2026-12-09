<template>
  <NuxtLayout name="default" :breadcrumbs="breadcrumbs">
    <EditableBlocks :identifier="'0'" :type="'product'" prevent-blocks-request />
    <UiReviewModal />
    <ProductLegalDetailsDrawer v-if="open" :product="product" />
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { Product, ApiError } from '@plentymarkets/shop-api';
import type { WatchStopHandle } from 'vue';
import { productGetters } from '@plentymarkets/shop-api';
import type { Locale } from '#i18n';
import { setResponseHeader } from 'h3';

defineI18nRoute({
  locales: process.env.LANGUAGELIST?.split(',') as Locale[],
});

const route = useRoute();
const { setCurrentProduct } = useProducts();
const { setBlocksListContext } = useBlocksList();
const { setProductMetaData, setProductRobotsMetaData, setProductCanonicalMetaData } = useStructuredData();
const localePath = useLocalizedPath();
const { productParams, productId } = createProductParams(route.params);
const { productForEditor, fetchProduct, setProductMeta, setBreadcrumbs, breadcrumbs } = useProduct(productId);
const product = productForEditor;
const { disableActions } = useEditor();
const { fetchProductReviews, fetchProductAuthenticatedReviews } = useProductReviews(Number(productId));
const { open } = useProductLegalDetailsDrawer();
const { setPageMeta } = usePageMeta();
const { resetNotification } = useEditModeNotification(disableActions);
const { isAuthorized } = useCustomer();
const { variationId, itemId } = useProductAttributes();
const { addLastSeen } = useLastSeen();
let variationWatchHandler: WatchStopHandle | undefined;

definePageMeta({
  layout: false,
  path: '/:slug*:sep(/a-|_):itemId',
  alias: ['/:sep(a-):itemId'],
  validate: async (route) => {
    return validateProductParams(route.params);
  },
  type: 'product',
  isBlockified: true,
  identifier: 0,
  cacheControl: getCacheControl(),
});

const showRecommended = ref(false);
const recommendedSection = ref<HTMLElement | null>(null);
const productName = computed(() => getDisplayName(product.value));
const icon = 'sell';
setPageMeta(productName.value, icon);

await fetchProduct(productParams).then(() => {
  usePlentyEvent().emit('frontend:productLoaded', {
    product: product.value,
  });
});

// An unknown or inactive variation (e.g. a size that is no longer sold) redirects to the item URL instead of 404.
const itemPath = route.path.replace(/_(\d+)_(\d+)(\/?)$/, '_$1$3');
const redirectToItem = Object.keys(product.value).length === 0 && itemPath !== route.path;

// Arizona: CloudFront leaves the query out of its cache key. A cached 301 would hand one visitor's
// gclid/utm parameters to everybody else (seen 09.12.2026), so redirects that carry a query are not cached.
const preventCachingRedirectWithQuery = () => {
  const event = import.meta.server ? useRequestEvent() : undefined;
  if (event && Object.keys(route.query).length > 0) setResponseHeader(event, 'Cache-Control', 'private, no-store');
};

if (redirectToItem) {
  preventCachingRedirectWithQuery();
  await navigateTo({ path: itemPath, query: route.query }, { redirectCode: 301, replace: true });
} else if (Object.keys(product.value).length === 0) {
  if (import.meta.client) showError({ statusCode: 404, statusMessage: 'Product not found' });

  throw createError({
    statusCode: 404,
    statusMessage: 'Product not found',
  });
}

// Arizona: any slug with the right ids answers the product (old names, slugs of another language).
// Send search engines and visitors to the one current address instead of serving duplicates.
if (import.meta.server && !redirectToItem && !route.path.includes('/a-')) {
  const urlPath = productGetters.getUrlPath(product.value);
  const slugRedirect = urlPath
    ? getProductSlugRedirect(route.path, localePath(`/${urlPath}_${productGetters.getItemId(product.value)}`))
    : undefined;
  if (slugRedirect) {
    preventCachingRedirectWithQuery();
    await navigateTo({ path: slugRedirect, query: route.query }, { redirectCode: 301, replace: true });
  }
}

setCurrentProduct(productForEditor.value || ({} as Product));
setProductMeta();
setBlocksListContext('product');
setBreadcrumbs();
addLastSeen(product.value);

async function fetchReviews() {
  const productVariationId = productGetters.getVariationId(product.value);
  await fetchProductReviews(Number(productId), productVariationId);
  if (isAuthorized.value) {
    await fetchProductAuthenticatedReviews(Number(productId), productVariationId);
  }
}
await fetchReviews();

watch(
  disableActions,
  () => {
    setCurrentProduct(productForEditor.value || ({} as Product));
  },
  { immediate: true },
);

/* TODO: This should only be temporary.
 *  It changes the url of the product page while on the page and switching the locale.
 *  Should be removed when the item search is refactored.
 */
watch(
  () => product.value.texts.urlPath,
  (value, oldValue) => {
    if (value !== oldValue) {
      navigateTo({
        path: localePath(`/${productGetters.getUrlPath(product.value)}_${productGetters.getItemId(product.value)}`),
        query: route.query,
        replace: true,
      });
    }
  },
);

watch(
  () => product.value,
  () => {
    setProductCanonicalMetaData(product.value);
    setProductMetaData(product.value);
    setProductRobotsMetaData(product.value);
  },
  { immediate: true },
);

watch(
  () => route.params,
  () => {
    const productName = computed(() => getDisplayName(product.value));
    const icon = 'sell';
    setPageMeta(productName.value, icon);
  },
  { immediate: true },
);

const observeRecommendedSection = () => {
  if (import.meta.client && recommendedSection.value) {
    const observer = new globalThis.IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          showRecommended.value = true;
          observer.disconnect();
        }
      },
      {
        threshold: 0,
        rootMargin: '0px 0px 250px 0px',
      },
    );
    observer.observe(recommendedSection.value);
  }
};

async function handleVariationChange() {
  if (Number(productParams.variationId) !== variationId.value && variationId.value > 0) {
    try {
      productParams.id = itemId.value.toString();
      productParams.variationId = variationId.value;
      await fetchProduct(productParams);
      setCurrentProduct(productForEditor.value || ({} as Product));
      await fetchReviews();
      setProductMetaData(product.value);
    } catch (error) {
      useHandleError(error as ApiError);
    }
  }
}

onBeforeRouteLeave(() => {
  resetNotification();
  if (variationWatchHandler) {
    variationWatchHandler();
  }
});

onNuxtReady(() => {
  observeRecommendedSection();

  if (useCallisto().isEnabled) {
    variationWatchHandler = watch(variationId, handleVariationChange);
  }
});
</script>
