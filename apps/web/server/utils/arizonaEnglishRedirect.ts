/**
 * Arizona: the old shop had an English version (/en/…). This shop has no English, so those addresses are 404.
 * Product addresses keep their ids, so they go to the German product (the product page then corrects the slug);
 * /en itself goes to the start page. Other English paths stay 404: there is no matching page.
 */
export const getEnglishRedirect = (rawPath: string): string | undefined => {
  if (/^\/en\/?$/i.test(rawPath)) return '/';
  const product = rawPath.match(/^\/en\/(.*_\d+(?:_\d+)?)\/?$/i);
  return product ? `/${product[1]}` : undefined;
};
