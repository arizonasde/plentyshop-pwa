<template>
  <div data-testid="payment-logos">
    <p class="text-neutral-900 mb-3">Wir akzeptieren</p>
    <ul class="flex flex-wrap gap-2">
      <li
        v-for="logo in logos"
        :key="logo.name"
        :title="logo.name"
        class="w-[64px] h-[40px] rounded-md border border-neutral-200 bg-white flex items-center justify-center overflow-hidden"
        :class="logo.tileClass"
      >
        <img v-if="logo.src" :src="logo.src" :alt="logo.name" width="64" height="32" class="w-full h-full" />
        <span v-else :class="logo.textClass">{{ logo.text }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
/**
 * Arizona: payment methods offered in the shop (see utils/arizonaPayment.ts) as small tiles under the cart's checkout
 * button. Own logo files where they exist, otherwise a plain word mark.
 */
const logos = [
  { name: 'PayPal', text: 'PayPal', textClass: 'font-extrabold italic text-[13px] text-[#003087]' },
  { name: 'Klarna', text: 'Klarna.', tileClass: '!bg-[#FFB3C7] !border-[#FFB3C7]', textClass: 'font-extrabold text-[13px] text-black' },
  { name: 'Kreditkarte (Visa, Mastercard)', src: '/_nuxt-plenty/payment-logos/kreditkarte.svg' },
  { name: 'Rechnung', src: '/_nuxt-plenty/payment-logos/rechnung.svg' },
  { name: 'Lastschrift (SEPA)', text: 'SEPA', textClass: 'font-extrabold italic text-[13px] text-[#10298E]' },
  { name: 'Vorkasse', src: '/_nuxt-plenty/payment-logos/vorkasse.svg' },
  { name: 'Sofortüberweisung', text: 'Sofort', textClass: 'font-bold text-[12px] text-neutral-900' },
];
</script>
