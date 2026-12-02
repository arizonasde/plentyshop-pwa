<template>
  <!-- Arizona: the same labels as on the product card, placed on the first product image -->
  <div class="pointer-events-none absolute inset-0 z-raised" data-testid="product-image-labels">
    <span
      v-if="isDailyDeal"
      class="absolute rounded px-2 py-1 text-[13px] font-bold leading-none"
      :class="[labelColors.red, topLeftOffset ? 'top-[18px] left-14' : 'top-3 left-3']"
      data-testid="product-label-daily-deal"
    >
      Tagesangebot
    </span>
    <ul v-if="labels.length" class="absolute bottom-3 left-3 right-20 flex flex-wrap gap-1">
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
