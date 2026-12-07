/**
 * Arizona: renamed category paths (07.12.2026). Polish and Dutch categories carried German names
 * (e.g. /pl/kobiety/oberteile-i-t-shirty, /nl/sport/meisjes-sport/hosen). The old paths, including the
 * subcategories and products below them, move permanently to the new ones.
 */
const RENAMED_CATEGORY_PATHS: Record<string, string> = {
  '/pl/mezczyzni/oberteile-i-t-shirty': '/pl/mezczyzni/koszulki-i-bluzy',
  '/pl/kobiety/oberteile-i-t-shirty': '/pl/kobiety/bluzki-i-koszulki',
  '/pl/sport/sport-dla-mezczyzn/oberteile-shirts': '/pl/sport/sport-dla-mezczyzn/koszulki-i-bluzy',
  '/pl/sport/sport-dla-kobiet/oberteile-shirts': '/pl/sport/sport-dla-kobiet/koszulki-i-bluzy',
  '/nl/heren/kleding': '/nl/heren/tops-shirts',
  '/nl/sport/meisjes-sport/oberteile-shirts/langarmshirt': '/nl/sport/meisjes-sport/tops-shirts/longsleeves',
  '/nl/sport/meisjes-sport/oberteile-shirts': '/nl/sport/meisjes-sport/tops-shirts',
  '/nl/sport/meisjes-sport/anzuge': '/nl/sport/meisjes-sport/trainingspakken',
  '/nl/sport/meisjes-sport/kleider-rocke/kleid': '/nl/sport/meisjes-sport/jurken-rokken/jurk',
  '/nl/sport/meisjes-sport/kleider-rocke': '/nl/sport/meisjes-sport/jurken-rokken',
  '/nl/sport/meisjes-sport/hosen': '/nl/sport/meisjes-sport/broeken',
  '/nl/sport/meisjes-sport/jassen-westen/westen': '/nl/sport/meisjes-sport/jassen-bodywarmers/bodywarmers',
  '/nl/sport/meisjes-sport/jassen-westen': '/nl/sport/meisjes-sport/jassen-bodywarmers',
  '/nl/sport/jongens-sport/oberteile-shirts/langarmshirt': '/nl/sport/jongens-sport/tops-shirts/longsleeves',
  '/nl/sport/jongens-sport/oberteile-shirts': '/nl/sport/jongens-sport/tops-shirts',
  '/nl/sport/heren-sport/oberteile-shirts': '/nl/sport/heren-sport/tops-shirts',
  '/nl/sport/dames-sport/oberteile-shirts': '/nl/sport/dames-sport/tops-shirts',
};

const PREFIXES = Object.keys(RENAMED_CATEGORY_PATHS).sort((a, b) => b.length - a.length);

/** Returns the new path for a path at or below a renamed category, otherwise undefined. */
export const getCategoryRedirect = (rawPath: string): string | undefined => {
  const path = rawPath.toLowerCase();
  const prefix = PREFIXES.find((p) => path === p || path === `${p}/` || path.startsWith(`${p}/`));
  return prefix ? `${RENAMED_CATEGORY_PATHS[prefix]}${rawPath.slice(prefix.length)}` : undefined;
};
