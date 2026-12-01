/**
 * Prefixes a root-relative path with the deploy base (e.g. `/mako` on GitHub
 * Pages). With the default base `/` it returns the path unchanged.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path: string): string {
  return `${BASE}${path}`;
}
