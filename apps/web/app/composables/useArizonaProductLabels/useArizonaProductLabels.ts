import { productGetters, type Product } from '@plentymarkets/shop-api';
import type { ArizonaLabelColor, ArizonaProductLabel } from './types';

/**
 * Arizona: labels like large fashion shops, shared by the product card and the product detail page.
 * Tagesangebot (today's deals file), Deal (reduced against the comparison price), Bestseller (sold at least
 * BESTSELLER_MIN times in the last 7 days, from bestseller.json of shop_bestseller.py), Neu (plentyONE shop action
 * "Neuheit" or released within the last NEW_DAYS days) and Set/Paket from the item name or plentyONE bundles.
 */
const BESTSELLER_MIN = 10;
const NEW_DAYS = 30;

export const arizonaLabelColors = {
  red: 'bg-[#C8102E] text-white',
  white: 'bg-white text-neutral-900',
  black: 'bg-neutral-900 text-white',
} as const satisfies Record<ArizonaLabelColor, string>;

export const useArizonaProductLabels = (product: Ref<Product>) => {
  // follows the product, so a variation change on the detail page updates prices and labels
  const prices = computed(() => useProductPrice(product.value));
  const price = computed(() => prices.value.price.value);
  const crossedPrice = computed(() => prices.value.crossedPrice.value);
  const { isDeal } = useArizonaDailyDeals();
  const { bestseller } = useArizonaShopFacts();

  const isDailyDeal = computed(() => isDeal(productGetters.getItemId(product.value)));

  const discountPercent = computed(() => {
    const current = price.value;
    const crossed = crossedPrice.value;
    if (!current || !crossed || crossed <= current) return 0;
    if (Math.round(current * 100) === Math.round(crossed * 100)) return 0;
    return Math.round((1 - current / crossed) * 100);
  });

  const isBestseller = computed(
    () => (bestseller.value?.[String(productGetters.getItemId(product.value))] ?? 0) >= BESTSELLER_MIN,
  );

  const isNew = computed(() => {
    const item = product.value.item as { storeSpecial?: { id?: number } | null } | undefined;
    if (item?.storeSpecial?.id === 2) return true;
    const releasedAt = (product.value.variation as { releasedAt?: string | null } | undefined)?.releasedAt;
    if (!releasedAt) return false;
    const released = new Date(releasedAt.replace(' ', 'T')).getTime();
    return !Number.isNaN(released) && released <= Date.now() && Date.now() - released < NEW_DAYS * 86_400_000;
  });

  // Paket: multipacks in the item name ("3er-Pack", "5er Pack", "Doppelpack", "Multipack", "Paket", "3 Stück").
  // Set: plentyONE bundles, "Set" in the item name ("2er-Set", "Trainingsset") or two-piece outfits (Jogginganzug, Zweiteiler).
  const bundleLabel = computed(() => {
    const name = getDisplayName(product.value);
    if (/\d+\s?er[\s-]?pack|\d+[\s-]?pack\b|doppelpack|multipack|\bpaket\b|\b\d+\s?(stück|stk)\b/i.test(name))
      return 'Paket';
    if (
      Boolean((product.value.variation as { bundleType?: string | null } | undefined)?.bundleType) ||
      /sets?($|[\s\-),.])|anzug\b|zweiteiler/i.test(
        name.replace(/(sun|head|off|on|out|up|re|as|mind|tool)sets?\b/gi, ''),
      )
    )
      return 'Set';
    return '';
  });

  /** Deal, Bestseller, Neu – in this order */
  const labels = computed(() =>
    (
      [
        { key: 'deal', text: 'Deal', color: 'red', show: Boolean(discountPercent.value) },
        { key: 'bestseller', text: 'Bestseller', color: 'white', show: isBestseller.value },
        { key: 'new', text: 'Neu', color: 'black', show: isNew.value },
      ] as (ArizonaProductLabel & { show: boolean })[]
    ).filter((label) => label.show),
  );

  // Special offers are compared with the regular price, everything else with the RRP
  const crossedPriceLabel = computed(() => (productGetters.getSpecialOffer(product.value) ? 'Statt' : 'UVP'));

  return {
    price,
    crossedPrice,
    isDailyDeal,
    discountPercent,
    isBestseller,
    isNew,
    bundleLabel,
    labels,
    crossedPriceLabel,
    labelColors: arizonaLabelColors,
  };
};
