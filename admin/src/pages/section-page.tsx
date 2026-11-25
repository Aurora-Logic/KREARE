import { ArrowCounterClockwiseIcon, ArrowDownIcon, ArrowSquareOutIcon, ArrowUpIcon, EyeIcon, EyeSlashIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { useParams } from 'react-router';
import { ApiError, fieldError } from '@/api/client';
import { api } from '@/api/endpoints';
import { keys, useAction, useSection } from '@/api/queries';
import type { FieldSpec, FieldValue, Section, SectionContent } from '@/api/types';
import { NOT_YOUR_ROLE, useCan } from '@/lib/session';
import { useRecordCrumb } from '@/lib/ui-store';
import { ImageField } from '@/parts/image-field';
import { TextField } from '@/parts/text-field';
import { FormSection, RecordHeader, WIDE } from '@/ui/components/shared/layout';
import { NotFound } from '@/ui/components/shared/not-found';
import { SaveBar } from '@/ui/components/shared/save-bar';
import { BlockSkeleton, ErrorState } from '@/ui/components/shared/states';
import { Badge } from '@/ui/components/shared/tone-badge';
import { Button } from '@/ui/components/ui/button';
import { Input } from '@/ui/components/ui/input';
import { useDraft } from '@/ui/hooks/use-draft';
import { errorMessage } from '@/ui/lib/errors';
import { exact, relative } from '@/ui/lib/format';
import { VisibleBadge } from './status';

// One section of the home page. Its form is drawn from the schema the
// server sends, the same one the server validates against and the page
// renders from, so a field added there appears here without a change to
// the panel. Nothing reaches the website until Save.

export function SectionPage() {
  const { key = '' } = useParams();
  const { data, isPending, isError, error, refetch } = useSection(key);
  useRecordCrumb(data?.label);
  if (isError) return error instanceof ApiError && error.status === 404 ? <NotFound what="section" home="Back to Home" /> : <ErrorState error={error} onRetry={() => void refetch()} title="The section didn’t load" />;
  if (isPending) {
    return (
      <>
        <BlockSkeleton className="h-9 w-72" />
        <BlockSkeleton className="h-96 w-full" />
      </>
    );
  }
  // Keyed by section, so moving between sections never carries a draft across.
  return <SectionEditor key={data.key} section={data} />;
}

function SectionEditor({ section }: { section: Section }) {
  const canEdit = useCan('content.edit');
  const draft = useDraft<SectionContent>(section.content);
  const invalidate = [keys.section(section.key), keys.sections, keys.home];
  const save = useAction((patch: Partial<SectionContent>) => api.updateSection(section.key, patch), { invalidate, success: 'Saved. The website shows it now.', quiet: true, onSuccess: draft.reset });
  const toggle = useAction((visible: boolean) => api.updateSection(section.key, { visible }), { invalidate, success: (s) => (s.visible ? `${s.label} is back on the page` : `${s.label} is hidden from the page`) });
  const err = (path: string) => fieldError(save.error, path);
  const differsFromLaunch = JSON.stringify(draft.value) !== JSON.stringify({ ...draft.value, ...section.defaults });

  const words = section.fields.filter((f) => f.type === 'text' || f.type === 'textarea');
  const others = section.fields.filter((f) => f.type !== 'text' && f.type !== 'textarea');
  const fieldsWithErrors = save.error instanceof ApiError ? Object.keys(save.error.fields).length : 0;

  return (
    <>
      <RecordHeader
        title={section.label}
        badges={
          <>
            {section.hideable || !section.visible ? <VisibleBadge visible={section.visible} /> : null}
            {section.number ? (
              <Badge tone="muted" icon={false}>
                <span className="font-mono tabular-nums">No. {section.number}</span>
              </Badge>
            ) : null}
          </>
        }
        meta={
          <p>
            {section.description}{' '}
            {section.updatedAt ? (
              <>
                · Edited <time dateTime={section.updatedAt} title={exact(section.updatedAt)}>{relative(section.updatedAt)}</time>
              </>
            ) : (
              '· Still the launch copy'
            )}
          </p>
        }
        actions={
          <>
            <Button size="sm" variant="outline" render={<a href={`/${section.anchor ? `#${section.anchor}` : ''}`} target="_blank" rel="noopener" />} nativeButton={false}>
              <ArrowSquareOutIcon data-icon="inline-start" />
              View on the website
            </Button>
            {section.hideable ? (
              <Button size="sm" variant="outline" disabled={!canEdit || toggle.isPending} title={!canEdit ? NOT_YOUR_ROLE : undefined} onClick={() => toggle.mutate(!section.visible)}>
                {section.visible ? <EyeSlashIcon data-icon="inline-start" /> : <EyeIcon data-icon="inline-start" />}
                {toggle.isPending ? 'Saving…' : section.visible ? 'Hide from the page' : 'Show on the page'}
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" disabled={!canEdit || !differsFromLaunch} title={!differsFromLaunch ? 'Already the launch copy' : undefined} onClick={() => draft.set(section.defaults)}>
              <ArrowCounterClockwiseIcon data-icon="inline-start" />
              Use the launch copy
            </Button>
          </>
        }
      />
      <form
        className="flex flex-1 flex-col"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.dirty) save.mutate(draft.patch);
        }}
      >
        {words.length ? (
          <FormSection title="Words" description="Line breaks are kept as they are typed.">
            {words.map((f) => (
              <TextField
                key={f.name}
                label={f.label}
                value={asText(draft.value[f.name])}
                onChange={(v) => draft.set({ [f.name]: v })}
                max={f.max}
                multiline={f.type === 'textarea'}
                help={f.help}
                required={f.required}
                inputMode={f.pattern === 'digits' ? 'numeric' : undefined}
                error={err(f.name)}
              />
            ))}
          </FormSection>
        ) : null}
        {others.map((f) => (
          <FormSection key={f.name} title={f.label} description={f.help ?? undefined}>
            {f.type === 'image' ? (
              <ImageField label={f.label} value={asText(draft.value[f.name]) || null} onChange={(path) => draft.set({ [f.name]: path })} error={err(f.name)} aspect="aspect-[4/5]" fit="cover" />
            ) : f.type === 'list' ? (
              <ListEditor spec={f} value={asList(draft.value[f.name])} onChange={(v) => draft.set({ [f.name]: v })} errorAt={err} />
            ) : (
              <ItemsEditor spec={f} value={asItems(draft.value[f.name])} onChange={(v) => draft.set({ [f.name]: v })} errorAt={err} />
            )}
          </FormSection>
        ))}
        <SaveBar
          dirty={draft.dirty}
          pending={save.isPending}
          error={save.isError ? (fieldsWithErrors > 1 ? `${String(fieldsWithErrors)} fields need another look.` : errorMessage(save.error)) : null}
          onCancel={() => {
            draft.reset();
            save.reset();
          }}
        />
      </form>
    </>
  );
}

// ---- the value types, read defensively: the server's copy crosses a boundary

function asText(v: FieldValue | undefined): string {
  return typeof v === 'string' ? v : '';
}
function asList(v: FieldValue | undefined): string[] {
  return Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x : '')) : [];
}
function asItems(v: FieldValue | undefined): Record<string, string>[] {
  return Array.isArray(v) ? v.map((x) => (x && typeof x === 'object' ? (x as Record<string, string>) : {})) : [];
}

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** The word for one entry: "Cards" → "card", so buttons say "Add a card". */
function noun(label: string): string {
  const l = label.toLowerCase();
  return l.endsWith('s') ? l.slice(0, -1) : l;
}

function RowControls({ index, total, name, onMove, onRemove, removable }: { index: number; total: number; name: string; onMove: (to: number) => void; onRemove: () => void; removable: boolean }) {
  return (
    <span className="flex shrink-0 items-center">
      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => onMove(index - 1)}>
        <ArrowUpIcon />
      </Button>
      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Move ${name} down`} disabled={index === total - 1} onClick={() => onMove(index + 1)}>
        <ArrowDownIcon />
      </Button>
      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove ${name}`} title={removable ? undefined : 'At least one is needed'} disabled={!removable} onClick={onRemove}>
        <TrashIcon />
      </Button>
    </span>
  );
}

function ListEditor({ spec, value, onChange, errorAt }: { spec: FieldSpec; value: string[]; onChange: (v: string[]) => void; errorAt: (path: string) => string | undefined }) {
  const full = value.length >= (spec.maxItems ?? Infinity);
  return (
    <div className={`flex flex-col gap-2 ${WIDE}`}>
      <ol className="grid gap-x-5 gap-y-2 xl:grid-cols-2">
        {value.map((line, i) => {
          const error = errorAt(`${spec.name}.${String(i)}`);
          return (
            <li key={i} className="flex flex-col gap-1">
              <span className="flex items-center gap-1">
                <span className="text-muted-foreground w-5 shrink-0 text-right text-xs tabular-nums">{i + 1}</span>
                <Input value={line} maxLength={spec.max} aria-label={`${spec.label}, line ${String(i + 1)}`} aria-invalid={!!error} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
                <RowControls index={i} total={value.length} name={`line ${String(i + 1)}`} onMove={(to) => onChange(move(value, i, to))} onRemove={() => onChange(value.filter((_, j) => j !== i))} removable={value.length > 1} />
              </span>
              {error ? <p className="text-destructive pl-6 text-[13px]">{error}</p> : null}
            </li>
          );
        })}
      </ol>
      <ErrorLine message={errorAt(spec.name)} />
      <Button type="button" size="sm" variant="outline" className="self-start" disabled={full} title={full ? `Up to ${String(spec.maxItems)}` : undefined} onClick={() => onChange([...value, ''])}>
        <PlusIcon data-icon="inline-start" />
        Add a line
      </Button>
      {full ? <p className="text-muted-foreground text-xs">That’s the most it takes: {spec.maxItems}.</p> : null}
    </div>
  );
}

function ItemsEditor({ spec, value, onChange, errorAt }: { spec: FieldSpec; value: Record<string, string>[]; onChange: (v: Record<string, string>[]) => void; errorAt: (path: string) => string | undefined }) {
  const full = value.length >= (spec.maxItems ?? Infinity);
  const one = noun(spec.label);
  const blank = Object.fromEntries((spec.fields ?? []).map((f) => [f.name, '']));
  return (
    <div className={`flex flex-col gap-3 ${WIDE}`}>
      <div className="grid gap-3 xl:grid-cols-2">
      {value.map((item, i) => (
        <fieldset key={i} className="flex flex-col gap-3 rounded-md border p-3">
          <span className="flex items-center justify-between gap-2">
            <legend className="text-[13px] font-medium capitalize">
              {one} {i + 1}
            </legend>
            <RowControls index={i} total={value.length} name={`${one} ${String(i + 1)}`} onMove={(to) => onChange(move(value, i, to))} onRemove={() => onChange(value.filter((_, j) => j !== i))} removable={value.length > 1} />
          </span>
          {(spec.fields ?? []).map((f) => (
            <TextField
              key={f.name}
              label={f.label}
              value={typeof item[f.name] === 'string' ? item[f.name] : ''}
              onChange={(v) => onChange(value.map((x, j) => (j === i ? { ...x, [f.name]: v } : x)))}
              max={f.max}
              multiline={f.type === 'textarea'}
              required={f.required}
              error={errorAt(`${spec.name}.${String(i)}.${f.name}`)}
            />
          ))}
        </fieldset>
      ))}
      </div>
      <ErrorLine message={errorAt(spec.name)} />
      <Button type="button" size="sm" variant="outline" className="self-start" disabled={full} title={full ? `Up to ${String(spec.maxItems)}` : undefined} onClick={() => onChange([...value, { ...blank }])}>
        <PlusIcon data-icon="inline-start" />
        Add a {one}
      </Button>
    </div>
  );
}

function ErrorLine({ message }: { message?: string }) {
  return message ? <p className="text-destructive text-[13px]">{message}</p> : null;
}
