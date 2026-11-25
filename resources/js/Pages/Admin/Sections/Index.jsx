import AdminLayout from '../../../components/admin/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatDateTime } from '@/lib/dates';

// The website, section by section, in the order it is read.

export default function SectionsIndex({ sections }) {
    return (
        <AdminLayout breadcrumbs={[{ label: 'Page' }]}>
            <Head title="Page" />
            <div className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">Every section of the home page and the careers page. Open one to change its words, lists and pictures, or to hide it.</p>
                    <Button variant="outline" size="sm" asChild>
                        <a href="/" target="_blank" rel="noopener"><ExternalLink className="mr-1.5 h-4 w-4" /> Open the website</a>
                    </Button>
                </div>
                <Card className="divide-y p-0">
                    {sections.map((s) => (
                        <Link key={s.key} href={`/admin/page/${s.key}`} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/50">
                            <span className="w-12 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{s.number ?? '—'}</span>
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate text-sm font-medium">{s.label}</span>
                                <span className="truncate text-xs text-muted-foreground">{s.description}</span>
                            </span>
                            {!s.visible && <Badge variant="secondary">Hidden</Badge>}
                            <span className="hidden w-40 shrink-0 text-right text-xs text-muted-foreground md:block">{s.updatedAt ? formatDateTime(s.updatedAt) : 'Launch copy'}</span>
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                    ))}
                </Card>
            </div>
        </AdminLayout>
    );
}
