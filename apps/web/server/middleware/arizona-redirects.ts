import type { H3Event } from 'h3';
import { getCategoryRedirect } from '../utils/arizonaCategoryRedirect';
import { getEnglishRedirect } from '../utils/arizonaEnglishRedirect';

/**
 * Arizona: permanent redirects from the content pages of the old shop (Ceres) to the pages of this shop,
 * so links and search rankings of the old addresses keep working instead of showing an empty category.
 */
const REDIRECTS: Record<string, string> = {
  '/impressum': '/legal-disclosure',
  '/agb': '/terms-and-conditions',
  '/gtc': '/terms-and-conditions',
  '/datenschutz': '/privacy-policy',
  '/widerrufsrecht': '/cancellation-rights',
  '/kontakt': '/contact',
  // /shipping ist die Versandkosten-Übersicht je Lieferland (Fußzeile, „zzgl. Versandkosten“).
  '/versandkosten': '/shipping',
  '/zahlungsarten': '/service',
  '/zahlungsarten2': '/service',
  '/hilfe': '/service',
  '/retoure': '/service',
  '/sizecharts': '/service',
  '/black-friday': '/sale-und-outlet',
  '/sold': '/',
  '/artikel-nicht-gefunden': '/',
  '/startseite': '/',
  '/newsletter/newsletter-abmelden': '/newsletter/unsubscribe',
};

// CloudFront leaves the query out of its cache key: a cached redirect would hand one visitor's
// gclid/utm parameters to everybody else, so a redirect that carries a query is never cached.
const redirect = (event: H3Event, target: string, query: string | undefined) => {
  if (query) setResponseHeader(event, 'Cache-Control', 'private, no-store');
  return sendRedirect(event, target, 301);
};

export default defineEventHandler((event) => {
  const [rawPath = '/', query] = (event.path ?? '/').split('?');
  const english = getEnglishRedirect(rawPath);
  if (english) return redirect(event, `${english}${query ? `?${query}` : ''}`, query);
  const category = getCategoryRedirect(rawPath);
  if (category) return redirect(event, `${category}${query ? `?${query}` : ''}`, query);
  const path = rawPath
    .replace(/\/+$/, '')
    .toLowerCase()
    .replace(/^\/arizona2017-test(?=\/)/, '');
  const target = REDIRECTS[path] ?? (rawPath.toLowerCase().startsWith('/arizona2017-test') ? '/' : undefined);
  if (!target) return;
  const [targetPath, hash] = target.split('#');
  return redirect(event, `${targetPath}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`, query);
});
