import { TrayIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { useHome } from '@/api/queries';
import { BarChart } from '@/ui/components/shared/charts';
import { Figure, Figures, Panel, PanelLink } from '@/ui/components/shared/layout';
import { BlockSkeleton, EmptyState, ErrorState } from '@/ui/components/shared/states';
import { count, exact, relative } from '@/ui/lib/format';
import { EnquiryStatusBadge } from './status';

// Home: what needs a person first (new enquiries), then what the website is
// showing. Every figure links to the list it counts.

export function HomePage() {
  const { data, isPending, isError, error, refetch } = useHome();
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} title="Home didn’t load" />;
  if (isPending) {
    return (
      <>
        <BlockSkeleton className="h-24 w-full" />
        <BlockSkeleton className="h-64 w-full" />
      </>
    );
  }
  const hidden = data.hiddenSections;
  return (
    <>
      <Figures>
        <Figure label="New enquiries" value={count(data.newEnquiries)} to="/enquiries?status=new" note="Not yet answered" tone={data.newEnquiries > 0 ? 'warning' : undefined} />
        <Figure label="Enquiries this month" value={count(data.enquiriesMonth)} to="/enquiries" />
        <Figure label="Hidden sections" value={count(hidden.length)} to="/page" note={hidden.length ? hidden.map((h) => h.label).join(', ') : 'Every section is on the page'} />
        <Figure
          label="Last page edit"
          value={data.lastEdit ? <time dateTime={data.lastEdit.at} title={exact(data.lastEdit.at)}>{relative(data.lastEdit.at)}</time> : '—'}
          to={data.lastEdit ? `/page/${data.lastEdit.key}` : '/page'}
          note={data.lastEdit ? data.lastEdit.label : 'Still the launch copy'}
        />
      </Figures>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel id="home-daily" title="Enquiries by day" bodyClassName="p-4">
          <BarChart points={data.daily} format={(n) => count(n)} caption="Enquiries for each of the last 14 days" />
        </Panel>
        <Panel id="home-recent" title="Latest enquiries" action={<PanelLink to="/enquiries">All enquiries</PanelLink>}>
          {data.recent.length === 0 ? (
            <EmptyState icon={<TrayIcon />} title="No enquiries yet" className="m-4">
              They appear here when someone signs the card on the website.
            </EmptyState>
          ) : (
            <ul className="divide-y">
              {data.recent.map((e) => (
                <li key={e.id}>
                  <Link to={`/enquiries/${e.id}`} data-own-target className="hover:bg-muted/50 flex min-h-11 items-center gap-3 px-4 py-2 text-[13px]">
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium">
                        #{e.reference} · {e.name}
                      </span>
                      <time dateTime={e.createdAt} title={exact(e.createdAt)} className="text-muted-foreground text-xs">
                        {relative(e.createdAt)}
                      </time>
                    </span>
                    <EnquiryStatusBadge status={e.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
