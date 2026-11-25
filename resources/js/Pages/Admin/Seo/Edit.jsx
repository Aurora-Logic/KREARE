import AdminLayout from '../../../components/admin/AdminLayout';
import { Head, useForm } from '@inertiajs/react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { FormSection, ImageField, TextField, mediaUrl } from '@/components/admin/fields';
import { UnsavedGuard } from '@/components/admin/UnsavedGuard';
import { SaveBar } from '../Settings/Edit';

// How the site looks in a search result and when a link is shared, with a
// live preview of each.

const clip = (text, at) => ([...(text ?? '')].length > at ? `${[...text].slice(0, at - 1).join('').trimEnd()}…` : text);

export default function SeoEdit({ seo, host }) {
    const form = useForm(seo);
    const d = form.data;
    const e = form.errors;
    const submit = (ev) => { ev.preventDefault(); form.put('/admin/seo', { preserveScroll: true, onSuccess: () => form.setDefaults() }); };

    return (
        <AdminLayout breadcrumbs={[{ label: 'Search & sharing' }]}>
            <Head title="Search & sharing" />
            <UnsavedGuard dirty={form.isDirty && !form.processing} />
            <form onSubmit={submit} noValidate>
                <FormSection title="Search results" description="The blue link and the two lines under it. Search engines cut titles at about 60 characters and descriptions at about 160.">
                    <TextField label="Page title" value={d.title} onChange={(v) => form.setData('title', v)} max={70} recommended={60} help="Also the browser tab’s name." error={e.title} />
                    <TextField label="Description" value={d.description} onChange={(v) => form.setData('description', v)} max={200} recommended={160} multiline error={e.description} />
                    <div role="img" aria-label="Search result preview" className="max-w-xl space-y-0.5 rounded-lg border p-4 sm:col-span-full">
                        <p className="truncate text-xs text-muted-foreground">{host}</p>
                        <p className="truncate text-lg text-blue-700">{clip(d.title, 60)}</p>
                        <p className="line-clamp-2 text-sm text-muted-foreground">{clip(d.description, 160)}</p>
                    </div>
                </FormSection>
                <FormSection title="Sharing" description="The card shown when the link is sent on WhatsApp, LinkedIn, X or iMessage.">
                    <TextField label="Share title" value={d.shareTitle} onChange={(v) => form.setData('shareTitle', v)} max={90} error={e.shareTitle} />
                    <TextField label="Share description" value={d.shareDescription} onChange={(v) => form.setData('shareDescription', v)} max={200} multiline error={e.shareDescription} />
                    <ImageField label="Share image" value={d.shareImage} onChange={(v) => form.setData('shareImage', v)} help="1200 × 630 px. Keep words away from the edges." error={e.shareImage} aspect="aspect-[1200/630]" fit="cover" />
                    <div role="img" aria-label="Share card preview" className="max-w-sm self-end overflow-hidden rounded-lg border">
                        {mediaUrl(d.shareImage) && <img src={mediaUrl(d.shareImage)} alt="" className="aspect-[1200/630] w-full object-cover" />}
                        <div className="space-y-0.5 p-3">
                            <p className="text-xs uppercase text-muted-foreground">{host}</p>
                            <p className="truncate text-sm font-medium">{d.shareTitle}</p>
                            <p className="line-clamp-2 text-xs text-muted-foreground">{d.shareDescription}</p>
                        </div>
                    </div>
                </FormSection>
                <FormSection title="Icon" description="The small picture in the browser tab and on a phone’s home screen.">
                    <ImageField label="Site icon" value={d.favicon} onChange={(v) => form.setData('favicon', v)} help="Square PNG, at least 180 × 180 px." error={e.favicon} aspect="aspect-square max-w-28" />
                </FormSection>
                <FormSection title="Search engines" description={<>Switch off while the site is a draft. Made for you as well: the <a className="underline underline-offset-4" href="/sitemap.xml" target="_blank" rel="noopener">sitemap</a>, the <a className="underline underline-offset-4" href="/robots.txt" target="_blank" rel="noopener">robots file</a>, and the studio’s and each open role’s details for search engines.</>}>
                    <div className="flex items-start gap-3 sm:col-span-full">
                        <Switch id="index" checked={!!d.allowIndexing} onCheckedChange={(v) => form.setData('allowIndexing', v)} />
                        <div className="space-y-1">
                            <Label htmlFor="index" className="cursor-pointer">Show the site in search results</Label>
                            <p className="text-xs text-muted-foreground">Off adds “noindex” to every page and asks robots to stay away.</p>
                        </div>
                    </div>
                </FormSection>
                <SaveBar form={form} />
            </form>
        </AdminLayout>
    );
}
