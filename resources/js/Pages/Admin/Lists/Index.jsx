import { useEffect, useState } from 'react';
import AdminLayout from '../../../components/admin/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { toast } from 'sonner';
import { Pencil, Plus, Search, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SortableList } from '@/components/admin/SortableList';
import { LISTS } from './config';

// One list of the website, in the order the website shows it. Rows are
// dragged up and down by their handle; the new order shows at once and is
// saved as the whole order, so it can never half-apply.

export default function ListIndex({ list, rows }) {
    const cfg = LISTS[list.slug];
    const [order, setOrder] = useState(rows);
    const [search, setSearch] = useState('');
    const [saving, setSaving] = useState(false);
    useEffect(() => setOrder(rows), [rows]);

    const q = search.trim().toLowerCase();
    const shown = q ? order.filter((r) => `${cfg.name(r)} ${cfg.detail?.(r) ?? ''}`.toLowerCase().includes(q)) : order;

    function reorder(next) {
        const before = order;
        setOrder(next);
        setSaving(true);
        router.post(`/admin/${list.slug}/reorder`, { ids: next.map((r) => r.id) }, {
            preserveScroll: true,
            preserveState: true,
            onError: (errors) => {
                setOrder(before);
                toast.error(errors.ids || 'The new order wasn’t saved. Try again.');
                router.reload({ only: ['rows'] });
            },
            onFinish: () => setSaving(false),
        });
    }

    return (
        <AdminLayout breadcrumbs={[{ label: cfg.title }]}>
            <Head title={cfg.title} />
            <div className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input placeholder={`Search ${cfg.title.toLowerCase()}…`} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" aria-label={`Search ${cfg.title}`} />
                    </div>
                    {search && (
                        <Button variant="ghost" size="sm" onClick={() => setSearch('')} className="shrink-0 text-destructive hover:text-destructive">
                            <X className="mr-1 h-4 w-4" />
                            Reset
                        </Button>
                    )}
                    <p className="text-sm text-muted-foreground sm:ml-2" aria-live="polite">
                        {shown.length} {shown.length === 1 ? cfg.noun : `${cfg.noun}s`}
                        {saving && ' · saving the order…'}
                    </p>
                    <Button asChild className="w-full sm:ml-auto sm:w-auto">
                        <Link href={`/admin/${list.slug}/create`}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add {cfg.noun}
                        </Link>
                    </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                    {cfg.where} {q ? 'Clear the search to change the order.' : 'Drag a row by its handle to change the order.'}
                </p>

                {order.length === 0 ? (
                    <Card className="flex flex-col items-center gap-3 p-10 text-center">
                        <cfg.icon className="h-8 w-8 text-muted-foreground" />
                        <p className="font-medium">No {cfg.noun}s yet</p>
                        <p className="text-sm text-muted-foreground">The website leaves this part out until there is one.</p>
                        <Button asChild size="sm">
                            <Link href={`/admin/${list.slug}/create`}>Add the first {cfg.noun}</Link>
                        </Button>
                    </Card>
                ) : shown.length === 0 ? (
                    <Card className="flex flex-col items-center gap-3 p-10 text-center">
                        <p className="font-medium">No {cfg.noun} matches “{search}”</p>
                        <Button variant="outline" size="sm" onClick={() => setSearch('')}>Clear the search</Button>
                    </Card>
                ) : (
                    <SortableList
                        items={shown}
                        getId={(r) => r.id}
                        label={cfg.noun}
                        disabled={!!q || saving}
                        onChange={reorder}
                        renderItem={(r, i, handle) => (
                            <Card className="flex flex-row items-center gap-3 px-3 py-2">
                                {handle}
                                <span className="w-6 shrink-0 text-right text-sm tabular-nums text-muted-foreground">{order.indexOf(r) + 1}</span>
                                {cfg.thumb && <img src={cfg.thumb(r)} alt="" className={`shrink-0 rounded border bg-neutral-950 object-cover ${cfg.thumbShape ?? 'h-8 w-14'}`} />}
                                <Link href={`/admin/${list.slug}/${r.id}/edit`} className="flex min-w-0 flex-1 flex-col rounded-sm py-1 hover:underline">
                                    <span className="truncate text-sm font-medium">{cfg.name(r)}</span>
                                    {cfg.detail && <span className="truncate text-xs text-muted-foreground">{cfg.detail(r)}</span>}
                                </Link>
                                {!r.visible && <Badge variant="secondary">Hidden</Badge>}
                                <Button asChild variant="ghost" size="icon" aria-label={`Edit ${cfg.name(r)}`}>
                                    <Link href={`/admin/${list.slug}/${r.id}/edit`}>
                                        <Pencil className="h-4 w-4" />
                                    </Link>
                                </Button>
                            </Card>
                        )}
                    />
                )}
            </div>
        </AdminLayout>
    );
}
