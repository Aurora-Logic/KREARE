import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

// Filters, tabs and searches live in the address, so a view can be linked,
// bookmarked and returned to with Back. Replacing (not pushing) keeps typing
// in a search box from filling the history.

export function useUrlState() {
  const [params, setParams] = useSearchParams();
  const get = useCallback((key: string) => params.get(key) ?? '', [params]);
  const list = useCallback((key: string) => (params.get(key) ?? '').split(',').filter(Boolean), [params]);
  const set = useCallback(
    (changes: Record<string, string | string[] | null>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(changes)) {
            const value = Array.isArray(v) ? v.join(',') : v;
            if (value) next.set(k, value);
            else next.delete(k);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );
  return { params, get, list, set };
}

/** The address of the current page with one search parameter changed, for tab links. */
export function withParam(params: URLSearchParams, key: string, value: string | null, drop: string[] = []) {
  const next = new URLSearchParams(params);
  for (const d of drop) next.delete(d);
  if (value) next.set(key, value);
  else next.delete(key);
  const s = next.toString();
  return s ? `?${s}` : '?';
}
