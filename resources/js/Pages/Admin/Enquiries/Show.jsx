import { useState } from 'react';
import AdminLayout from '../../../components/admin/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Briefcase, Mail, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
import { formatDateTime } from '@/lib/dates';
import { StatusBadge } from './status';

export default function EnquiryShow({ enquiry: e, statuses }) {
    const [deleting, setDeleting] = useState(false);
    const career = e.kind === 'career';
    const subject = encodeURIComponent(career ? `Re: your application for ${e.role}` : `Re: Project No. ${e.reference} with KREARE`);

    return (
        <AdminLayout breadcrumbs={[{ label: 'Enquiries', href: '/admin/enquiries' }, { label: `#${e.reference}` }]}>
            <Head title={`#${e.reference} · ${e.name}`} />
            <div className="mb-4">
                <Button variant="ghost" size="sm" asChild className="-ml-2 gap-1.5">
                    <Link href="/admin/enquiries"><ArrowLeft className="h-4 w-4" /> Back to Enquiries</Link>
                </Button>
            </div>
            <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-semibold tracking-tight">{e.name}</h1>
                        <StatusBadge status={e.status} statuses={statuses} />
                        {career && <Badge variant="outline" className="gap-1"><Briefcase className="h-3 w-3" />{e.role}</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground"><span className="font-mono">#{e.reference}</span> · {career ? 'applied' : 'signed'} {formatDateTime(e.createdAt)} · {e.email}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm"><a href={`mailto:${e.email}?subject=${subject}`}><Mail className="mr-1.5 h-4 w-4" /> Reply by email</a></Button>
                    <Select value={e.status} onValueChange={(v) => router.patch(`/admin/enquiries/${e.id}`, { status: v }, { preserveScroll: true })}>
                        <SelectTrigger size="sm" className="w-40" aria-label="Status"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {Object.entries(statuses).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => setDeleting(true)}><Trash2 className="mr-1.5 h-4 w-4" /> Delete</Button>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Card>
                    <CardHeader><CardTitle className="text-sm">{career ? 'About them' : 'What they’re making'}</CardTitle></CardHeader>
                    <CardContent><p className="whitespace-pre-line text-sm">{e.message}</p></CardContent>
                </Card>
                <div className="space-y-4">
                    <Card>
                        <CardHeader><CardTitle className="text-sm">How to reach them</CardTitle></CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <Fact label="Email"><a className="underline underline-offset-4" href={`mailto:${e.email}`}>{e.email}</a></Fact>
                            <Fact label="Phone">{e.phone ? <a className="underline underline-offset-4" href={`tel:${e.phone.replace(/[^\d+]/g, '')}`}>{e.phone}</a> : '—'}</Fact>
                            {career && <Fact label="Their work">{e.portfolioUrl ? <a className="break-all underline underline-offset-4" href={e.portfolioUrl} target="_blank" rel="noopener noreferrer">{e.portfolioUrl}</a> : '—'}</Fact>}
                            <Fact label="Received">{formatDateTime(e.createdAt)}</Fact>
                        </CardContent>
                    </Card>
                    {!career && (
                        <Card>
                            <CardHeader><CardTitle className="text-sm">Signature</CardTitle></CardHeader>
                            <CardContent>{e.signatureUrl ? <img src={e.signatureUrl} alt={`Signature drawn by ${e.name}`} className="w-full rounded-md border" /> : <p className="text-sm text-muted-foreground">Sent without a signature.</p>}</CardContent>
                        </Card>
                    )}
                </div>
            </div>

            <AlertDialog open={deleting} onOpenChange={setDeleting}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete the enquiry from {e.name}?</AlertDialogTitle>
                        <AlertDialogDescription>Their message{career ? '' : ' and signature'} are removed for good. To keep it out of the way instead, mark it Closed.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Keep it</AlertDialogCancel>
                        <AlertDialogAction variant="destructive" onClick={() => router.delete(`/admin/enquiries/${e.id}`)}>Delete enquiry</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AdminLayout>
    );
}

function Fact({ label, children }) {
    return (
        <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <div>{children}</div>
        </div>
    );
}
