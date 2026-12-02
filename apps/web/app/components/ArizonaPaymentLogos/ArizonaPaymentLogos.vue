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

// Apple Pay (6045) and Google Pay (6044) are not offered (owner decision 02.12.2026), even if the PayPal plugin
// lists them once the browser has reported its wallets.
const HIDDEN_PAYMENT_METHOD_IDS = [6044, 6045];

const logos = computed(() =>
  sortArizonaPaymentMethods(paymentMethods.value?.list ?? [])
    .filter((method) => !HIDDEN_PAYMENT_METHOD_IDS.includes(method.id))
    .map((method) => {
      const display = getArizonaPaymentDisplay(method);
      return { name: display.title, src: display.logo };
    }),
);

onMounted(async () => {
  if (!paymentMethods.value?.list?.length) await fetchPaymentMethods();
});
</script>
