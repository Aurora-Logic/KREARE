import { useState, useMemo } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Inbox, Briefcase, CalendarIcon, EyeOff, Globe, UploadCloud } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatShortDate, formatDate, formatDateTime, toISODate } from '@/lib/dates';
import { format, subDays, startOfDay, startOfYear } from 'date-fns';

const trendConfig = {
    projects: { label: 'Enquiries', color: 'var(--chart-1)' },
    applications: { label: 'Applications', color: 'var(--chart-3)' },
};

function TrendChart({ data, config }) {
    return (
        <ChartContainer config={config} className="h-[180px] sm:h-[220px] w-full">
            <AreaChart data={data || []} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={formatShortDate} minTickGap={24} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} allowDecimals={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent labelFormatter={formatDate} />} />
                <defs>
                    {Object.keys(config).map((key) => (
                        <linearGradient key={key} id={`fill-${key}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={`var(--color-${key})`} stopOpacity={0.6} />
                            <stop offset="95%" stopColor={`var(--color-${key})`} stopOpacity={0.05} />
                        </linearGradient>
                    ))}
                </defs>
                {Object.keys(config).map((key) => (
                    <Area key={key} dataKey={key} type="monotone" fill={`url(#fill-${key})`} stroke={`var(--color-${key})`} strokeWidth={2} stackId="a" />
                ))}
            </AreaChart>
        </ChartContainer>
    );
}

const presets = [
    {
        label: 'Today',
        range: () => {
            const today = startOfDay(new Date());
            return { from: today, to: today };
        },
    },
    {
        label: 'Yesterday',
        range: () => {
            const yesterday = startOfDay(subDays(new Date(), 1));
            return { from: yesterday, to: yesterday };
        },
    },
    {
        label: 'Last 7 days',
        range: () => ({
            from: startOfDay(subDays(new Date(), 6)),
            to: startOfDay(new Date()),
        }),
    },
    {
        label: 'Last 30 days',
        range: () => ({
            from: startOfDay(subDays(new Date(), 29)),
            to: startOfDay(new Date()),
        }),
    },
    {
        label: 'Last 90 days',
        range: () => ({
            from: startOfDay(subDays(new Date(), 89)),
            to: startOfDay(new Date()),
        }),
    },
    {
        label: 'This Year',
        range: () => ({
            from: startOfYear(new Date()),
            to: startOfDay(new Date()),
        }),
    },
];

export default function Dashboard({ stats, trend, recentEnquiries, recentActivity, publish, filters }) {

    const initialRange = useMemo(() => {
        if (filters?.from && filters?.to) {
            return {
                from: new Date(filters.from + 'T00:00:00'),
                to: new Date(filters.to + 'T00:00:00'),
            };
        }
        return {
            from: startOfDay(subDays(new Date(), 29)),
            to: startOfDay(new Date()),
        };
    }, [filters?.from, filters?.to]);

    const [dateRange, setDateRange] = useState(initialRange);
    const [popoverOpen, setPopoverOpen] = useState(false);

    function applyDateRange(range) {
        if (!range?.from) return;
        setDateRange(range);
        setPopoverOpen(false);

        const from = toISODate(range.from);
        const to = range.to ? toISODate(range.to) : from;

        router.get('/admin', { from, to }, { preserveState: true, replace: true });
    }

    function handlePreset(preset) {
        applyDateRange(preset.range());
    }

    function handleCalendarSelect(range) {
        if (!range) return;
        setDateRange(range);
        if (range.from && range.to) {
            applyDateRange(range);
        }
    }

    const dateRangeLabel = useMemo(() => {
        if (!dateRange?.from) return 'Pick a date range';
        if (!dateRange.to || dateRange.from.getTime() === dateRange.to.getTime()) {
            return format(dateRange.from, 'MMMM d, yyyy');
        }
        const sameYear = dateRange.from.getFullYear() === dateRange.to.getFullYear();
        if (sameYear) {
            return `${format(dateRange.from, 'MMM d')} – ${format(dateRange.to, 'MMM d, yyyy')}`;
        }
        return `${format(dateRange.from, 'MMM d, yyyy')} – ${format(dateRange.to, 'MMM d, yyyy')}`;
    }, [dateRange]);

    const statCards = [
        { title: 'New enquiries', value: stats.new_enquiries, sub: 'Not answered yet', icon: Inbox, href: '/admin/enquiries?status=new&kind=project' },
        { title: 'New applications', value: stats.new_applications, sub: 'For open roles', icon: Briefcase, href: '/admin/enquiries?status=new&kind=career' },
        { title: 'In this range', value: stats.in_range, sub: 'Enquiries and applications', icon: CalendarIcon, href: '/admin/enquiries' },
        { title: 'Hidden sections', value: stats.hidden_sections.length, sub: stats.hidden_sections.join(', ') || 'Every section is shown', icon: EyeOff, href: '/admin/page' },
    ];
    const [publishing, setPublishing] = useState(false);

    return (
        <AdminLayout title="Dashboard">
            <Head title="Dashboard" />
            <div className="space-y-6">
                {/* Toolbar */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Dashboard</h1>
                    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                    'justify-start text-left font-normal w-full sm:w-auto sm:min-w-[240px]',
                                    !dateRange?.from && 'text-muted-foreground'
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateRangeLabel}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                            <div className="flex flex-col sm:flex-row">
                                <div className="flex flex-col gap-1 border-b p-3 sm:border-b-0 sm:border-r">
                                    <p className="mb-1 text-xs font-medium text-muted-foreground px-1">Presets</p>
                                    {presets.map((preset) => (
                                        <Button
                                            key={preset.label}
                                            variant="ghost"
                                            size="sm"
                                            className="justify-start text-xs h-8"
                                            onClick={() => handlePreset(preset)}
                                        >
                                            {preset.label}
                                        </Button>
                                    ))}
                                </div>
                                <div className="p-3">
                                    <Calendar
                                        mode="range"
                                        selected={dateRange}
                                        onSelect={handleCalendarSelect}
                                        numberOfMonths={typeof window !== 'undefined' && window.innerWidth < 640 ? 1 : 2}
                                        defaultMonth={dateRange?.from}
                                        disabled={{ after: new Date() }}
                                    />
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                    {statCards.map((stat) => (
                        <Card key={stat.title} className="transition-colors hover:bg-muted/40">
                            <Link href={stat.href} className="block">
                            <CardContent className="p-3">
                                <div className="flex items-start justify-between gap-1">
                                    <div className="space-y-0.5 min-w-0">
                                        <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground truncate">{stat.title}</p>
                                        <span className="text-xl font-bold tabular-nums tracking-tight block">{stat.value}</span>
                                        <p className="text-[10px] text-muted-foreground">{stat.sub}</p>
                                    </div>
                                    <div className="flex size-7 items-center justify-center rounded-md bg-muted shrink-0">
                                        <stat.icon className="size-3.5 text-muted-foreground" />
                                    </div>
                                </div>
                            </CardContent>
                            </Link>
                        </Card>
                    ))}
                </div>

                {/* The static website on Vercel */}
                <Card>
                    <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="flex size-9 items-center justify-center rounded-md bg-muted shrink-0"><Globe className="size-4 text-muted-foreground" /></div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                                Website on Vercel
                                {publish.pending ? <Badge variant="secondary">Changes not published yet</Badge> : publish.publishedAt ? <Badge variant="outline">Up to date</Badge> : null}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {!publish.configured
                                    ? 'Not set up on this server yet: add VERCEL_TOKEN and SITE_URL to .env.'
                                    : publish.publishedAt
                                      ? <>Last published {formatDateTime(publish.publishedAt)} to <a className="underline underline-offset-4" href={publish.url} target="_blank" rel="noopener">{publish.url}</a>. Changes publish themselves a couple of minutes after the last save.</>
                                      : 'Not published yet.'}
                            </p>
                        </div>
                        <Button
                            size="sm"
                            disabled={!publish.configured || publishing}
                            onClick={() => router.post('/admin/publish', {}, { preserveScroll: true, onStart: () => setPublishing(true), onFinish: () => setPublishing(false) })}
                        >
                            <UploadCloud className="mr-1.5 h-4 w-4" />
                            {publishing ? 'Publishing…' : 'Publish now'}
                        </Button>
                    </CardContent>
                </Card>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                    <Card>
                        <CardHeader className="p-4 pb-0">
                            <CardTitle className="text-sm font-medium">Enquiries and applications by day</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-3">
                            <TrendChart data={trend} config={trendConfig} />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between p-4 pb-0">
                            <CardTitle className="text-sm font-medium">Latest enquiries</CardTitle>
                            <Link href="/admin/enquiries" className="text-xs text-muted-foreground hover:text-foreground">All enquiries →</Link>
                        </CardHeader>
                        <CardContent className="p-2 pt-2">
                            {recentEnquiries.length === 0 ? (
                                <p className="py-6 text-center text-xs text-muted-foreground">Nothing yet. They arrive when someone signs the card or applies.</p>
                            ) : (
                                <ul className="divide-y">
                                    {recentEnquiries.map((e) => (
                                        <li key={e.id}>
                                            <Link href={`/admin/enquiries/${e.id}`} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted/50">
                                                <span className="flex min-w-0 flex-1 flex-col">
                                                    <span className="truncate text-sm font-medium">#{e.reference} · {e.name}</span>
                                                    <span className="truncate text-xs text-muted-foreground">{e.kind === 'career' ? `Applying: ${e.role}` : e.message}</span>
                                                </span>
                                                {e.status === 'new' && <Badge>New</Badge>}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Activity */}
                <Card>
                    <CardHeader className="p-4 pb-0">
                        <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-3 overflow-auto">
                        {(!recentActivity || recentActivity.length === 0) ? (
                            <p className="text-center text-xs text-muted-foreground py-6">No activity yet</p>
                        ) : (
                            <>
                                <div className="space-y-2 sm:hidden">
                                    {recentActivity.map((log) => (
                                        <div key={log.id} className="rounded-md border p-3 space-y-1">
                                            <p className="text-xs font-medium">{log.user}</p>
                                            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                                                <span>{log.action} {log.model}</span>
                                                <span>{formatDate(log.created_at)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <Table className="hidden sm:table">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="text-xs">User</TableHead>
                                            <TableHead className="text-xs">Action</TableHead>
                                            <TableHead className="text-xs">Model</TableHead>
                                            <TableHead className="text-xs">Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recentActivity.map((log) => (
                                            <TableRow key={log.id}>
                                                <TableCell className="text-xs font-medium">{log.user}</TableCell>
                                                <TableCell className="text-xs capitalize">{log.action}</TableCell>
                                                <TableCell className="text-xs text-muted-foreground">{log.model}</TableCell>
                                                <TableCell className="text-xs text-muted-foreground">{formatDateTime(log.created_at)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
