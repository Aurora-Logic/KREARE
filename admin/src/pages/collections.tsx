import { useState, type ReactNode } from 'react';
import { BriefcaseIcon, ImagesIcon, ListNumbersIcon, PlusIcon, QuestionIcon, SparkleIcon, StorefrontIcon, TrashIcon } from '@phosphor-icons/react';
import { ApiError, fieldError, mediaUrl } from '@/api/client';
import { api } from '@/api/endpoints';
import { keys, useAction, useCollection } from '@/api/queries';
import type { Client, CollectionName, CollectionTypes, Discipline, Faq, Opening, OpeningType, Service, TalentPhoto } from '@/api/types';
import { useKey } from '@/app/keys';
import { NOT_YOUR_ROLE, useCan } from '@/lib/session';
import { ImageField } from '@/parts/image-field';
import { TextField } from '@/parts/text-field';
import { ConfirmDialog } from '@/ui/components/shared/confirm-dialog';
import { Toolbar } from '@/ui/components/shared/layout';
import { RecordTable, type RecordColumn } from '@/ui/components/shared/record-table';
import { ResponsiveDialog, ResponsiveDialogActions } from '@/ui/components/shared/responsive-dialog';
import { SearchField } from '@/ui/components/shared/search-field';
import { EmptyState, ErrorState, TableSkeleton } from '@/ui/components/shared/states';
import { Button } from '@/ui/components/ui/button';
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/ui/components/ui/field';
import { Input } from '@/ui/components/ui/input';
import { Switch } from '@/ui/components/ui/switch';
import { ToggleGroup, ToggleGroupItem } from '@/ui/components/ui/toggle-group';
import { errorMessage } from '@/ui/lib/errors';
import { plural } from '@/ui/lib/format';
import { useUrlState } from '@/ui/lib/url-state';
import { VisibleBadge } from './status';

// The lists the page draws row by row. One screen shape for all five: a
// toolbar, the table in the website's order, and a dialog to add or edit a
// row (its state in the address, so ?edit=3 can be linked). Order is a
// position number, and the server renumbers the rest, so two rows never
// share a place.

type Draft<T> = Partial<T>;
type Setter<T> = (next: Draft<T>) => void;
type Errors = (field: string) => string | undefined;

interface Config<K extends CollectionName> {
  type: K;
  noun: string;
  icon: ReactNode;
  where: string;
  title: (row: CollectionTypes[K]) => string;
  detail?: (row: CollectionTypes[K]) => string;
  thumb?: (row: CollectionTypes[K]) => string;
  thumbShape?: string;
  columns?: RecordColumn<CollectionTypes[K]>[];
  blank: Draft<CollectionTypes[K]>;
  fields: (value: Draft<CollectionTypes[K]>, set: Setter<CollectionTypes[K]>, errors: Errors) => ReactNode;
}

function CollectionScreen<K extends CollectionName>({ config }: { config: Config<K> }) {
  type Row = CollectionTypes[K];
  const url = useUrlState();
  const canEdit = useCan('content.edit');
  const q = url.get('q').trim().toLowerCase();
  const editing = url.get('edit');
  const adding = url.get('new') === '1';
  const { data, isPending, isError, error, refetch } = useCollection(config.type);
  const rows = (data?.data ?? []) as Row[];
  const shown = rows.filter((r) => !q || `${config.title(r)} ${config.detail?.(r) ?? ''}`.toLowerCase().includes(q));
  const current = editing ? rows.find((r) => String(r.id) === editing) : undefined;
  const close = () => url.set({ edit: null, new: null });
  useKey('n', () => {
    if (canEdit) url.set({ new: '1', edit: null });
  });

  const columns: RecordColumn<Row>[] = [
    { key: 'position', header: 'No.', numeric: true, sortValue: (r) => r.position, cell: (r) => <span className="text-muted-foreground tabular-nums">{r.position}</span> },
    {
      key: 'title',
      header: config.noun.charAt(0).toUpperCase() + config.noun.slice(1),
      alwaysShown: true,
      sortValue: (r) => config.title(r),
      cell: (r) => (
        <span className="flex min-w-0 items-center gap-3">
          {config.thumb ? <img src={config.thumb(r)} alt="" className={`bg-preview-ground shrink-0 rounded-sm border object-cover ${config.thumbShape ?? 'h-8 w-14'}`} /> : null}
          <span className="flex max-w-md min-w-0 flex-col">
            <span className="truncate">{config.title(r)}</span>
            {config.detail ? <span className="text-muted-foreground truncate text-xs">{config.detail(r)}</span> : null}
          </span>
        </span>
      ),
    },
    ...(config.columns ?? []),
    { key: 'shown', header: 'On the page', sortValue: (r) => r.visible, cell: (r) => <VisibleBadge visible={r.visible} /> },
  ];

  return (
    <>
      <Toolbar
        actions={
          <Button size="sm" disabled={!canEdit} title={!canEdit ? NOT_YOUR_ROLE : undefined} onClick={() => url.set({ new: '1', edit: null })} aria-keyshortcuts="n">
            <PlusIcon data-icon="inline-start" />
            Add {config.noun}
          </Button>
        }
      >
        <SearchField id={`${config.type}-search`} label={`Search ${config.noun}s`} placeholder="Search…" value={url.get('q')} onValueChange={(v) => url.set({ q: v || null })} className="w-full sm:w-72" />
        <p className="text-muted-foreground text-[13px] tabular-nums" aria-live="polite">
          {data ? plural(shown.length, config.noun) : null}
        </p>
      </Toolbar>
      <p className="text-muted-foreground -mt-2 text-xs">{config.where}</p>
      {isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} title={`The ${config.noun}s didn’t load`} />
      ) : isPending ? (
        <TableSkeleton columns={4} />
      ) : (
        <RecordTable
          tableId={config.type}
          columns={columns}
          rows={shown}
          rowKey={(r) => String(r.id)}
          onRowActivate={(r) => url.set({ edit: String(r.id), new: null })}
          pageSize={50}
          defaultSort={{ field: 'position', descending: false }}
          mobilePrimary={(r) => <span className="truncate">{config.title(r)}</span>}
          mobileSupporting={(r) => `No. ${String(r.position)}${config.detail ? ` · ${config.detail(r)}` : ''}`}
          mobileStatus={(r) => (r.visible ? null : <VisibleBadge visible={false} />)}
          emptyState={
            <EmptyState
              icon={config.icon}
              title={q ? `No ${config.noun} matches` : `No ${config.noun}s yet`}
              action={
                q ? (
                  <Button variant="outline" size="sm" onClick={() => url.set({ q: null })}>
                    Clear the search
                  </Button>
                ) : canEdit ? (
                  <Button size="sm" onClick={() => url.set({ new: '1' })}>
                    Add the first {config.noun}
                  </Button>
                ) : null
              }
            >
              {q ? `Nothing found for “${url.get('q')}”.` : 'The website leaves this part out until there is one.'}
            </EmptyState>
          }
        />
      )}
      <ResponsiveDialog
        open={adding || !!current}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        title={current ? `Edit ${config.noun}` : `Add ${config.noun}`}
        description={current ? config.title(current) : config.where}
        className="sm:max-w-lg"
      >
        <ItemForm config={config} row={current} count={rows.length} onDone={close} />
      </ResponsiveDialog>
    </>
  );
}

function ItemForm<K extends CollectionName>({ config, row, count, onDone }: { config: Config<K>; row?: CollectionTypes[K]; count: number; onDone: () => void }) {
  type Row = CollectionTypes[K];
  const canEdit = useCan('content.edit');
  const start: Draft<Row> = row ?? { ...config.blank, visible: true, position: count + 1 };
  const [value, setValue] = useState<Draft<Row>>(start);
  const [deleting, setDeleting] = useState(false);
  const set: Setter<Row> = (next) => setValue((v) => ({ ...v, ...next }));
  const invalidate = [keys.collection(config.type), keys.home];
  const save = useAction(
    (body: Draft<Row>) => (row ? api.updateItem(config.type, row.id, body) : api.createItem(config.type, body)),
    { invalidate, success: row ? 'Saved. The website shows it now.' : `${cap(config.noun)} added to the website`, quiet: true, onSuccess: onDone },
  );
  const remove = useAction(() => api.deleteItem(config.type, row?.id ?? 0), { invalidate, success: `${cap(config.noun)} deleted`, quiet: true });
  const err: Errors = (f) => fieldError(save.error, f);
  // An edit sends only what changed, so it never overwrites a field someone else saved meanwhile.
  const changes = row ? (Object.fromEntries(Object.entries(value).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify((row as unknown as Record<string, unknown>)[k]))) as Draft<Row>) : value;
  // The server's words go beside the buttons unless they are already shown under a field.
  const fields = ['position', 'visible', ...Object.keys(config.blank)];
  const shownAtField = save.error instanceof ApiError && Object.keys(save.error.fields).some((k) => fields.includes(k.split('.')[0]));

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (row && Object.keys(changes).length === 0) return onDone();
        // A list typed as "a, b, " keeps its trailing blank while typing; it is dropped when sent.
        const body = Object.fromEntries(Object.entries(changes).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x.trim() : x)).filter((x) => x !== '') : v])) as Draft<Row>;
        save.mutate(body);
      }}
    >
      {config.fields(value, set, err)}
      <div className="grid gap-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start">
        <Field data-invalid={!!err('position')}>
          <FieldLabel htmlFor="item-position">Position</FieldLabel>
          <Input id="item-position" inputMode="numeric" className="tabular-nums" value={value.position === undefined ? '' : String(value.position)} onChange={(e) => set({ position: Number(e.target.value.replace(/\D/g, '').slice(0, 3)) || undefined } as Draft<Row>)} />
          <FieldDescription>1 is first.</FieldDescription>
        </Field>
        <Field orientation="horizontal" className="sm:pt-6">
          <FieldContent>
            <FieldLabel htmlFor="item-visible">Show on the website</FieldLabel>
            <FieldDescription>Hidden rows stay here to bring back later.</FieldDescription>
          </FieldContent>
          <Switch id="item-visible" checked={value.visible ?? true} onCheckedChange={(checked) => set({ visible: checked } as Draft<Row>)} />
        </Field>
      </div>
      <div aria-live="assertive" className="empty:hidden">
        {save.isError && !shownAtField ? <p className="text-destructive text-[13px]">{errorMessage(save.error)}</p> : null}
      </div>
      <ResponsiveDialogActions>
        {row ? (
          <Button type="button" variant="destructive" className="mr-auto" disabled={!canEdit} title={!canEdit ? NOT_YOUR_ROLE : undefined} onClick={() => setDeleting(true)}>
            <TrashIcon data-icon="inline-start" />
            Delete
          </Button>
        ) : null}
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={!canEdit || save.isPending} title={!canEdit ? NOT_YOUR_ROLE : undefined}>
          {save.isPending ? 'Saving…' : row ? 'Save changes' : `Add ${config.noun}`}
        </Button>
      </ResponsiveDialogActions>
      {row ? (
        <ConfirmDialog
          open={deleting}
          onOpenChange={setDeleting}
          title={`Delete “${config.title(row)}”?`}
          description={`It leaves the website and this list, and can’t be brought back. To take it off the website for now, switch off “Show on the website” instead.`}
          confirmLabel={`Delete ${config.noun}`}
          pendingLabel="Deleting…"
          destructive
          onConfirm={async () => {
            await remove.mutateAsync(undefined);
            onDone();
          }}
        />
      ) : null}
    </form>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

// ---- the five lists -----------------------------------------------------

const services: Config<'services'> = {
  type: 'services',
  noun: 'service',
  icon: <SparkleIcon />,
  where: 'The big rows under “What we do”, in this order.',
  title: (r) => r.title,
  detail: (r) => r.description,
  columns: [{ key: 'tags', header: 'Tags', secondary: true, cell: (r: Service) => <span className="text-muted-foreground truncate">{(r.tags ?? []).join(' · ') || '—'}</span> }],
  blank: { title: '', description: '', aside: '', tags: [] },
  fields: (v, set, err) => (
    <>
      <TextField label="Name" value={str(v.title)} onChange={(title) => set({ title })} max={40} help="Shown huge, in capitals. One word works best." error={err('title')} />
      <TextField label="Description" value={str(v.description)} onChange={(description) => set({ description })} max={200} multiline error={err('description')} />
      <TextField label="Handwritten line" value={str(v.aside)} onChange={(aside) => set({ aside })} max={80} required={false} help="Appears on hover." error={err('aside')} />
      <TextField
        label="Tags"
        value={(v.tags ?? []).join(', ')}
        onChange={(t) => set({ tags: t.split(',').map((x) => x.trimStart()).filter((x, i, a) => x || i === a.length - 1) })}
        required={false}
        help="Separated by commas. Up to 8."
        error={err('tags') ?? (v.tags ?? []).map((_, i) => err(`tags.${String(i)}`)).find(Boolean)}
      />
    </>
  ),
};

const disciplines: Config<'disciplines'> = {
  type: 'disciplines',
  noun: 'discipline',
  icon: <ListNumbersIcon />,
  where: 'The numbered list, the ticker under the hero, and the disciplines count all follow this list.',
  title: (r) => r.title,
  detail: (r: Discipline) => r.aside ?? '',
  blank: { title: '', aside: '' },
  fields: (v, set, err) => (
    <>
      <TextField label="Name" value={str(v.title)} onChange={(title) => set({ title })} max={60} error={err('title')} />
      <TextField label="Handwritten joke" value={str(v.aside)} onChange={(aside) => set({ aside })} max={80} required={false} help="Revealed on hover." error={err('aside')} />
    </>
  ),
};

const clients: Config<'clients'> = {
  type: 'clients',
  noun: 'client',
  icon: <StorefrontIcon />,
  where: 'The logo grid under “Brands we’ve worked with”, five to a row.',
  title: (r) => r.name,
  detail: (r: Client) => r.url ?? 'No link',
  thumb: (r) => mediaUrl(r.logo) ?? '',
  blank: { name: '', logo: '', url: '' },
  fields: (v, set, err) => (
    <>
      <TextField label="Name" value={str(v.name)} onChange={(name) => set({ name })} max={80} help="Read aloud for the logo." error={err('name')} />
      <ImageField label="Logo" value={v.logo || null} onChange={(logo) => set({ logo })} help="Shown in a 16:9 tile, grey until hovered. About 660 × 332 px." error={err('logo')} fit="cover" />
      <TextField label="Link" value={str(v.url)} onChange={(url) => set({ url })} max={255} required={false} inputMode="url" help="Opens in a new tab. Leave empty for no link." error={err('url')} />
    </>
  ),
};

const talent: Config<'talent'> = {
  type: 'talent',
  noun: 'photo',
  icon: <ImagesIcon />,
  where: 'The two drifting rows in the red Talent section. The lightbox steps through the top row, then the bottom.',
  title: (r) => r.alt,
  detail: (r: TalentPhoto) => (r.row === 1 ? 'Top row' : 'Bottom row'),
  thumb: (r) => mediaUrl(r.image) ?? '',
  thumbShape: 'h-10 w-6',
  blank: { image: '', alt: 'Talent KREARE has worked with', row: 1 },
  fields: (v, set, err) => (
    <>
      <ImageField label="Photo" value={v.image || null} onChange={(image) => set({ image })} help="Portrait, about 3:5.6. 440 × 820 px is plenty." error={err('image')} aspect="aspect-[3/5.6] max-w-40" fit="cover" />
      <TextField label="Description" value={str(v.alt)} onChange={(alt) => set({ alt })} max={160} help="Read aloud by screen readers. Name the person if you can." error={err('alt')} />
      <Field>
        <FieldLabel>Row</FieldLabel>
        <ToggleGroup variant="outline" aria-label="Row" value={[String(v.row ?? 1)]} onValueChange={(next: string[]) => next[0] && set({ row: next[0] === '2' ? 2 : 1 })} className="self-start">
          <ToggleGroupItem value="1">Top row</ToggleGroupItem>
          <ToggleGroupItem value="2">Bottom row</ToggleGroupItem>
        </ToggleGroup>
      </Field>
    </>
  ),
};

const faqs: Config<'faqs'> = {
  type: 'faqs',
  noun: 'question',
  icon: <QuestionIcon />,
  where: 'The questions under “Honest answers”. One opens at a time.',
  title: (r) => r.question,
  detail: (r: Faq) => r.answer,
  blank: { question: '', answer: '', note: '' },
  fields: (v, set, err) => (
    <>
      <TextField label="Question" value={str(v.question)} onChange={(question) => set({ question })} max={160} error={err('question')} />
      <TextField label="Answer" value={str(v.answer)} onChange={(answer) => set({ answer })} max={800} multiline error={err('answer')} />
      <TextField label="Handwritten note" value={str(v.note)} onChange={(note) => set({ note })} max={120} required={false} help="Under the answer, in red." error={err('note')} />
    </>
  ),
};

const OPENING_TYPE: Record<OpeningType, string> = { full_time: 'Full-time', part_time: 'Part-time', internship: 'Internship', freelance: 'Freelance' };

const openings: Config<'openings'> = {
  type: 'openings',
  noun: 'role',
  icon: <BriefcaseIcon />,
  where: 'The open roles on /careers, in this order. Applications arrive in Enquiries. The page’s own words are under Page › Careers page.',
  title: (r) => r.title,
  detail: (r: Opening) => [r.team, OPENING_TYPE[r.type] ?? r.type, r.location].filter(Boolean).join(' · '),
  blank: { title: '', team: '', type: 'full_time', location: 'Mumbai · in the studio', summary: '', description: '' },
  fields: (v, set, err) => (
    <>
      <TextField label="Title" value={str(v.title)} onChange={(title) => set({ title })} max={80} error={err('title')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Team" value={str(v.team)} onChange={(team) => set({ team })} max={40} required={false} help="Production, Brand, Talent…" error={err('team')} />
        <TextField label="Where" value={str(v.location)} onChange={(location) => set({ location })} max={80} error={err('location')} />
      </div>
      <Field>
        <FieldLabel>Type</FieldLabel>
        <ToggleGroup variant="outline" aria-label="Type" value={[v.type ?? 'full_time']} onValueChange={(next: string[]) => next[0] && set({ type: next[0] as OpeningType })} className="self-start">
          {(Object.keys(OPENING_TYPE) as OpeningType[]).map((t) => (
            <ToggleGroupItem key={t} value={t}>
              {OPENING_TYPE[t]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>
      <TextField label="In one line" value={str(v.summary)} onChange={(summary) => set({ summary })} max={200} multiline help="Shown first when the role is opened, in bold." error={err('summary')} />
      <TextField label="The role" value={str(v.description)} onChange={(description) => set({ description })} max={4000} multiline help="What they will do and who you are looking for. Line breaks are kept." error={err('description')} />
    </>
  ),
};

export const ServicesPage = () => <CollectionScreen config={services} />;
export const CareersPage = () => <CollectionScreen config={openings} />;
export const DisciplinesPage = () => <CollectionScreen config={disciplines} />;
export const ClientsPage = () => <CollectionScreen config={clients} />;
export const TalentPage = () => <CollectionScreen config={talent} />;
export const FaqsPage = () => <CollectionScreen config={faqs} />;
