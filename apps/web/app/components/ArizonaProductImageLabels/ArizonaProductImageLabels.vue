<template>
  <!-- Arizona: the same labels as on the product card, placed on the first product image -->
  <div class="pointer-events-none absolute inset-0 z-raised" data-testid="product-image-labels">
    <!-- Tagesangebot, Deal, Bestseller and Neu in the top left corner (next to the back button on desktop) -->
    <ul
      v-if="isDailyDeal || labels.length"
      class="absolute right-3 flex flex-wrap gap-1"
      :class="topLeftOffset ? 'top-[18px] left-14' : 'top-3 left-3'"
    >
      <li
        v-if="isDailyDeal"
        class="rounded px-2 py-1 text-[13px] font-bold leading-none"
        :class="labelColors.red"
        data-testid="product-label-daily-deal"
      >
        Tagesangebot
      </li>
      <li
        v-for="label in labels"
        :key="label.key"
        class="rounded px-2 py-1 text-[13px] font-bold leading-none"
        :class="labelColors[label.color]"
        :data-testid="`product-label-${label.key}`"
      >
        {{ label.text }}
      </li>
    </ul>
    <span
      v-if="bundleLabel"
      class="absolute bottom-3 right-3 rounded px-2 py-1 text-[13px] font-bold leading-none"
      :class="labelColors.black"
      :data-testid="`product-label-${bundleLabel === 'Set' ? 'set' : 'pack'}`"
    >
      {{ bundleLabel }}
    </span>
  </div>
</template>

<script setup lang="ts">
import type { ArizonaProductImageLabelsProps } from './types';

defineProps<ArizonaProductImageLabelsProps>();

const { currentProduct } = useProducts();
const { isDailyDeal, labels, bundleLabel, labelColors } = useArizonaProductLabels(currentProduct);
</script>
