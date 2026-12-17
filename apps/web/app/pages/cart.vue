<template>
  <NuxtLayout
    name="checkout"
    :back-label-desktop="t('common.actions.back')"
    :back-label-mobile="t('common.actions.back')"
    :heading="heading"
  >
    <div
      v-if="!cartIsEmpty"
      class="@md:grid @md:grid-cols-12 @md:gap-x-10 @md:px-4"
      data-testid="cart-page-content"
    >
      <div class="col-span-7 mb-6 @md:mb-0">
        <div class="flex items-start gap-3" data-testid="cart-delivery">
          <svg
            class="size-7 shrink-0 mt-0.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M9 3v6l3-2 3 2V3" />
            <path d="M7 15h4" />
          </svg>
          <div class="text-lg leading-snug">
            <p>Versandt durch ARIZONAS mit DHL</p>
            <p class="font-bold">{{ deliveryWindow }}</p>
          </div>
        </div>

        <div class="divide-y divide-neutral-200">
          <ArizonaCartItem v-for="cartItem in cart?.items" :key="cartItem.id" :cart-item="cartItem" />
        </div>
      </div>

      <div class="relative col-span-5 @md:sticky @md:top-10 h-fit" :class="{ 'pointer-events-none opacity-50': loading }">
        <SfLoaderCircular v-if="loading" class="absolute top-[130px] right-0 left-0 m-auto z-loader" size="2xl" />
        <div class="rounded-3xl bg-[#F3F3F3] p-6" data-testid="order-summary">
          <Coupon class="mb-4" />

          <dl class="space-y-2 text-lg">
            <div class="flex justify-between gap-4">
              <dt data-testid="subtotal-label">Zwischensumme</dt>
              <dd class="whitespace-nowrap" data-testid="subtotal">{{ format(totals.subtotal) }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt data-testid="shipping-label">Lieferung</dt>
              <dd class="whitespace-nowrap" data-testid="shipping">{{ format(cartGetters.getShippingPrice(cart)) }}</dd>
            </div>
            <div v-if="cartGetters.getCouponDiscount(cart)" class="flex justify-between gap-4">
              <dt data-testid="coupon-label">{{ t('coupon.name') }}</dt>
              <dd class="whitespace-nowrap" data-testid="coupon-value">{{ format(cartGetters.getCouponDiscount(cart)) }}</dd>
            </div>
          </dl>

          <div class="flex justify-between items-baseline gap-4 mt-4">
            <p class="min-w-0" data-testid="total-label">
              <span class="text-lg font-bold">Gesamtsumme</span>
              <span class="text-sm whitespace-nowrap"> inkl. MwSt.</span>
            </p>
            <p class="text-lg font-bold whitespace-nowrap" data-testid="total">{{ format(totals.total) }}</p>
          </div>

          <ArizonaFreeShippingProgress :cart="cart" class="mt-4 !bg-white" />

          <NuxtLink
            data-testid="checkout-button"
            :to="goToCheckout()"
            class="mt-5 flex items-center justify-center w-full h-14 rounded-full bg-neutral-900 text-white text-lg font-bold no-underline hover:bg-neutral-700 active:scale-[0.99] transition"
          >
            {{ t('common.actions.goToCheckout') }}
          </NuxtLink>

          <client-only>
            <PayPalExpressButton :disabled="loading" location="cartPage" class="mt-4" type="CartPreview" />
            <PayPalPayLaterBanner placement="cart" location="cartPage" :amount="totals.total" />
          </client-only>

          <ArizonaPaymentLogos class="mt-5" />
        </div>
      </div>
    </div>
    <div v-else class="flex items-center justify-center flex-col pt-24 pb-32" data-testid="cart-page-content">
      <h2 class="mt-8 typography-headline-3 font-bold">{{ t('cart.empty') }}</h2>
      <ModuleComponentRendering area="cart.empty" class="mt-6" />
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { SfLoaderCircular } from '@storefront-ui/vue';
import { cartGetters } from '@plentymarkets/shop-api';
import type { Locale } from '#i18n';
import { getArizonaDeliveryPromise } from '~/utils/arizonaDelivery';

defineI18nRoute({
  locales: process.env.LANGUAGELIST?.split(',') as Locale[],
});

const { setPageMeta } = usePageMeta();

definePageMeta({ pageType: 'static' });

const localePath = useLocalizedPath();
const { data: cart, cartIsEmpty, loading } = useCart();
const { format } = usePriceFormatter();
// Arizona: guests go straight to the checkout like in the mini cart, the e-mail field there starts the guest order
// (decided 25.11.2026, commit 63727fc9; PR #8 had brought back the extra /guest/login page)
const goToCheckout = () => localePath(paths.checkout);

// Arizona: cart in the style of the Zalando cart (heading with item count, delivery window, grey summary box)
const itemCount = computed(() => cart.value?.items?.reduce((sum, { quantity }) => sum + quantity, 0) ?? 0);
const heading = computed(() => (itemCount.value ? `Warenkorb (${itemCount.value} Artikel)` : 'Warenkorb'));
const totals = computed(() => cartGetters.getTotals(cart.value));

// The delivery days depend on the current time, so the browser replaces the generic wording (as on the product page)
const deliveryWindow = ref('Lieferung in 1–3 Werktagen');
onMounted(() => (deliveryWindow.value = getArizonaDeliveryPromise().window));

const icon = 'page';
setPageMeta(t('common.labels.cart'), icon);
</script>
