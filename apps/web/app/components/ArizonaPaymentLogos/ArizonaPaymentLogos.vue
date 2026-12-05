<template>
  <div data-testid="payment-logos">
    <p class="text-neutral-900 mb-3">Wir akzeptieren</p>
    <ul class="flex flex-wrap gap-2">
      <li
        v-for="logo in logos"
        :key="logo.name"
        :title="logo.name"
        class="w-[64px] h-[40px] rounded-md border border-neutral-200 bg-white flex items-center justify-center overflow-hidden p-1"
      >
        <img v-if="logo.src" :src="logo.src" :alt="logo.name" width="56" height="32" class="max-w-full max-h-full object-contain" />
        <span v-else class="text-[11px] font-bold leading-tight text-center text-neutral-900">{{ logo.name }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { getArizonaPaymentDisplay, sortArizonaPaymentMethods } from '~/utils/arizonaPayment';

/**
 * Arizona: all payment methods plentyONE currently offers in this shop, with the same names, logos and order as in
 * the checkout (utils/arizonaPayment.ts), shown under the cart's checkout button.
 */
const { data: paymentMethods, fetchPaymentMethods } = usePaymentMethods();

// Google Pay and Apple Pay (PayPal plugin, active for DE, AT, BE, ES, FR, IT, NL, PL) only reach the list after the
// checkout has told plentyONE which wallets the browser supports – Apple Pay never in Chrome. They are accepted, so
// they are always shown.
const PAYPAL_LOGOS = 'https://cdn02.plentyone.com/f05ilw2rfpls/plugin/57/paypal/images/logos/smartPayment/';
const WALLETS = [
  { id: 6045, name: 'Apple Pay', src: `${PAYPAL_LOGOS}PAYPAL_APPLE_PAY.svg` },
  { id: 6044, name: 'Google Pay', src: `${PAYPAL_LOGOS}PAYPAL_GOOGLE_PAY.svg` },
];

const logos = computed(() => {
  const methods = sortArizonaPaymentMethods(paymentMethods.value?.list ?? []);
  const fromShop = methods
    .filter((method) => !WALLETS.some((wallet) => wallet.id === method.id))
    .map((method) => {
      const display = getArizonaPaymentDisplay(method);
      return { name: display.title, src: display.logo };
    });
  return [...fromShop, ...WALLETS.map(({ name, src }) => ({ name, src }))];
});

onMounted(async () => {
  if (!paymentMethods.value?.list?.length) await fetchPaymentMethods();
});
</script>
