<template>
  <div data-testid="shipping-method" class="@md:px-4 my-6 @5xl:!my-4">
    <h3 class="text-neutral-900 text-lg font-bold">{{ t('shipping.method.heading') }}</h3>
    <div v-if="hasCheckoutAddress || shippingMethods.length > 0">
      <div v-if="!loading" class="mt-4">
        <ul
          v-if="shippingMethods && shippingMethods.length > 0"
          class="grid gap-y-4 @md:grid-cols-2 @md:gap-x-4 @5xl:!grid-cols-1"
          role="radiogroup"
          data-testid="shipping-method-list"
        >
          <SfListItem
            v-for="(method, index) in shippingMethods"
            :key="`shipping-method-${index}`"
            :disabled="disabled"
            tag="label"
            children-tag="div"
            class="border rounded-md items-start select-none"
            @click.prevent="updateShippingMethod(shippingProviderGetters.getParcelServicePresetId(method))"
          >
            <template #prefix>
              <SfRadio
                v-model="radioModel"
                :checked="
                  shippingProviderGetters.getShippingProfileId(cart).toString() ===
                  shippingProviderGetters.getParcelServicePresetId(method)
                "
                :value="shippingProviderGetters.getParcelServicePresetId(method)"
                class="flex items-center"
              />
            </template>
            <div class="flex items-center flex-row gap-2">
              <span>{{ shippingMethodName(method) }}</span>
              <span class="ml-auto">{{ getShippingAmount(shippingProviderGetters.getShippingAmount(method)) }}</span>
            </div>
            <div v-if="getDeliveryDays(shippingProviderGetters.getParcelServicePresetId(method))">
              <span class="text-sm">
                {{
                  t('shipping.method.maxDeliveryDays', {
                    days: getDeliveryDays(shippingProviderGetters.getParcelServicePresetId(method)),
                  })
                }}</span
              >
            </div>
          </SfListItem>
        </ul>

        <div
          v-else
          class="flex items-start bg-warning-100 shadow-md pr-2 pl-4 ring-1 ring-warning-200 typography-text-sm @md:typography-text-base py-1 rounded-md"
          data-testid="no-shipping-method-available"
        >
          <SfIconWarning class="mt-2 mr-2 text-warning-700 shrink-0" />
          <div class="py-2 mr-2">
            {{ t('shipping.method.noMethodsAvailable') }}
          </div>
        </div>
      </div>
      <ShippingMethodSkeleton v-else />

      <ShippingPrivacy v-if="showShippingPrivacy" />
    </div>
    <div
      v-else
      data-testid="shipping-method-no-address-set"
      class="mt-4 bg-gray-200 shadow-md p-4 ring-1 ring-gray-300 text-gray-700 typography-text-sm @md:typography-text-base rounded-md"
    >
      {{ t('shipping.noShippingMethodsNoAddress') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { AddressType, shippingProviderGetters, cartGetters } from '@plentymarkets/shop-api';
import { SfIconWarning, SfListItem, SfRadio } from '@storefront-ui/vue';
import type { CheckoutShippingEmits, ShippingMethodProps } from './types';

// Arizona: "DHL Kleinpaket - DHL Kleinpaket" → "DHL Kleinpaket" when provider and profile have the same name
const shippingMethodName = (method: Parameters<typeof shippingProviderGetters.getShippingMethodName>[0]) => {
  const name = shippingProviderGetters.getShippingMethodName(method);
  const [provider, profile] = name.split(' - ');
  return provider && provider === profile ? provider : name;
};

const { disabled = false, loading = false } = defineProps<ShippingMethodProps>();
const { hasCheckoutAddress } = useCheckoutAddress(AddressType.Shipping);
const emit = defineEmits<CheckoutShippingEmits>();

const { data: cart } = useCart();
const { format } = usePriceFormatter();
const { selectedMethod } = useCartShippingMethods();
const { shippingMethods } = useCheckoutPagePaymentAndShipping();
const radioModel = ref(shippingProviderGetters.getShippingProfileId(cart.value));

const showShippingPrivacy = computed(
  () =>
    shippingMethods.value.length > 0 &&
    selectedMethod.value &&
    shippingProviderGetters.getDataPrivacyAgreementHint(selectedMethod.value),
);

const getDeliveryDays = (method: string) => {
  return cartGetters.getMaxDeliveryDays(cart.value, Number(method));
};

const updateShippingMethod = (shippingId: string) => {
  if (disabled) return;
  radioModel.value = shippingId;
  emit('update:shippingMethod', radioModel.value);
};

const getShippingAmount = (amount: string) => {
  return amount === '0' ? t('shipping.method.free') : format(Number(amount));
};
// Arizona: shipping methods are shown before an address is entered (plentyONE uses the session's country) and the
// first one is chosen when the cart has none of the listed methods, so a shipping method is always preselected
watch(
  shippingMethods,
  (methods) => {
    if (disabled || !methods?.length) return;
    const current = shippingProviderGetters.getShippingProfileId(cart.value);
    const ids = methods.map((method) => shippingProviderGetters.getParcelServicePresetId(method));
    if (!current || !ids.includes(current)) updateShippingMethod(ids[0]!);
  },
  { immediate: true },
);
</script>
