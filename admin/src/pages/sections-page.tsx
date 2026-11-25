import { ArrowSquareOutIcon, BrowserIcon } from '@phosphor-icons/react';
import { useSections } from '@/api/queries';
import type { SectionSummary } from '@/api/types';
import { Toolbar } from '@/ui/components/shared/layout';
import { RecordTable, type RecordColumn } from '@/ui/components/shared/record-table';
import { SearchField } from '@/ui/components/shared/search-field';
import { EmptyState, ErrorState, TableSkeleton } from '@/ui/components/shared/states';
import { Button } from '@/ui/components/ui/button';
import { exact, plural, relative } from '@/ui/lib/format';
import { useUrlState } from '@/ui/lib/url-state';
import { VisibleBadge } from './status';

// The home page, section by section, in the order it is read. Each opens
// its own editor; the list says which are hidden and which still show the
// launch copy.

export function SectionsPage() {
  const url = useUrlState();
  const q = url.get('q').trim().toLowerCase();
  const { data, isPending, isError, error, refetch } = useSections();
  const rows = (data ?? []).filter((s) => !q || `${s.label} ${s.description}`.toLowerCase().includes(q));

  const columns: RecordColumn<SectionSummary>[] = [
    {
      key: 'section',
      header: 'Section',
      alwaysShown: true,
      sortValue: (s) => s.label,
      cell: (s) => (
        <span className="flex max-w-md min-w-0 flex-col">
          <span className="truncate">{s.label}</span>
          <span className="text-muted-foreground truncate text-xs">{s.description}</span>
        </span>
      ),
    },
    { key: 'number', header: 'Number', sortValue: (s) => s.number, cell: (s) => (s.number ? <span className="font-mono tabular-nums">{s.number}</span> : <span className="text-muted-foreground">—</span>) },
    { key: 'shown', header: 'On the page', sortValue: (s) => s.visible, cell: (s) => <VisibleBadge visible={s.visible} /> },
    {
      key: 'edited',
      header: 'Last edited',
      numeric: true,
      sortValue: (s) => s.updatedAt,
      cell: (s) =>
        s.updatedAt ? (
          <time dateTime={s.updatedAt} title={exact(s.updatedAt)} className="text-muted-foreground whitespace-nowrap">
            {relative(s.updatedAt)}
          </time>
        ) : (
          <span className="text-muted-foreground">Launch copy</span>
        ),
    },
  ];

  return (
    <>
      <Toolbar
        actions={
          <Button size="sm" variant="outline" render={<a href="/" target="_blank" rel="noopener" />} nativeButton={false}>
            <ArrowSquareOutIcon data-icon="inline-start" />
            Open the website
          </Button>
        }
      >
        <SearchField id="section-search" label="Search sections" placeholder="Hero, founder, footer…" value={url.get('q')} onValueChange={(v) => url.set({ q: v || null })} className="w-full sm:w-72" />
        <p className="text-muted-foreground text-[13px] tabular-nums" aria-live="polite">
          {data ? plural(rows.length, 'section') : null}
        </p>
      </Toolbar>
      {isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} title="The sections didn’t load" />
      ) : isPending ? (
        <TableSkeleton columns={4} rows={10} />
      ) : (
        <RecordTable
          tableId="sections"
          columns={columns}
          rows={rows}
          rowKey={(s) => s.key}
          rowHref={(s) => `/page/${s.key}`}
          pageSize={25}
          mobilePrimary={(s) => (
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate">{s.label}</span>
              {s.number ? <span className="text-muted-foreground shrink-0 font-mono tabular-nums">{s.number}</span> : null}
            </span>
          )}
          mobileSupporting={(s) => (s.updatedAt ? `Edited ${relative(s.updatedAt)}` : 'Launch copy')}
          mobileStatus={(s) => (s.visible ? null : <VisibleBadge visible={false} />)}
          emptyState={
            <EmptyState
              icon={<BrowserIcon />}
              title="No section matches"
              action={
                <Button variant="outline" size="sm" onClick={() => url.set({ q: null })}>
                  Clear the search
                </Button>
              }
            >
              Nothing is called “{url.get('q')}”.
            </EmptyState>
          }
        />
      )}
    </>
  );
}
