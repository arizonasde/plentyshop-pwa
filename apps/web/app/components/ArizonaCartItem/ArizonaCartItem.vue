<template>
  <div class="relative flex gap-4 py-6" data-testid="cart-product-card">
    <UiLink
      :tag="NuxtLink"
      :to="path"
      class="shrink-0 self-start w-[30%] min-w-[96px] max-w-[170px] aspect-[3/4] rounded-2xl bg-[#F3F3F3] overflow-hidden flex items-center justify-center isolate"
      data-testid="cart-product-card-link"
    >
      <NuxtImg
        :src="addModernImageExtension(image) || '/_nuxt-plenty/images/placeholder.png'"
        :alt="imageAlt || itemName"
        width="340"
        height="453"
        loading="lazy"
        class="w-full h-full object-contain mix-blend-multiply p-2"
      />
    </UiLink>

    <div class="flex flex-col flex-1 min-w-0">
      <div class="flex items-start gap-3">
        <div class="flex-1 min-w-0">
          <p v-if="brandName" class="font-bold text-neutral-900 @md:text-lg leading-snug" data-testid="cart-item-brand">
            {{ brandName }}
          </p>
          <UiLink
            :tag="NuxtLink"
            :to="path"
            variant="secondary"
            class="block no-underline !text-neutral-900 @md:text-lg leading-snug break-words hover:underline"
          >
            {{ itemName }}
          </UiLink>
        </div>

        <div class="hidden @md:block">
          <label :for="`qty-${cartItem.id}`" class="sr-only">Menge</label>
          <div class="relative">
            <select
              :id="`qty-${cartItem.id}`"
              v-model.number="quantity"
              :disabled="busy"
              class="appearance-none w-[120px] h-12 pl-4 pr-10 border-2 border-neutral-900 rounded-lg bg-white text-lg disabled:opacity-50 cursor-pointer"
              data-testid="cart-item-quantity"
              @change="changeQuantity"
            >
              <option v-for="n in quantityOptions" :key="n" :value="n">{{ n }}</option>
            </select>
            <SfIconExpandMore class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <button
          type="button"
          class="shrink-0 -mt-1 -mr-1 p-2 rounded-full hover:bg-neutral-100 disabled:opacity-50"
          :aria-label="t('common.actions.removeItemFromBasket')"
          :disabled="busy"
          data-testid="remove-item-from-basket"
          @click="removeItem"
        >
          <SfLoaderCircular v-if="busy" size="sm" />
          <SfIconClose v-else />
        </button>
      </div>

      <p class="mt-2 @md:text-lg text-neutral-900" data-testid="cart-item-price">
        {{ format(lineTotal) }}
        <span v-if="cartItem.quantity > 1" class="text-sm text-neutral-500">
          ({{ format(cartGetters.getCartItemPrice(cartItem)) }} / Stück)
        </span>
      </p>

      <ul class="mt-2 text-neutral-500 @md:text-lg leading-snug">
        <li v-for="attribute in attributes" :key="attribute.name">{{ attribute.label }}: {{ attribute.value }}</li>
      </ul>

      <div
        v-if="cartItem.basketItemOrderParams?.length"
        class="mt-2 text-sm text-neutral-700"
        data-testid="cart-item-order-params"
      >
        <div>{{ t('orderProperties.additionalCostsPerItem') }}:</div>
        <CartOrderProperty
          v-for="property in cartItem.basketItemOrderParams"
          :key="property.propertyId"
          :cart-item="cartItem"
          :basket-item-order-param="property"
        />
      </div>

      <ul v-if="cartItem.variation?.bundleComponents" class="mt-2 text-sm text-neutral-700">
        <li v-for="(component, index) in cartItem.variation.bundleComponents" :key="index">
          {{ productBundleGetters.getBundleItemQuantity(component) }}x
          {{ productBundleGetters.getBundleItemName(component) }}
        </li>
      </ul>

      <span
        v-if="lowStock"
        class="mt-3 self-start rounded-md bg-neutral-100 px-3 py-1.5 text-sm font-bold text-neutral-900"
        data-testid="cart-item-low-stock"
      >
        Geringer Bestand
      </span>

      <div class="mt-auto pt-4 flex items-end justify-between gap-3">
        <button
          type="button"
          class="underline underline-offset-4 decoration-1 @md:text-lg text-neutral-900 hover:decoration-2 disabled:opacity-50"
          :disabled="busy"
          data-testid="cart-item-to-wishlist"
          @click="moveToWishlist"
        >
          Zu den Favoriten
        </button>

        <div class="@md:hidden">
          <label :for="`qty-m-${cartItem.id}`" class="sr-only">Menge</label>
          <div class="relative">
            <select
              :id="`qty-m-${cartItem.id}`"
              v-model.number="quantity"
              :disabled="busy"
              class="appearance-none w-[84px] h-11 pl-3 pr-8 border-2 border-neutral-900 rounded-lg bg-white disabled:opacity-50"
              @change="changeQuantity"
            >
              <option v-for="n in quantityOptions" :key="n" :value="n">{{ n }}</option>
            </select>
            <SfIconExpandMore size="sm" class="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { cartGetters, productBundleGetters, productGetters, productImageGetters } from '@plentymarkets/shop-api';
import type { Product } from '@plentymarkets/shop-api';
import { SfIconClose, SfIconExpandMore, SfLoaderCircular } from '@storefront-ui/vue';
import type { ArizonaCartItemProps } from './types';

/**
 * Arizona: cart row in the style of the Zalando cart – large image on a light grey tile, brand in bold, name, price,
 * colour/size in grey, quantity dropdown, remove button, "Zu den Favoriten" (moves the item to the wishlist) and a
 * "Geringer Bestand" hint when fewer than 3 pieces are in stock (stock files of useArizonaStock).
 */
const { cartItem } = defineProps<ArizonaCartItemProps>();

const NuxtLink = resolveComponent('NuxtLink');
const { addModernImageExtension, getImageForViewport } = useModernImage();
const { data: cartData, setCartItemQuantity, deleteCartItem } = useCart();
const { isWishlistItem, addWishlistItem } = useWishlist();
const { send } = useNotification();
const { format } = usePriceFormatter();
const localePath = useLocalizedPath();

const variation = computed(() => cartItem.variation ?? ({} as Product));
const brandName = computed(() => (cartItem.variation ? getBrandName(cartItem.variation) : ''));
const itemName = computed(
  () => (cartItem.variation && getDisplayName(cartItem.variation)) || cartGetters.getItemName(cartItem),
);
const image = computed(() => (cartItem.variation ? getImageForViewport(cartItem.variation, 'CartProductCard') : ''));
const imageAlt = computed(() => {
  const first = cartItem.variation?.images?.all?.[0];
  return first ? productImageGetters.getImageAlternate(first) : '';
});
const path = computed(() => localePath('/' + cartGetters.getProductPath(cartItem, useCallisto().isEnabled)));
const attributes = computed(() => cartGetters.getItemAttributes(cartItem));
const lineTotal = computed(() => cartGetters.getCartItemPrice(cartItem) * cartGetters.getItemQty(cartItem));

const { getStock } = useArizonaStock(() => productGetters.getItemId(variation.value) as unknown as number);
const lowStock = computed(() => {
  const stock = getStock(cartItem.variationId);
  return stock !== undefined && stock > 0 && stock < 3;
});

const busy = ref(false);
const quantity = ref(cartGetters.getItemQty(cartItem));
watch(
  () => cartGetters.getItemQty(cartItem),
  (value) => (quantity.value = value),
);

const quantityOptions = computed(() => {
  const min = Math.max(1, productGetters.getMinimumOrderQuantity(variation.value) || 1);
  const stock = getStock(cartItem.variationId);
  // Stock files cap at 3 ("more than 2"), so they only limit the list when fewer than 3 are left
  const max = Math.max(stock !== undefined && stock < 3 ? stock : 10, quantity.value, min);
  return Array.from({ length: max - min + 1 }, (_, index) => min + index);
});

const changeQuantity = async () => {
  const wanted = quantity.value;
  busy.value = true;
  try {
    await setCartItemQuantity({ quantity: wanted, cartItemId: cartItem.id, productId: cartItem.variationId });
    // plentyONE answers with the maximum it can sell when the wanted quantity is not available
    const possible = cartData.value?.itemQuantity;
    if (possible && wanted > possible) {
      await setCartItemQuantity({ quantity: possible, cartItemId: cartItem.id, productId: cartItem.variationId });
      quantity.value = possible;
    }
  } finally {
    busy.value = false;
  }
};

const removeItem = async () => {
  busy.value = true;
  try {
    await deleteCartItem(cartItem);
    send({ message: t('cart.itemRemoved'), type: 'positive' });
  } finally {
    busy.value = false;
  }
};

const moveToWishlist = async () => {
  busy.value = true;
  try {
    if (!isWishlistItem(cartItem.variationId)) {
      await addWishlistItem({ variationId: cartItem.variationId, quantity: 1 });
    }
    await deleteCartItem(cartItem);
    send({ message: 'Der Artikel liegt jetzt in deinen Favoriten.', type: 'positive' });
  } finally {
    busy.value = false;
  }
};
</script>
