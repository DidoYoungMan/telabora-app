/**
 * Base44 helper kept for ported pages (createPageUrl).
 *
 * Original behaviour: returns '/' + slug. In our suite the pages live under
 * '/apps/<appId>/...', so we automatically prefix according to the current URL.
 * Page names with spaces become URL slugs with hyphens. Query strings preserved.
 */
export function createPageUrl(pageName: string): string {
  const slug = pageName.replace(/ /g, '-');
  if (typeof window === 'undefined') return '/' + slug;
  const m = window.location.pathname.match(/^(\/apps\/[^/]+)/);
  const prefix = m ? m[1] : '';
  return `${prefix}/${slug}`;
}