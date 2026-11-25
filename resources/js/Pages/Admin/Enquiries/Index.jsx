import { useMemo, useState } from 'react';
import AdminLayout from '../../../components/admin/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Briefcase, Search, X } from 'lucide-react';
import { useDebouncedCallback } from '@/hooks/useDebounce';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDateTime } from '@/lib/dates';
import { StatusBadge } from './status';

// Everyone who signed the card on the website, and everyone who applied
// for a role, newest first. Search and filters live in the address.

export default function EnquiriesIndex({ enquiries, filters, statuses }) {
    const [search, setSearch] = useState(filters.search ?? '');
    const visit = (next) => router.get('/admin/enquiries', Object.fromEntries(Object.entries({ ...filters, ...next }).filter(([, v]) => v)), { preserveState: true, replace: true });
    const debounced = useDebouncedCallback((value) => visit({ search: value || undefined }), 300);
    const any = filters.search || filters.status || filters.kind;

    const columns = useMemo(() => [
        { id: 'ref', header: 'No.', cell: ({ row }) => <span className="font-mono text-xs">#{row.original.reference}</span> },
        {
            id: 'from',
            header: 'From',
            cell: ({ row }) => (
                <Link href={`/admin/enquiries/${row.original.id}`} className="flex flex-col hover:underline">
                    <span className="font-medium">{row.original.name}</span>
                    <span className="text-xs text-muted-foreground">{row.original.email}</span>
                </Link>
            ),
        },
        {
            id: 'for',
            header: 'For',
            cell: ({ row }) => (row.original.kind === 'career'
                ? <Badge variant="outline" className="gap-1"><Briefcase className="h-3 w-3" />{row.original.role}</Badge>
                : <span className="text-muted-foreground">A project</span>),
        },
        { id: 'message', header: 'Message', cell: ({ row }) => <span className="line-clamp-1 max-w-md text-muted-foreground">{row.original.message}</span> },
        { id: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} statuses={statuses} /> },
        { id: 'received', header: 'Received', cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(row.original.createdAt)}</span> },
    ], [statuses]);

    const toolbar = (
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Name, email, words or role…" value={search} onChange={(e) => { setSearch(e.target.value); debounced(e.target.value); }} className="pl-9" aria-label="Search enquiries" />
            </div>
            <Select value={filters.kind ?? 'all'} onValueChange={(v) => visit({ kind: v === 'all' ? undefined : v })}>
                <SelectTrigger className="w-full sm:w-44" aria-label="Kind"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Everything</SelectItem>
                    <SelectItem value="project">Project enquiries</SelectItem>
                    <SelectItem value="career">Job applications</SelectItem>
                </SelectContent>
            </Select>
            <Select value={filters.status ?? 'all'} onValueChange={(v) => visit({ status: v === 'all' ? undefined : v })}>
                <SelectTrigger className="w-full sm:w-40" aria-label="Status"><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Any status</SelectItem>
                    {Object.entries(statuses).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
            </Select>
            {any && (
                <Button variant="ghost" size="sm" className="shrink-0 text-destructive hover:text-destructive" onClick={() => { setSearch(''); router.get('/admin/enquiries', {}, { preserveState: true, replace: true }); }}>
                    <X className="mr-1 h-4 w-4" /> Reset
                </Button>
            )}
        </div>
    );

    return (
        <AdminLayout breadcrumbs={[{ label: 'Enquiries' }]}>
            <Head title="Enquiries" />
            <DataTable
                columns={columns}
                data={enquiries.data}
                toolbar={toolbar}
                serverPagination={{
                    current_page: enquiries.current_page,
                    last_page: enquiries.last_page,
                    from: enquiries.from,
                    to: enquiries.to,
                    total: enquiries.total,
                    prev_page_url: enquiries.prev_page_url,
                    next_page_url: enquiries.next_page_url,
                    links: enquiries.links,
                }}
                emptyMessage={any ? 'Nothing matches. Try fewer filters.' : 'No enquiries yet. They arrive here when someone signs the card or applies for a role.'}
            />
        </AdminLayout>
    );
}
