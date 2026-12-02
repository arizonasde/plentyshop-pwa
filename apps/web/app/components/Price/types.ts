export type PriceProps = {
  price: number;
  crossedPrice: number | null;
  displayVatHint?: boolean;
  size?: 'sm' | 'base';
  testId?: string;
  /** Arizona: the detail page shows the comparison price in its own line below */
  hideCrossedPrice?: boolean;
};
