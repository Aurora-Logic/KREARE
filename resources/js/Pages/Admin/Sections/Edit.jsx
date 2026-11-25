import { useRef } from 'react';
import AdminLayout from '../../../components/admin/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { FormSection, ImageField, TextField } from '@/components/admin/fields';
import { SortableList } from '@/components/admin/SortableList';
import { UnsavedGuard } from '@/components/admin/UnsavedGuard';
import { formatDateTime } from '@/lib/dates';

// One section of the website. Its form is drawn from the schema the server
// sends, the same one it validates against and renders the page from, so a
// field added there appears here without touching this file.

const noun = (label) => {
    const l = label.toLowerCase();
    return l.endsWith('s') ? l.slice(0, -1) : l;
};

export default function SectionEdit({ section }) {
    const form = useForm(section.content);
    const set = (key, value) => form.setData(key, value);
    const e = form.errors;
    const words = section.fields.filter((f) => f.type === 'text' || f.type === 'textarea');
    const others = section.fields.filter((f) => f.type !== 'text' && f.type !== 'textarea');
    const isLaunchCopy = JSON.stringify(form.data) === JSON.stringify({ ...form.data, ...section.defaults });
    const errorCount = Object.keys(e).length;

    function submit(ev) {
        ev.preventDefault();
        form.put(`/admin/page/${section.key}`, { preserveScroll: true, onSuccess: () => form.setDefaults() });
    }

    return (
        <AdminLayout breadcrumbs={[{ label: 'Page', href: '/admin/page' }, { label: section.label }]}>
            <Head title={section.label} />
            <UnsavedGuard dirty={form.isDirty && !form.processing} />
            <div className="mb-4">
                <Button variant="ghost" size="sm" asChild className="-ml-2 gap-1.5">
                    <Link href="/admin/page"><ArrowLeft className="h-4 w-4" /> Back to Page</Link>
                </Button>
            </div>

            <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-semibold tracking-tight">{section.label}</h1>
                        {section.number && <Badge variant="outline" className="font-mono">No. {section.number}</Badge>}
                        {!section.visible && <Badge variant="secondary">Hidden</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {section.description} · {section.updatedAt ? `edited ${formatDateTime(section.updatedAt)}` : 'still the launch copy'}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {section.hideable && (
                        <label className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm">
                            <Switch checked={section.visible} onCheckedChange={(v) => router.patch(`/admin/page/${section.key}/visibility`, { visible: v }, { preserveScroll: true, preserveState: true })} aria-label="Show this section on the website" />
                            Shown on the website
                        </label>
                    )}
                    <Button variant="outline" size="sm" asChild>
                        <a href={section.href} target="_blank" rel="noopener"><ExternalLink className="mr-1.5 h-4 w-4" /> View</a>
                    </Button>
                    <Button variant="ghost" size="sm" disabled={isLaunchCopy} title={isLaunchCopy ? 'Already the launch copy' : undefined} onClick={() => form.setData({ ...form.data, ...section.defaults })}>
                        <RotateCcw className="mr-1.5 h-4 w-4" /> Use the launch copy
                    </Button>
                </div>
            </div>

            <form onSubmit={submit} noValidate>
                {words.length > 0 && (
                    <FormSection title="Words" description="Line breaks are kept as they are typed.">
                        {words.map((f) => (
                            <TextField key={f.name} label={f.label} value={form.data[f.name] ?? ''} onChange={(v) => set(f.name, v)} max={f.max} multiline={f.type === 'textarea'} help={f.help} required={f.required} inputMode={f.pattern === 'digits' ? 'numeric' : undefined} error={e[f.name]} />
                        ))}
                    </FormSection>
                )}
                {others.map((f) => (
                    <FormSection key={f.name} title={f.label} description={f.help ?? (f.type !== 'image' ? 'Drag by the handle to change the order.' : undefined)} columns="one">
                        {f.type === 'image' ? (
                            <ImageField label={f.label} value={form.data[f.name] || null} onChange={(v) => set(f.name, v)} error={e[f.name]} aspect="aspect-[4/5] max-w-64" fit="cover" />
                        ) : f.type === 'list' ? (
                            <LinesEditor spec={f} value={form.data[f.name] ?? []} onChange={(v) => set(f.name, v)} errors={e} />
                        ) : (
                            <ItemsEditor spec={f} value={form.data[f.name] ?? []} onChange={(v) => set(f.name, v)} errors={e} />
                        )}
                    </FormSection>
                ))}

                <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t bg-background px-4 py-3 sm:-mx-6 sm:px-6">
                    <p className={errorCount ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'} aria-live="polite">
                        {errorCount ? `${errorCount} ${errorCount === 1 ? 'field needs' : 'fields need'} another look.` : form.processing ? 'Saving…' : form.isDirty ? 'Unsaved changes' : 'Saved'}
                    </p>
                    <div className="flex gap-2">
                        {form.isDirty && !form.processing && <Button type="button" variant="outline" onClick={() => { form.reset(); form.clearErrors(); }}>Discard</Button>}
                        <Button type="submit" disabled={!form.isDirty || form.processing}>{form.processing ? 'Saving…' : 'Save changes'}</Button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}

// Each line or card keeps one key while it is typed in and dragged (a key
// made from its text remounted the input on every keystroke). Keys move only
// when rows are dragged, added or removed; they are never sent.
function useRows(value) {
    const ids = useRef([]);
    const next = useRef(0);
    while (ids.current.length < value.length) ids.current.push(next.current++);
    if (ids.current.length > value.length) ids.current.length = value.length;
    return {
        rows: value.map((v, i) => ({ k: ids.current[i], v })),
        moved: (rows) => { ids.current = rows.map((r) => r.k); return rows.map((r) => r.v); },
        removed: (i) => { ids.current.splice(i, 1); },
    };
}

function LinesEditor({ spec, value, onChange, errors }) {
    const { rows, moved, removed } = useRows(value);
    const full = value.length >= (spec.maxItems ?? Infinity);
    return (
        <div className="space-y-2">
            <SortableList
                items={rows}
                getId={(r) => r.k}
                label="line"
                onChange={(next) => onChange(moved(next))}
                renderItem={(r, i, handle) => (
                    <div>
                        <div className="flex items-center gap-1.5">
                            {handle}
                            <Input value={r.v} maxLength={spec.max} aria-label={`${spec.label}, line ${i + 1}`} aria-invalid={!!errors[`${spec.name}.${i}`]} onChange={(ev) => onChange(value.map((x, j) => (j === i ? ev.target.value : x)))} />
                            <Button type="button" variant="ghost" size="icon" aria-label={`Remove line ${i + 1}`} disabled={value.length <= 1} onClick={() => { removed(i); onChange(value.filter((_, j) => j !== i)); }}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                        {errors[`${spec.name}.${i}`] && <p className="mt-1 pl-8 text-sm text-destructive">{errors[`${spec.name}.${i}`]}</p>}
                    </div>
                )}
            />
            {errors[spec.name] && <p className="text-sm text-destructive">{errors[spec.name]}</p>}
            <Button type="button" variant="outline" size="sm" disabled={full} onClick={() => onChange([...value, ''])}>
                <Plus className="mr-1.5 h-4 w-4" /> Add a line
            </Button>
            {full && <p className="text-xs text-muted-foreground">That’s the most it takes: {spec.maxItems}.</p>}
        </div>
    );
}

function ItemsEditor({ spec, value, onChange, errors }) {
    const { rows, moved, removed } = useRows(value);
    const one = noun(spec.label);
    const blank = Object.fromEntries((spec.fields ?? []).map((f) => [f.name, '']));
    const full = value.length >= (spec.maxItems ?? Infinity);
    return (
        <div className="space-y-3">
            <SortableList
                items={rows}
                getId={(r) => r.k}
                label={one}
                onChange={(next) => onChange(moved(next))}
                renderItem={(r, i, handle) => (
                    <Card className="gap-3 p-4">
                        <div className="flex items-center gap-2">
                            {handle}
                            <Label className="flex-1 capitalize">{one} {i + 1}</Label>
                            <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${one} ${i + 1}`} disabled={value.length <= 1} onClick={() => { removed(i); onChange(value.filter((_, j) => j !== i)); }}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {(spec.fields ?? []).map((f) => (
                                <TextField key={f.name} label={f.label} value={r.v?.[f.name] ?? ''} onChange={(v) => onChange(value.map((x, j) => (j === i ? { ...x, [f.name]: v } : x)))} max={f.max} multiline={f.type === 'textarea'} required={f.required} error={errors[`${spec.name}.${i}.${f.name}`]} />
                            ))}
                        </div>
                    </Card>
                )}
            />
            {errors[spec.name] && <p className="text-sm text-destructive">{errors[spec.name]}</p>}
            <Button type="button" variant="outline" size="sm" disabled={full} onClick={() => onChange([...value, { ...blank }])}>
                <Plus className="mr-1.5 h-4 w-4" /> Add a {one}
            </Button>
        </div>
    );
}
