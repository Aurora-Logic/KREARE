import { QueryClient, useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { toast } from '@/ui/components/ui/toast';
import { errorMessage } from '@/ui/lib/errors';
import { ApiError } from './client';
import { api } from './endpoints';
import type { CollectionName, EnquiryFilters } from './types';

// Caching and refetching for every screen. Keys are grouped by resource, so
// a change to an order refreshes every list and page that shows orders.

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20_000,
      gcTime: 5 * 60_000,
      // A refused or missing record will not appear on a retry; a dropped
      // connection or a 503 might.
      retry: (failures, error) => failures < 2 && (!(error instanceof ApiError) || error.status === 0 || error.status >= 500),
      refetchOnWindowFocus: true,
    },
  },
});

export const keys = {
  home: ['home'] as const,
  sections: ['sections'] as const,
  section: (key: string) => ['sections', 'one', key] as const,
  collection: (type: CollectionName) => ['collections', type] as const,
  settings: ['settings'] as const,
  seo: ['seo'] as const,
  enquiries: (f?: EnquiryFilters) => ['enquiries', 'list', f ?? {}] as const,
  enquiry: (id: string) => ['enquiries', 'one', id] as const,
  notifications: ['notifications'] as const,
  search: (q: string) => ['search', q] as const,
};

export const useHome = () => useQuery({ queryKey: keys.home, queryFn: api.getHome });
export const useSections = () => useQuery({ queryKey: keys.sections, queryFn: api.listSections });
export const useSection = (key: string) => useQuery({ queryKey: keys.section(key), queryFn: () => api.getSection(key) });
export const useCollection = <K extends CollectionName>(type: K) => useQuery({ queryKey: keys.collection(type), queryFn: () => api.listCollection(type) });
export const useSettings = () => useQuery({ queryKey: keys.settings, queryFn: api.getSettings });
export const useSeo = () => useQuery({ queryKey: keys.seo, queryFn: api.getSeo });
// placeholderData keeps the last answer on screen while a new filter loads,
// so typing in the search never blinks the table to a skeleton.
export const useEnquiries = (f: EnquiryFilters = {}) => useQuery({ queryKey: keys.enquiries(f), queryFn: () => api.listEnquiries(f), placeholderData: (prev) => prev });
export const useEnquiry = (id: string) => useQuery({ queryKey: keys.enquiry(id), queryFn: () => api.getEnquiry(id) });
export const useNotifications = () => useQuery({ queryKey: keys.notifications, queryFn: api.notifications, refetchInterval: 60_000 });
export const useSearch = (q: string) => useQuery({ queryKey: keys.search(q), queryFn: () => api.search(q), enabled: q.trim().length >= 2, placeholderData: (prev) => prev });

/**
 * A change sent to the server. While it is on its way the caller shows it
 * pending (`isPending`); on success the named data is refetched and a toast
 * says what happened; on failure the server's own words are shown, in a toast
 * unless the caller shows them beside the form (`quiet`).
 */
export function useAction<TArgs, TResult>(
  fn: (args: TArgs) => Promise<TResult>,
  opts: {
    invalidate: QueryKey[];
    success?: string | ((result: TResult, args: TArgs) => string);
    quiet?: boolean;
    onSuccess?: (result: TResult, args: TArgs) => void;
  },
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async (result, args) => {
      await Promise.all(opts.invalidate.map((key) => qc.invalidateQueries({ queryKey: key })));
      if (opts.success) toast.add({ type: 'success', title: typeof opts.success === 'function' ? opts.success(result, args) : opts.success });
      opts.onSuccess?.(result, args);
    },
    onError: (error) => {
      if (opts.quiet) return;
      // The session ending is announced once, by the sign-in page.
      if (error instanceof ApiError && error.status === 401) return;
      toast.add({ type: 'error', title: 'Not done', description: errorMessage(error) });
    },
  });
}
