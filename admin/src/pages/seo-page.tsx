import { fieldError, mediaUrl } from '@/api/client';
import { api } from '@/api/endpoints';
import { keys, useAction, useSeo } from '@/api/queries';
import type { Seo } from '@/api/types';
import { useCan } from '@/lib/session';
import { ImageField } from '@/parts/image-field';
import { TextField } from '@/parts/text-field';
import { FormSection } from '@/ui/components/shared/layout';
import { SaveBar } from '@/ui/components/shared/save-bar';
import { BlockSkeleton, ErrorState } from '@/ui/components/shared/states';
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/ui/components/ui/field';
import { Switch } from '@/ui/components/ui/switch';
import { useDraft } from '@/ui/hooks/use-draft';
import { errorMessage } from '@/ui/lib/errors';

// How the site appears in a search result and when a link is shared, with a
// preview of each as it is typed. Saving changes the page's head at once;
// search engines pick it up on their next visit.

export function SeoPage() {
  const canEdit = useCan('content.edit');
  const { data, isPending, isError, error, refetch } = useSeo();
  const draft = useDraft<Seo>(data);
  const save = useAction(api.updateSeo, { invalidate: [keys.seo], success: 'Saved. The website’s head is updated.', quiet: true, onSuccess: draft.reset });
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} title="Search and sharing didn’t load" />;
  if (isPending) return <BlockSkeleton className="h-96 w-full" />;
  const s = draft.value;
  const err = (f: string) => fieldError(save.error, f);
  const host = window.location.host;
  return (
    <form
      className="flex flex-1 flex-col"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.dirty && canEdit) save.mutate(draft.patch);
      }}
    >
      <FormSection title="Search results" description="The blue link and the two lines under it. Search engines cut titles at about 60 characters and descriptions at about 160.">
        <TextField label="Page title" value={s.title} onChange={(title) => draft.set({ title })} max={70} recommended={60} help="Also the browser tab’s name." error={err('title')} />
        <TextField label="Description" value={s.description} onChange={(description) => draft.set({ description })} max={200} recommended={160} multiline error={err('description')} />
        <div aria-label="Search result preview" role="img" className="flex max-w-xl flex-col gap-0.5 rounded-md border p-4">
          <span className="text-muted-foreground truncate text-xs">{host}</span>
          <span className="text-info truncate text-base">{clip(s.title, 60)}</span>
          <span className="text-muted-foreground line-clamp-2 text-[13px]">{clip(s.description, 160)}</span>
        </div>
      </FormSection>
      <FormSection title="Sharing" description="The card shown when the link is sent on WhatsApp, LinkedIn, X or iMessage.">
        <TextField label="Share title" value={s.shareTitle} onChange={(shareTitle) => draft.set({ shareTitle })} max={90} error={err('shareTitle')} />
        <TextField label="Share description" value={s.shareDescription} onChange={(shareDescription) => draft.set({ shareDescription })} max={200} multiline error={err('shareDescription')} />
        <ImageField label="Share image" value={s.shareImage} onChange={(shareImage) => draft.set({ shareImage })} help="1200 × 630 px. Keep words away from the edges; some apps crop them." error={err('shareImage')} aspect="aspect-[1200/630]" fit="cover" />
        <div aria-label="Share card preview" role="img" className="flex max-w-sm flex-col overflow-hidden rounded-md border">
          {mediaUrl(s.shareImage) ? <img src={mediaUrl(s.shareImage) ?? ''} alt="" className="aspect-[1200/630] w-full object-cover" /> : null}
          <span className="flex flex-col gap-0.5 p-3">
            <span className="text-muted-foreground text-xs uppercase">{host}</span>
            <span className="truncate text-[13px] font-medium">{s.shareTitle}</span>
            <span className="text-muted-foreground line-clamp-2 text-xs">{s.shareDescription}</span>
          </span>
        </div>
      </FormSection>
      <FormSection title="Icon" description="The small picture in the browser tab and on a phone’s home screen.">
        <ImageField label="Site icon" value={s.favicon} onChange={(favicon) => draft.set({ favicon })} help="Square PNG, at least 180 × 180 px." error={err('favicon')} aspect="aspect-square max-w-28" />
      </FormSection>
      <FormSection title="Search engines" description="Switch off while the site is a draft. Turning it back on lets search engines return on their next visit.">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="seo-index">Show the site in search results</FieldLabel>
            <FieldDescription>Off adds “noindex” to the page and asks robots to stay away.</FieldDescription>
          </FieldContent>
          <Switch id="seo-index" checked={s.allowIndexing} onCheckedChange={(allowIndexing) => draft.set({ allowIndexing })} />
        </Field>
        <p className="text-muted-foreground text-xs">
          Made for you from what is on the page: the{' '}
          <a className="text-primary underline-offset-4 hover:underline" href="/sitemap.xml" target="_blank" rel="noopener">
            sitemap
          </a>
          , the{' '}
          <a className="text-primary underline-offset-4 hover:underline" href="/robots.txt" target="_blank" rel="noopener">
            robots file
          </a>
          , and the studio’s details for search engines (name, address, phone, Instagram, founder).
        </p>
      </FormSection>
      <SaveBar dirty={draft.dirty} pending={save.isPending} error={save.isError ? errorMessage(save.error) : null} onCancel={() => { draft.reset(); save.reset(); }} />
    </form>
  );
}

function clip(text: string, at: number): string {
  return [...text].length > at ? `${[...text].slice(0, at - 1).join('').trimEnd()}…` : text;
}
