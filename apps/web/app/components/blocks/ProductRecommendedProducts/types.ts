export type CrossSellingRelationType = 'Accessory' | 'ReplacementPart' | 'Similar' | 'Bundle';

export type ProductRecommendedProductsProps = {
  name: string;
  type: string;
  content: ProductRecommendedProductsContent;
  configuration?: object;
  index?: number;
  meta: {
    uuid: string;
  };
  shouldLoad?: boolean;
  // Arizona: keep the height of a product slider free until it has loaded (home page), so the content below does not
  // jump when the lazily loaded slider appears (GSC mobile CLS 0.18 on the home page, 08.12.2026)
  reserveSpace?: boolean;
};

export type ProductRecommendedProductsContent = {
  index?: number;
  cacheKey?: string;
  source: {
    // Arizona: 'variations' shows a fixed list of variations (e.g. the bestsellers of the last days)
    // 'same_color': items of the product's main category in the same colour family
    type: 'category' | 'cross_selling' | 'last_seen' | 'variations' | 'same_color';
    categoryId: string;
    itemId: string;
    crossSellingRelation: CrossSellingRelationType;
    // Arizona: optional sort order, e.g. 'variation.createdAt_desc' for "new in" sliders (default: price ascending)
    sort?: string;
    // Arizona: comma-separated variation ids for type 'variations', shown in this order
    variationIds?: string;
    // Arizona: name of a list file in the webspace (e.g. 'beliebt', written daily by shop_bestseller.py) whose
    // variation ids replace variationIds while the file has entries
    variationList?: string;
  };
  text: {
    pretitle?: string;
    title?: string;
    subtitle?: string;
    htmlDescription?: string;
    color?: string;
    textAlignment?: 'left' | 'center' | 'right';
  };
  layout?: {
    fullWidth?: boolean;
    // Arizona: show a fixed variation list as a slider instead of the wide grid (home page)
    slider?: boolean;
  };
};
export type TextAlign = 'left' | 'center' | 'right';
export type SourceType = 'cross_selling' | 'category' | 'last_seen';
