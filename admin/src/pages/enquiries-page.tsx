import { TrayIcon } from '@phosphor-icons/react';
import { useEnquiries } from '@/api/queries';
import type { Enquiry, EnquiryStatus } from '@/api/types';
import { FilterChips, FiltersButton, type ActiveFilter } from '@/ui/components/shared/filters-button';
import { Toolbar } from '@/ui/components/shared/layout';
import { RecordTable, type RecordColumn } from '@/ui/components/shared/record-table';
import { SearchField } from '@/ui/components/shared/search-field';
import { EmptyState, ErrorState, TableSkeleton } from '@/ui/components/shared/states';
import { Button } from '@/ui/components/ui/button';
import { Checkbox } from '@/ui/components/ui/checkbox';
import { exact, plural, relative } from '@/ui/lib/format';
import { useUrlState } from '@/ui/lib/url-state';
import { ENQUIRY_STATUS, EnquiryStatusBadge } from './status';

// Everyone who signed the card on the website, newest first. Search and the
// status filter live in the address, so "new enquiries" can be linked.

const STATUSES = Object.keys(ENQUIRY_STATUS) as EnquiryStatus[];

export function EnquiriesPage() {
  const url = useUrlState();
  const q = url.get('q');
  const status = url.list('status').filter((s): s is EnquiryStatus => (STATUSES as string[]).includes(s));
  const { data, isPending, isError, error, refetch } = useEnquiries({ q: q || undefined, status });
  const filters: ActiveFilter[] = status.map((s) => ({ key: s, label: `Status: ${ENQUIRY_STATUS[s]}`, onRemove: () => url.set({ status: status.filter((x) => x !== s) }) }));
  const clear = () => url.set({ status: null });

  const columns: RecordColumn<Enquiry>[] = [
    { key: 'ref', header: 'No.', sortValue: (e) => Number(e.id), cell: (e) => <span className="font-mono">#{e.reference}</span> },
    {
      key: 'who',
      header: 'From',
      sortValue: (e) => e.name,
      cell: (e) => (
        <span className="flex max-w-56 min-w-0 flex-col">
          <span className="truncate">{e.name}</span>
          <span className="text-muted-foreground truncate text-xs">{e.email}</span>
        </span>
      ),
    },
    { key: 'message', header: 'What they’re making', secondary: true, cell: (e) => <span className="text-muted-foreground line-clamp-1 max-w-md">{e.message}</span> },
    { key: 'status', header: 'Status', sortValue: (e) => STATUSES.indexOf(e.status), cell: (e) => <EnquiryStatusBadge status={e.status} /> },
    {
      key: 'received',
      header: 'Received',
      numeric: true,
      sortValue: (e) => e.createdAt,
      cell: (e) => (
        <time dateTime={e.createdAt} title={exact(e.createdAt)} className="text-muted-foreground whitespace-nowrap">
          {relative(e.createdAt)}
        </time>
      ),
    },
  ];

  return (
    <>
      <Toolbar>
        <SearchField id="enquiry-search" label="Search enquiries" placeholder="Name, email, words or number" value={q} onValueChange={(v) => url.set({ q: v || null })} className="w-full sm:w-72" />
        <FiltersButton count={filters.length} onClear={clear}>
          <fieldset className="flex flex-col gap-1">
            <legend className="text-muted-foreground mb-1 text-xs font-medium">Status</legend>
            {STATUSES.map((s) => (
              <div key={s} className="hover:bg-muted flex min-h-7 items-center gap-2 rounded-sm px-1">
                <Checkbox id={`f-${s}`} checked={status.includes(s)} onCheckedChange={(c) => url.set({ status: c ? [...status, s] : status.filter((x) => x !== s) })} />
                <label htmlFor={`f-${s}`} className="flex-1 cursor-pointer text-[13px]">
                  {ENQUIRY_STATUS[s]}
                </label>
              </div>
            ))}
          </fieldset>
        </FiltersButton>
        <p className="text-muted-foreground text-[13px] tabular-nums" aria-live="polite">
          {data ? plural(data.total, 'enquiry', 'enquiries') : null}
        </p>
      </Toolbar>
      <FilterChips filters={filters} onClearAll={clear} className="-mt-2" />
      {isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} title="The enquiries didn’t load" />
      ) : isPending ? (
        <TableSkeleton columns={5} />
      ) : (
        <RecordTable
          tableId="enquiries"
          columns={columns}
          rows={data.data}
          rowKey={(e) => e.id}
          rowHref={(e) => `/enquiries/${e.id}`}
          pageSize={25}
          defaultSort={{ field: 'received', descending: true }}
          mobilePrimary={(e) => (
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate">{e.name}</span>
              <span className="text-muted-foreground shrink-0 font-mono">#{e.reference}</span>
            </span>
          )}
          mobileSupporting={(e) => `${relative(e.createdAt)} · ${e.message}`}
          mobileStatus={(e) => <EnquiryStatusBadge status={e.status} />}
          emptyState={
            <EmptyState
              icon={<TrayIcon />}
              title={q || filters.length ? 'No enquiry matches' : 'No enquiries yet'}
              action={
                q || filters.length ? (
                  <Button variant="outline" size="sm" onClick={() => url.set({ q: null, status: null })}>
                    Clear the search and filters
                  </Button>
                ) : null
              }
            >
              {q ? `Nothing found for “${q}”.` : filters.length ? 'Try fewer filters.' : 'They arrive here when someone signs the card on the website.'}
            </EmptyState>
          }
        />
      )}
    </>
  );
}
