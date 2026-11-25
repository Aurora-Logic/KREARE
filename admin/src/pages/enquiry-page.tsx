import { useState } from 'react';
import { CaretDownIcon, EnvelopeSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { useNavigate, useParams } from 'react-router';
import { ApiError } from '@/api/client';
import { api } from '@/api/endpoints';
import { keys, useAction, useEnquiry } from '@/api/queries';
import type { EnquiryStatus } from '@/api/types';
import { NOT_YOUR_ROLE, useCan } from '@/lib/session';
import { useRecordCrumb } from '@/lib/ui-store';
import { ConfirmDialog } from '@/ui/components/shared/confirm-dialog';
import { Facts, Panel, RecordHeader } from '@/ui/components/shared/layout';
import { NotFound } from '@/ui/components/shared/not-found';
import { BlockSkeleton, ErrorState } from '@/ui/components/shared/states';
import { Button } from '@/ui/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/ui/components/ui/dropdown-menu';
import { exact, relative } from '@/ui/lib/format';
import { ENQUIRY_STATUS, EnquiryStatusBadge, KindBadge } from './status';

// One enquiry: who, what they are making, how to reach them, and the
// signature they drew. Replying happens in the mail app; the status here is
// how the team keeps track.

export function EnquiryPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const canManage = useCan('enquiries.manage');
  const { data: e, isPending, isError, error, refetch } = useEnquiry(id);
  useRecordCrumb(e ? `#${e.reference}` : undefined);
  const [deleting, setDeleting] = useState(false);
  const setStatus = useAction((status: EnquiryStatus) => api.setEnquiryStatus(id, status), {
    invalidate: [keys.enquiry(id), keys.enquiries(), keys.home],
    success: (r) => `Marked as ${ENQUIRY_STATUS[r.status].toLowerCase()}`,
  });
  const remove = useAction(() => api.deleteEnquiry(id), { invalidate: [keys.enquiries(), keys.home, keys.notifications], success: 'Enquiry deleted', quiet: true });

  if (isError) return error instanceof ApiError && error.status === 404 ? <NotFound what="enquiry" home="Back to Home" /> : <ErrorState error={error} onRetry={() => void refetch()} title="The enquiry didn’t load" />;
  if (isPending) {
    return (
      <>
        <BlockSkeleton className="h-9 w-72" />
        <BlockSkeleton className="h-40 w-full" />
      </>
    );
  }

  const career = e.kind === 'career';
  const subject = encodeURIComponent(career ? `Re: your application for ${e.role ?? 'KREARE'}` : `Re: Project No. ${e.reference} with KREARE`);
  return (
    <>
      <RecordHeader
        title={e.name}
        badges={
          <>
            <EnquiryStatusBadge status={e.status} />
            {career ? <KindBadge role={e.role} /> : null}
          </>
        }
        meta={
          <p>
            <span className="font-mono">#{e.reference}</span> · {career ? 'Applied' : 'Signed'} <time dateTime={e.createdAt} title={exact(e.createdAt)}>{relative(e.createdAt)}</time> · {e.email}
          </p>
        }
        actions={
          <>
            <Button size="sm" render={<a href={`mailto:${e.email}?subject=${subject}`} />} nativeButton={false}>
              <EnvelopeSimpleIcon data-icon="inline-start" />
              Reply by email
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button size="sm" variant="outline" disabled={!canManage || setStatus.isPending} title={!canManage ? NOT_YOUR_ROLE : undefined} />}>
                {setStatus.isPending ? 'Saving…' : 'Change status'}
                <CaretDownIcon data-icon="inline-end" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup value={e.status} onValueChange={(v) => setStatus.mutate(v as EnquiryStatus)}>
                  {(Object.keys(ENQUIRY_STATUS) as EnquiryStatus[]).map((s) => (
                    <DropdownMenuRadioItem key={s} value={s}>
                      {ENQUIRY_STATUS[s]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="destructive" size="sm" disabled={!canManage} title={!canManage ? NOT_YOUR_ROLE : undefined} onClick={() => setDeleting(true)}>
              <TrashIcon data-icon="inline-start" />
              Delete
            </Button>
          </>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel id="enquiry-message" title={career ? 'About them' : 'What they’re making'} bodyClassName="p-4">
          <p className="text-[13px] whitespace-pre-line">{e.message}</p>
        </Panel>
        <div className="flex flex-col gap-5">
          <Panel id="enquiry-contact" title="How to reach them" bodyClassName="p-4">
            <Facts
              items={[
                { label: 'Email', value: <a className="text-primary inline-flex min-h-7 items-center underline underline-offset-4" href={`mailto:${e.email}`}>{e.email}</a>, wide: true },
                { label: 'Phone', value: e.phone ? <a className="text-primary inline-flex min-h-7 items-center underline underline-offset-4" href={`tel:${e.phone.replace(/[^\d+]/g, '')}`}>{e.phone}</a> : '—', wide: true },
                ...(career ? [{ label: 'Their work', value: e.portfolioUrl ? <a className="text-primary inline-flex min-h-7 items-center underline underline-offset-4 [overflow-wrap:anywhere]" href={e.portfolioUrl} target="_blank" rel="noopener noreferrer">{e.portfolioUrl}</a> : '—', wide: true }] : []),
                { label: 'Received', value: <time dateTime={e.createdAt}>{exact(e.createdAt)}</time>, wide: true },
              ]}
            />
          </Panel>
          {career ? null : (
            <Panel id="enquiry-signature" title="Signature" bodyClassName="p-4">
              {e.signatureUrl ? <img src={e.signatureUrl} alt={`Signature drawn by ${e.name}`} className="w-full rounded-md border" /> : <p className="text-muted-foreground text-[13px]">Sent without a signature.</p>}
            </Panel>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete the enquiry from ${e.name}?`}
        description="Their message and signature are removed for good. To keep it out of the way instead, mark it Closed."
        confirmLabel="Delete enquiry"
        pendingLabel="Deleting…"
        destructive
        typeToConfirm={e.reference}
        onConfirm={async () => {
          await remove.mutateAsync(undefined);
          void navigate('/enquiries', { replace: true });
        }}
      />
    </>
  );
}
