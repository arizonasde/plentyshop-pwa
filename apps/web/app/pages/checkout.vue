<template>
  <NuxtLayout
    name="checkout"
    :back-label-desktop="t('common.actions.back')"
    :back-label-mobile="t('common.actions.back')"
    :heading="t('common.labels.checkout')"
  >
    <div v-if="cart" class="@lg:grid @lg:grid-cols-12 @lg:gap-x-6">
      <!-- Arizona: from 1024 px the form splits into two columns (address | shipping + payment), so the whole checkout
           fits on one screen next to the buy box without scrolling -->
      <div
        class="arizona-float-labels col-span-7 @xl:col-span-8 mb-10 @lg:mb-0 @5xl:grid @5xl:grid-cols-2 @5xl:gap-x-6 @5xl:items-start"
      >
        <div>
          <UiDivider id="top-contact-information-divider" class="w-screen @md:w-auto -mx-4 @md:mx-0" />
          <ContactInformation id="contact-information" />
          <UiDivider id="top-shipping-divider" class="w-screen @md:w-auto -mx-4 @md:mx-0" />
          <AddressContainer id="shipping-address" :key="0" :type="AddressType.Shipping" />
          <UiDivider id="top-billing-divider" class="w-screen @md:w-auto -mx-4 @md:mx-0" />
          <div v-if="showBillingAddressSection">
            <AddressContainer id="billing-address" :key="1" :type="AddressType.Billing" />
            <UiDivider id="bottom-billing-divider" class-name="w-screen @md:w-auto -mx-4 @md:mx-0" />
          </div>
        </div>
        <div>
          <UiDivider class="hidden @5xl:block" />
          <div class="relative" :class="{ 'pointer-events-none opacity-50': disableShippingPayment }">
            <ShippingMethod
              :disabled="disableShippingPayment"
              :loading="!checkoutReady"
              @update:shipping-method="handleShippingMethodUpdate"
            />
            <SfLoaderCircular
              v-if="disableShippingPayment"
              class="absolute mt-5 right-0 left-0 m-auto z-loader"
              size="2xl"
            />
            <UiDivider class="w-screen @md:w-auto -mx-4 @md:mx-0" />
            <PreferredDeliveryPackstationFinder v-if="countryHasDelivery" />
            <PreferredDelivery v-if="countryHasDelivery" />
            <UiDivider v-if="preferredDeliveryAvailable" class="w-screen @md:w-auto -mx-4 @md:mx-0" />
            <CheckoutPayment :disabled="disableShippingPayment" @update:active-payment="handlePaymentMethodUpdate" />
          </div>
          <UiDivider class="w-screen @md:w-auto -mx-4 @md:mx-0" />
          <CustomerReference />
          <CustomerWish />
        </div>
      </div>
      <!-- Arizona: total, terms and buy button together at the top of the right column and kept in view while the
           form on the left is filled in; the items follow below (the box scrolls on its own when it is taller than the window) -->
      <div class="col-span-5 @xl:col-span-4">
        <div
          class="@lg:sticky @lg:top-4 h-fit @lg:max-h-[calc(100vh-2rem)] @lg:overflow-y-auto"
          data-testid="checkout-buy-box"
        >
          <div
            class="relative rounded-3xl bg-[#F3F3F3] overflow-hidden"
            :class="{ 'pointer-events-none opacity-50': cartLoading }"
          >
            <div class="px-4 @md:px-6 pt-5" data-testid="checkout-expected-delivery">
              <p class="text-sm text-neutral-600">Erwartete Zustellung</p>
              <p class="text-lg font-bold">{{ expectedDelivery }}</p>
              <p class="text-sm text-neutral-700">{{ DELIVERY_LABEL }}</p>
              <UiDivider class="mt-4" />
            </div>
            <SfLoaderCircular
              v-if="cartLoading"
              class="absolute top-[130px] right-0 left-0 m-auto z-loader"
              size="2xl"
            />
            <OrderSummary v-if="cart" :cart="cart">
              <CheckoutExportDeliveryHint v-if="cart.isExportDelivery" />
              <CheckoutGeneralTerms class="!mx-0 mb-4" />
              <ClientOnly>
                <PaymentButtons />
              </ClientOnly>
              <ModuleComponentRendering area="checkout.afterBuyButton" />
              <ArizonaSecureCheckout />
              <GuaranteeNoticeBanner
                v-if="isGuaranteeNoticeEnabled && guaranteeNoticeDisplayMode === GUARANTEE_NOTICE_DISPLAY_MODE.Inline"
                class="mt-4"
              />
              <GuaranteeNotice
                v-else-if="
                  isGuaranteeNoticeEnabled && guaranteeNoticeDisplayMode === GUARANTEE_NOTICE_DISPLAY_MODE.Modal
                "
              />
            </OrderSummary>
            <Coupon class="px-4 @md:px-6 pb-2" />
          </div>
          <div data-testid="checkout-items">
            <div v-for="(cartItem, index) in cart?.items" :key="cartItem.id">
              <UiCartProductCard :cart-item="cartItem" :class="{ 'border-t': index === 0 }" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { SfLoaderCircular } from '@storefront-ui/vue';
import type { ApiError } from '@plentymarkets/shop-api';
import { AddressType, cartGetters } from '@plentymarkets/shop-api';
import type { Locale } from '#i18n';
import { formatArizonaExpectedDelivery } from '~/utils/arizonaDelivery';

defineI18nRoute({
  locales: process.env.LANGUAGELIST?.split(',') as Locale[],
});

definePageMeta({
  layout: 'simplified-header-and-footer',
  pageType: 'static',
  middleware: ['reject-empty-checkout'],
});

const { send } = useNotification();
const localePath = useLocalizedPath();
const { emit } = usePlentyEvent();
const { countryHasDelivery } = useCheckoutAddress(AddressType.Shipping);
const checkoutReady = ref(false);
const {
  cart,
  cartIsEmpty,
  cartLoading,
  persistShippingAddress,
  persistBillingAddress,
  setBillingSkeleton,
  setShippingSkeleton,
  showBillingAddressSection,
} = useCheckout();
const { preferredDeliveryAvailable } = usePreferredDelivery();
const { fetchPaymentMethods } = usePaymentMethods();
const { getScript } = usePayPal();
const { paymentLoading, shippingLoading, handleShippingMethodUpdate, handlePaymentMethodUpdate } =
  useCheckoutPagePaymentAndShipping();

emit('frontend:beginCheckout', cart.value);
if (import.meta.client) useLogEvent().logOpeningCheckout();

const isGuaranteeNoticeEnabled = useFeatureFlag('shopPwaEnableEu2025-1960', false);
const { getBooleanSetting: getShowGuaranteeNotice } = useSiteSettings('showGuaranteeNotice');
const { getSetting: getGuaranteeNoticeDisplayMode } = useSiteSettings(GUARANTEE_NOTICE_DISPLAY_MODE_SETTING);
const guaranteeNoticeDisplayMode = computed(() =>
  resolveGuaranteeNoticeDisplayMode(getGuaranteeNoticeDisplayMode(), getShowGuaranteeNotice(true)),
);

const checkPayPalPaymentsEligible = async () => {
  if (import.meta.client) {
    const { data: cart } = useCart();
    const currency = computed(() => cartGetters.getCurrency(cart.value) || (useAppConfig().fallbackCurrency as string));

    await getScript(currency.value, true);
  }
};
await callOnce(async () => {
  await fetchPaymentMethods();
});

onNuxtReady(async () => {
  await useFetchAddressesData()
    .fetch()
    .then(() => persistShippingAddress())
    .then(() => persistBillingAddress())
    .catch((error: ApiError) => useHandleError(error))
    .finally(() => {
      setBillingSkeleton(false);
      setShippingSkeleton(false);
    });

  await Promise.all([
    checkPayPalPaymentsEligible(),
    useCartShippingMethods().getShippingMethods(),
  ]);

  checkoutReady.value = true;
});

// Arizona: expected delivery days at the top of the buy box (same rules as product page and cart, utils/arizonaDelivery)
const DELIVERY_LABEL = 'Standard-Lieferung mit DHL';
const expectedDelivery = ref('In 1–3 Werktagen');
onMounted(() => (expectedDelivery.value = formatArizonaExpectedDelivery()));

const disableShippingPayment = computed(() => shippingLoading.value || paymentLoading.value);
const { createOrderLoading: processingOrder } = useDynamicPaymentButtons();

watch(cartIsEmpty, async () => {
  if (!processingOrder.value) {
    send({ type: 'neutral', message: t('cart.emptyNotification') });
    await navigateTo(localePath(paths.cart));
  }
});
</script>

<style>
/* Arizona: labels inside the input fields (small, at the top of the field) instead of above them */
.arizona-float-labels label:has(> [data-testid='input'], > [data-testid='select']),
.arizona-float-labels form[data-testid='contact-information-form'] {
  position: relative;
}
.arizona-float-labels label:has(> [data-testid='input'], > [data-testid='select']) > [data-testid='form-label'],
.arizona-float-labels label[for='customerEmail'] > [data-testid='form-label'] {
  position: absolute;
  z-index: 1;
  left: 1rem;
  top: 0.4rem;
  padding: 0;
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1rem;
  color: rgb(115 115 115);
  pointer-events: none;
}
.arizona-float-labels [data-testid='input'] {
  height: 3.5rem !important;
  align-items: flex-end;
  padding-bottom: 0.45rem;
}
.arizona-float-labels [data-testid='select-input'] {
  padding-top: 1.45rem;
  padding-bottom: 0.45rem;
}
</style>
