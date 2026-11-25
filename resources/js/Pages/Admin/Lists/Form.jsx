import { useState } from 'react';
import AdminLayout from '../../../components/admin/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { FormSection } from '@/components/admin/fields';
import { UnsavedGuard } from '@/components/admin/UnsavedGuard';
import { formatDateTime } from '@/lib/dates';
import { LISTS } from './config';

// Add or edit one row of a list, on its own page. Its place in the list is
// changed by dragging on the list itself.

export default function ListForm({ list, row }) {
    const cfg = LISTS[list.slug];
    const initial = { ...cfg.blank, visible: true, ...(row ? Object.fromEntries(Object.keys(cfg.blank).map((k) => [k, row[k] ?? cfg.blank[k]])) : {}), ...(row ? { visible: row.visible } : {}) };
    const form = useForm(initial);
    const [deleting, setDeleting] = useState(false);
    const set = (key, value) => form.setData(key, value);

    function submit(e) {
        e.preventDefault();
        // A list typed as "a, b, " keeps its trailing blank while typing; drop it when sending.
        form.transform((d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x.trim() : x)).filter((x) => x !== '') : v])));
        if (row) form.put(`/admin/${list.slug}/${row.id}`, { preserveScroll: true, onSuccess: () => form.setDefaults() });
        else form.post(`/admin/${list.slug}`);
    }

    const errorCount = Object.keys(form.errors).length;

    return (
        <AdminLayout breadcrumbs={[{ label: cfg.title, href: `/admin/${list.slug}` }, { label: row ? cfg.name(row) : `New ${cfg.noun}` }]}>
            <Head title={row ? cfg.name(row) : `New ${cfg.noun}`} />
            <UnsavedGuard dirty={form.isDirty && !form.processing} />
            <div className="mb-4">
                <Button variant="ghost" size="sm" asChild className="-ml-2 gap-1.5">
                    <Link href={`/admin/${list.slug}`}>
                        <ArrowLeft className="h-4 w-4" /> Back to {cfg.title}
                    </Link>
                </Button>
            </div>

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="truncate text-xl font-semibold tracking-tight">{row ? cfg.name(row) : `New ${cfg.noun}`}</h1>
                        {row && <Badge variant={row.visible ? 'outline' : 'secondary'}>{row.visible ? 'Shown' : 'Hidden'}</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {row ? <>No. {row.position} in the list{row.updatedAt && <> · edited {formatDateTime(row.updatedAt)}</>}</> : cfg.where}
                    </p>
                </div>
                {row && (
                    <div className="flex shrink-0 gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <a href={cfg.siteHref(row)} target="_blank" rel="noopener">
                                <ExternalLink className="mr-1.5 h-4 w-4" /> View on the website
                            </a>
                        </Button>
                        <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => setDeleting(true)}>
                            <Trash2 className="mr-1.5 h-4 w-4" /> Delete
                        </Button>
                    </div>
                )}
            </div>

            <form onSubmit={submit} noValidate>
                <FormSection title={cfg.noun.charAt(0).toUpperCase() + cfg.noun.slice(1)} description={row ? cfg.where : 'It goes to the end of the list; drag it into place on the list afterwards.'}>
                    {cfg.fields(form.data, set, form.errors)}
                </FormSection>
                <FormSection title="On the website" description="Hidden rows stay here, to bring back later.">
                    <div className="flex items-start gap-3 sm:col-span-full">
                        <Switch id="visible" checked={!!form.data.visible} onCheckedChange={(v) => set('visible', v)} />
                        <div className="space-y-1">
                            <Label htmlFor="visible" className="cursor-pointer">Show on the website</Label>
                            <p className="text-xs text-muted-foreground">Off keeps it here without showing it.</p>
                        </div>
                    </div>
                </FormSection>

                <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t bg-background px-4 py-3 sm:-mx-6 sm:px-6">
                    <p className={errorCount ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'} aria-live="polite">
                        {errorCount ? `${errorCount} ${errorCount === 1 ? 'field needs' : 'fields need'} another look.` : form.processing ? 'Saving…' : form.isDirty ? 'Unsaved changes' : row ? 'Saved' : 'Not added yet'}
                    </p>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" asChild>
                            <Link href={`/admin/${list.slug}`}>Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={form.processing || (row && !form.isDirty)}>
                            {form.processing ? 'Saving…' : row ? 'Save changes' : `Add ${cfg.noun}`}
                        </Button>
                    </div>
                </div>
            </form>

            {row && (
                <AlertDialog open={deleting} onOpenChange={setDeleting}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Delete “{cfg.name(row)}”?</AlertDialogTitle>
                            <AlertDialogDescription>It leaves the website and this list, and can’t be brought back. To take it off the website for now, switch off “Show on the website” instead.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Keep it</AlertDialogCancel>
                            <AlertDialogAction variant="destructive" onClick={() => { form.reset(); router.delete(`/admin/${list.slug}/${row.id}`); }}>
                                Delete {cfg.noun}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </AdminLayout>
    );
}
