import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { format, subDays } from 'date-fns';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import {
    Search, Mail, Inbox, Star, Plus, Settings, User, CreditCard, LogOut,
    Bold, Italic, Underline, ChevronRight, Calendar as CalIcon, Moon, Sun, CloudUpload, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
    AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
    Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
    BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { Checkbox } from '@/components/ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ColorPicker } from '@/components/ui/color-picker';
import {
    Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList,
} from '@/components/ui/combobox';
import {
    Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut,
} from '@/components/ui/command';
import {
    ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { DataTable } from '@/components/ui/data-table';
import { DatePicker, DateTimePicker, TimePicker } from '@/components/ui/date-picker';
import {
    Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
    Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger,
} from '@/components/ui/drawer';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
    DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp';
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { Label } from '@/components/ui/label';
import {
    Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger,
} from '@/components/ui/menubar';
import {
    NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink,
    NavigationMenuList, NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import {
    Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from '@/components/ui/pagination';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
    SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
} from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

const sections = [
    { id: 'buttons', title: 'Buttons & Badges' },
    { id: 'forms', title: 'Form Controls' },
    { id: 'selection', title: 'Selection' },
    { id: 'content', title: 'Content & Layout' },
    { id: 'disclosure', title: 'Disclosure & Tabs' },
    { id: 'overlays', title: 'Overlays' },
    { id: 'menus', title: 'Menus & Command' },
    { id: 'feedback', title: 'Feedback & Status' },
    { id: 'data', title: 'Data Display' },
    { id: 'dates', title: 'Dates & Pickers' },
    { id: 'editor', title: 'Editor & Charts' },
];

function Section({ id, title, children }) {
    return (
        <section id={id} className="scroll-mt-20 space-y-4">
            <div className="flex items-center gap-3">
                <h2 className="text-base font-semibold tracking-tight">{title}</h2>
                <Separator className="flex-1" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
        </section>
    );
}

function Demo({ label, children, span, block, center, className }) {
    return (
        <div className={cn('flex flex-col overflow-hidden rounded-xl border bg-card', span)}>
            <div className="border-b px-4 py-2">
                <span className="text-xs font-medium text-muted-foreground">{label}</span>
            </div>
            <div
                className={cn(
                    'flex-1 p-4',
                    block
                        ? 'flex flex-col items-stretch gap-3'
                        : center
                            ? 'flex flex-wrap items-center justify-center gap-3'
                            : 'flex flex-wrap items-center gap-3',
                    className
                )}
            >
                {children}
            </div>
        </div>
    );
}

const frameworks = ['Next.js', 'SvelteKit', 'Nuxt', 'Remix', 'Astro'];

const chartData = [
    { month: 'Jan', desktop: 186, mobile: 80 },
    { month: 'Feb', desktop: 305, mobile: 200 },
    { month: 'Mar', desktop: 237, mobile: 120 },
    { month: 'Apr', desktop: 173, mobile: 190 },
    { month: 'May', desktop: 209, mobile: 130 },
    { month: 'Jun', desktop: 264, mobile: 140 },
];
const chartConfig = {
    desktop: { label: 'Desktop', color: 'var(--chart-1)' },
    mobile: { label: 'Mobile', color: 'var(--chart-3)' },
};

const tableData = [
    { id: 1, name: 'Jane Doe', email: 'jane@example.com', role: 'Admin', status: 'Active' },
    { id: 2, name: 'John Smith', email: 'john@example.com', role: 'Editor', status: 'Invited' },
    { id: 3, name: 'Alice Brown', email: 'alice@example.com', role: 'Viewer', status: 'Active' },
    { id: 4, name: 'Bob Wilson', email: 'bob@example.com', role: 'Editor', status: 'Suspended' },
    { id: 5, name: 'Carol White', email: 'carol@example.com', role: 'Admin', status: 'Active' },
    { id: 6, name: 'Dan Green', email: 'dan@example.com', role: 'Viewer', status: 'Invited' },
];
const tableColumns = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'email', header: 'Email' },
    { accessorKey: 'role', header: 'Role' },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
            <Badge variant={row.original.status === 'Active' ? 'default' : 'secondary'}>{row.original.status}</Badge>
        ),
    },
];

function FileUpload() {
    const [files, setFiles] = useState([]);
    const [dragging, setDragging] = useState(false);

    function addFiles(list) {
        const arr = Array.from(list || []);
        if (arr.length) setFiles((prev) => [...prev, ...arr]);
    }

    return (
        <div className="space-y-3">
            <label
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
                className={cn(
                    'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed p-6 text-center transition-colors',
                    dragging ? 'border-foreground bg-accent' : 'hover:bg-accent'
                )}
            >
                <CloudUpload className="size-6 text-muted-foreground" />
                <span className="text-sm font-medium">Click to upload or drag &amp; drop</span>
                <span className="text-xs text-muted-foreground">PNG, JPG, PDF up to 5MB</span>
                <input type="file" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} />
            </label>
            {files.length > 0 && (
                <ul className="space-y-1.5">
                    {files.map((f, i) => (
                        <li key={i} className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-sm">
                            <span className="truncate">{f.name}</span>
                            <button
                                type="button"
                                onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                                className="text-muted-foreground hover:text-foreground"
                            >
                                <X className="size-4" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default function Showcase() {
    const [dark, setDark] = useState(
        typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
    );
    const [slider, setSlider] = useState([50]);
    const [tab, setTab] = useState('account');
    const [date, setDate] = useState(new Date());
    const [dateTime, setDateTime] = useState(new Date());
    const [time, setTime] = useState('09:30');
    const [range, setRange] = useState({ from: subDays(new Date(), 7), to: new Date() });
    const [color, setColor] = useState('#6366f1');
    const [rte, setRte] = useState('<p>Edit me — <strong>bold</strong>, <em>italic</em>, lists, colors, and images…</p>');

    function toggleDark() {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
    }

    const rangeLabel = range?.from
        ? range.to
            ? `${format(range.from, 'LLL d')} – ${format(range.to, 'LLL d, y')}`
            : format(range.from, 'LLL d, y')
        : 'Pick a date range';

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Head title="Component Showcase" />
            <Toaster />

            {/* ───────────────────────── Navbar ───────────────────────── */}
            <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
                    <a href="#top" className="flex items-center gap-2 font-semibold">
                        <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-xs font-bold text-background">UI</span>
                        <span className="hidden sm:inline">Components</span>
                    </a>

                    <NavigationMenu className="hidden md:flex">
                        <NavigationMenuList>
                            <NavigationMenuItem>
                                <NavigationMenuTrigger>Sections</NavigationMenuTrigger>
                                <NavigationMenuContent>
                                    <div className="grid w-[320px] grid-cols-2 gap-1 p-2">
                                        {sections.map((s) => (
                                            <NavigationMenuLink key={s.id} href={`#${s.id}`} className="rounded-md px-2 py-1.5 text-sm hover:bg-accent">
                                                {s.title}
                                            </NavigationMenuLink>
                                        ))}
                                    </div>
                                </NavigationMenuContent>
                            </NavigationMenuItem>
                            <NavigationMenuItem>
                                <NavigationMenuLink href="#editor" className="px-3 py-2 text-sm font-medium">Editor</NavigationMenuLink>
                            </NavigationMenuItem>
                        </NavigationMenuList>
                    </NavigationMenu>

                    <div className="ml-auto flex items-center gap-2">
                        <InputGroup className="hidden w-52 lg:flex">
                            <InputGroupAddon><Search className="size-4" /></InputGroupAddon>
                            <InputGroupInput placeholder="Search components…" />
                        </InputGroup>
                        <Badge variant="secondary" className="hidden sm:inline-flex">58 components</Badge>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="outline" size="icon" onClick={toggleDark}>
                                    {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Toggle theme</TooltipContent>
                        </Tooltip>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="rounded-full">
                                    <Avatar className="size-8"><AvatarFallback>UI</AvatarFallback></Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem><User className="size-4" /> Profile</DropdownMenuItem>
                                <DropdownMenuItem><CreditCard className="size-4" /> Billing</DropdownMenuItem>
                                <DropdownMenuItem><Settings className="size-4" /> Settings</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive"><LogOut className="size-4" /> Log out</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            <main id="top" className="mx-auto max-w-6xl space-y-12 px-4 py-10">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight">shadcn/ui — Component Showcase</h1>
                    <p className="text-sm text-muted-foreground">Every installed component, in a monochromatic theme. Toggle dark mode from the navbar.</p>
                </div>

                {/* ───── Buttons & Badges ───── */}
                <Section id="buttons" title="Buttons & Badges">
                    <Demo label="Button variants" span="sm:col-span-2">
                        <Button>Default</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="destructive">Destructive</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="link">Link</Button>
                    </Demo>
                    <Demo label="Sizes & states">
                        <Button size="sm">Small</Button>
                        <Button size="lg">Large</Button>
                        <Button size="icon"><Plus className="size-4" /></Button>
                        <Button disabled><Spinner className="size-4" /> Loading</Button>
                    </Demo>
                    <Demo label="Button group">
                        <ButtonGroup>
                            <Button variant="outline">Left</Button>
                            <Button variant="outline">Center</Button>
                            <Button variant="outline">Right</Button>
                        </ButtonGroup>
                    </Demo>
                    <Demo label="Badges">
                        <Badge>Default</Badge>
                        <Badge variant="secondary">Secondary</Badge>
                        <Badge variant="destructive">Destructive</Badge>
                        <Badge variant="outline">Outline</Badge>
                    </Demo>
                    <Demo label="Toggle & toggle group">
                        <Toggle aria-label="Bold"><Bold className="size-4" /></Toggle>
                        <ToggleGroup type="multiple" variant="outline">
                            <ToggleGroupItem value="bold"><Bold className="size-4" /></ToggleGroupItem>
                            <ToggleGroupItem value="italic"><Italic className="size-4" /></ToggleGroupItem>
                            <ToggleGroupItem value="underline"><Underline className="size-4" /></ToggleGroupItem>
                        </ToggleGroup>
                    </Demo>
                    <Demo label="Keyboard (kbd)">
                        <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
                        <KbdGroup><Kbd>Ctrl</Kbd><Kbd>⇧</Kbd><Kbd>P</Kbd></KbdGroup>
                    </Demo>
                </Section>

                {/* ───── Form Controls ───── */}
                <Section id="forms" title="Form Controls">
                    <Demo label="Input">
                        <Input placeholder="Email address" />
                    </Demo>
                    <Demo label="Input group">
                        <InputGroup>
                            <InputGroupAddon><Search className="size-4" /></InputGroupAddon>
                            <InputGroupInput placeholder="Search…" />
                        </InputGroup>
                    </Demo>
                    <Demo label="Textarea">
                        <Textarea placeholder="Type your message…" />
                    </Demo>
                    <Demo label="Label + input" block>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="you@example.com" />
                    </Demo>
                    <Demo label="Input OTP" span="sm:col-span-2 lg:col-span-1">
                        <InputOTP maxLength={6}>
                            <InputOTPGroup>
                                <InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} />
                            </InputOTPGroup>
                            <InputOTPSeparator />
                            <InputOTPGroup>
                                <InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} />
                            </InputOTPGroup>
                        </InputOTP>
                    </Demo>
                    <Demo label="Field set" span="lg:col-span-1" block>
                        <FieldSet>
                            <FieldLegend>Profile</FieldLegend>
                            <FieldGroup>
                                <Field>
                                    <FieldLabel htmlFor="f-name">Display name</FieldLabel>
                                    <Input id="f-name" placeholder="Jane Doe" />
                                    <FieldDescription>Shown on your public profile.</FieldDescription>
                                </Field>
                            </FieldGroup>
                        </FieldSet>
                    </Demo>
                    <Demo label="File input">
                        <Input type="file" />
                    </Demo>
                    <Demo label="File upload (dropzone)" span="sm:col-span-2 lg:col-span-1" block>
                        <FileUpload />
                    </Demo>
                </Section>

                {/* ───── Selection ───── */}
                <Section id="selection" title="Selection">
                    <Demo label="Select" block>
                        <Select>
                            <SelectTrigger className="w-full"><SelectValue placeholder="Pick a fruit" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="apple">Apple</SelectItem>
                                <SelectItem value="banana">Banana</SelectItem>
                                <SelectItem value="cherry">Cherry</SelectItem>
                            </SelectContent>
                        </Select>
                    </Demo>
                    <Demo label="Combobox" block>
                        <Combobox items={frameworks}>
                            <ComboboxInput placeholder="Select framework…" className="w-full" />
                            <ComboboxContent>
                                <ComboboxEmpty>No framework found.</ComboboxEmpty>
                                <ComboboxList>
                                    {(item) => (<ComboboxItem key={item} value={item}>{item}</ComboboxItem>)}
                                </ComboboxList>
                            </ComboboxContent>
                        </Combobox>
                    </Demo>
                    <Demo label="Checkbox">
                        <div className="flex items-center gap-2"><Checkbox id="terms" defaultChecked /><Label htmlFor="terms">Accept terms</Label></div>
                    </Demo>
                    <Demo label="Radio group">
                        <RadioGroup defaultValue="a" className="gap-2">
                            <div className="flex items-center gap-2"><RadioGroupItem value="a" id="r-a" /><Label htmlFor="r-a">Option A</Label></div>
                            <div className="flex items-center gap-2"><RadioGroupItem value="b" id="r-b" /><Label htmlFor="r-b">Option B</Label></div>
                        </RadioGroup>
                    </Demo>
                    <Demo label="Switch">
                        <div className="flex items-center gap-2"><Switch id="airplane" defaultChecked /><Label htmlFor="airplane">Airplane mode</Label></div>
                    </Demo>
                    <Demo label="Slider" block>
                        <Slider value={slider} onValueChange={setSlider} max={100} step={1} />
                        <span className="text-xs text-muted-foreground">Value: {slider[0]}</span>
                    </Demo>
                    <Demo label="Color picker (custom)">
                        <ColorPicker value={color} onChange={setColor} />
                        <span className="size-8 rounded-md border" style={{ backgroundColor: color }} />
                    </Demo>
                </Section>

                {/* ───── Content & Layout ───── */}
                <Section id="content" title="Content & Layout">
                    <Demo label="Card" block>
                        <Card>
                            <CardHeader>
                                <CardTitle>Card title</CardTitle>
                                <CardDescription>Card description goes here.</CardDescription>
                            </CardHeader>
                            <CardContent className="text-sm text-muted-foreground">Cards group related content and actions.</CardContent>
                            <CardFooter><Button size="sm">Action</Button></CardFooter>
                        </Card>
                    </Demo>
                    <Demo label="Item" block>
                        <Item variant="outline">
                            <ItemMedia><Avatar><AvatarFallback>JD</AvatarFallback></Avatar></ItemMedia>
                            <ItemContent>
                                <ItemTitle>Jane Doe</ItemTitle>
                                <ItemDescription>jane@example.com</ItemDescription>
                            </ItemContent>
                            <ItemActions><Button size="sm" variant="outline">View</Button></ItemActions>
                        </Item>
                    </Demo>
                    <Demo label="Empty state" block>
                        <Empty className="rounded-lg border">
                            <EmptyHeader>
                                <EmptyMedia variant="icon"><Inbox /></EmptyMedia>
                                <EmptyTitle>No messages</EmptyTitle>
                                <EmptyDescription>You're all caught up.</EmptyDescription>
                            </EmptyHeader>
                            <EmptyContent><Button size="sm">Compose</Button></EmptyContent>
                        </Empty>
                    </Demo>
                    <Demo label="Avatar">
                        <Avatar><AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" /><AvatarFallback>CN</AvatarFallback></Avatar>
                        <Avatar><AvatarFallback>AB</AvatarFallback></Avatar>
                        <Avatar className="size-12"><AvatarFallback>XL</AvatarFallback></Avatar>
                    </Demo>
                    <Demo label="Aspect ratio" block>
                        <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-md bg-muted">
                            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">16 / 9</div>
                        </AspectRatio>
                    </Demo>
                    <Demo label="Scroll area">
                        <ScrollArea className="h-28 w-full rounded-md border p-3 text-sm">
                            {Array.from({ length: 12 }).map((_, i) => (<div key={i} className="py-1">List item {i + 1}</div>))}
                        </ScrollArea>
                    </Demo>
                    <Demo label="Resizable" span="sm:col-span-2" block>
                        <ResizablePanelGroup direction="horizontal" className="min-h-[120px] w-full rounded-lg border">
                            <ResizablePanel defaultSize={50}><div className="flex h-full items-center justify-center p-4 text-sm">One</div></ResizablePanel>
                            <ResizableHandle withHandle />
                            <ResizablePanel defaultSize={50}><div className="flex h-full items-center justify-center p-4 text-sm">Two</div></ResizablePanel>
                        </ResizablePanelGroup>
                    </Demo>
                    <Demo label="Carousel" center className="!px-12">
                        <Carousel className="w-full max-w-[200px]">
                            <CarouselContent>
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <CarouselItem key={i}>
                                        <Card><CardContent className="flex aspect-square items-center justify-center p-6 text-3xl font-semibold">{i + 1}</CardContent></Card>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="left-1" />
                            <CarouselNext className="right-1" />
                        </Carousel>
                    </Demo>
                    <Demo label="Separator" block>
                        <p className="text-sm">Above</p>
                        <Separator />
                        <div className="flex h-6 items-center gap-3 text-sm">
                            <span>Blog</span><Separator orientation="vertical" />
                            <span>Docs</span><Separator orientation="vertical" />
                            <span>Source</span>
                        </div>
                    </Demo>
                    <Demo label="Sidebar (contained, collapsible='none')" span="sm:col-span-2 lg:col-span-3" block className="!p-0">
                        <SidebarProvider
                            className="!min-h-0 h-[320px] overflow-hidden rounded-lg border"
                            style={{ '--sidebar-width': '14rem' }}
                        >
                            <Sidebar collapsible="none">
                                <SidebarHeader>
                                    <div className="flex items-center gap-2 px-2 py-1.5">
                                        <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-xs font-bold text-background">UI</span>
                                        <span className="text-sm font-semibold">Acme Inc.</span>
                                    </div>
                                </SidebarHeader>
                                <SidebarContent>
                                    <SidebarGroup>
                                        <SidebarGroupLabel>Application</SidebarGroupLabel>
                                        <SidebarGroupContent>
                                            <SidebarMenu>
                                                <SidebarMenuItem><SidebarMenuButton isActive><Inbox /> Inbox</SidebarMenuButton></SidebarMenuItem>
                                                <SidebarMenuItem><SidebarMenuButton><Star /> Starred</SidebarMenuButton></SidebarMenuItem>
                                                <SidebarMenuItem><SidebarMenuButton><User /> Account</SidebarMenuButton></SidebarMenuItem>
                                                <SidebarMenuItem><SidebarMenuButton><Settings /> Settings</SidebarMenuButton></SidebarMenuItem>
                                            </SidebarMenu>
                                        </SidebarGroupContent>
                                    </SidebarGroup>
                                </SidebarContent>
                                <SidebarFooter>
                                    <div className="flex items-center gap-2 px-2 py-1.5">
                                        <Avatar className="size-7"><AvatarFallback>JD</AvatarFallback></Avatar>
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-medium">Jane Doe</p>
                                            <p className="truncate text-[10px] text-muted-foreground">jane@example.com</p>
                                        </div>
                                    </div>
                                </SidebarFooter>
                            </Sidebar>
                            <SidebarInset className="bg-background p-4">
                                <p className="text-sm font-medium">Content area</p>
                                <p className="mt-1 text-sm text-muted-foreground">Page content sits beside the sidebar. The admin panel uses its own custom sidebar in AdminLayout.</p>
                            </SidebarInset>
                        </SidebarProvider>
                    </Demo>
                </Section>

                {/* ───── Disclosure & Tabs ───── */}
                <Section id="disclosure" title="Disclosure & Tabs">
                    <Demo label="Accordion" block>
                        <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="1"><AccordionTrigger>Is it accessible?</AccordionTrigger><AccordionContent>Yes. It follows WAI-ARIA.</AccordionContent></AccordionItem>
                            <AccordionItem value="2"><AccordionTrigger>Is it styled?</AccordionTrigger><AccordionContent>Yes, with your theme tokens.</AccordionContent></AccordionItem>
                        </Accordion>
                    </Demo>
                    <Demo label="Collapsible" block>
                        <Collapsible className="w-full space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Starred repos</span>
                                <CollapsibleTrigger asChild><Button variant="ghost" size="sm"><ChevronRight className="size-4" /></Button></CollapsibleTrigger>
                            </div>
                            <CollapsibleContent className="space-y-1 text-sm text-muted-foreground">
                                <div className="rounded border px-3 py-1">@radix-ui/primitives</div>
                                <div className="rounded border px-3 py-1">@tanstack/query</div>
                            </CollapsibleContent>
                        </Collapsible>
                    </Demo>
                    <Demo label="Tabs" block>
                        <Tabs value={tab} onValueChange={setTab} className="w-full">
                            <TabsList>
                                <TabsTrigger value="account">Account</TabsTrigger>
                                <TabsTrigger value="password">Password</TabsTrigger>
                            </TabsList>
                            <TabsContent value="account" className="text-sm text-muted-foreground">Manage your account here.</TabsContent>
                            <TabsContent value="password" className="text-sm text-muted-foreground">Change your password here.</TabsContent>
                        </Tabs>
                    </Demo>
                </Section>

                {/* ───── Overlays ───── */}
                <Section id="overlays" title="Overlays">
                    <Demo label="Dialog">
                        <Dialog>
                            <DialogTrigger asChild><Button variant="outline">Open dialog</Button></DialogTrigger>
                            <DialogContent>
                                <DialogHeader><DialogTitle>Edit profile</DialogTitle><DialogDescription>Make changes and save.</DialogDescription></DialogHeader>
                                <div className="space-y-2"><Label htmlFor="d-name">Name</Label><Input id="d-name" defaultValue="Jane Doe" /></div>
                                <DialogFooter><Button>Save changes</Button></DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </Demo>
                    <Demo label="Alert dialog">
                        <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="destructive">Delete</Button></AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction>Continue</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </Demo>
                    <Demo label="Sheet">
                        <Sheet>
                            <SheetTrigger asChild><Button variant="outline">Open sheet</Button></SheetTrigger>
                            <SheetContent>
                                <SheetHeader><SheetTitle>Settings</SheetTitle><SheetDescription>Slide-out panel.</SheetDescription></SheetHeader>
                            </SheetContent>
                        </Sheet>
                    </Demo>
                    <Demo label="Drawer">
                        <Drawer>
                            <DrawerTrigger asChild><Button variant="outline">Open drawer</Button></DrawerTrigger>
                            <DrawerContent>
                                <DrawerHeader><DrawerTitle>Drawer</DrawerTitle><DrawerDescription>Bottom-anchored panel.</DrawerDescription></DrawerHeader>
                                <DrawerFooter><Button>Submit</Button><DrawerClose asChild><Button variant="outline">Cancel</Button></DrawerClose></DrawerFooter>
                            </DrawerContent>
                        </Drawer>
                    </Demo>
                    <Demo label="Popover">
                        <Popover>
                            <PopoverTrigger asChild><Button variant="outline">Open popover</Button></PopoverTrigger>
                            <PopoverContent className="text-sm">Place any content here.</PopoverContent>
                        </Popover>
                    </Demo>
                    <Demo label="Hover card & tooltip">
                        <HoverCard>
                            <HoverCardTrigger asChild><Button variant="link">@shadcn</Button></HoverCardTrigger>
                            <HoverCardContent className="text-sm">The creator of shadcn/ui.</HoverCardContent>
                        </HoverCard>
                        <Tooltip>
                            <TooltipTrigger asChild><Button variant="outline">Hover me</Button></TooltipTrigger>
                            <TooltipContent>Helpful tooltip</TooltipContent>
                        </Tooltip>
                    </Demo>
                    <Demo label="Toast (sonner)">
                        <Button variant="outline" onClick={() => toast.success('Saved successfully!')}>Success</Button>
                        <Button variant="outline" onClick={() => toast.error('Something went wrong')}>Error</Button>
                    </Demo>
                </Section>

                {/* ───── Menus & Command ───── */}
                <Section id="menus" title="Menus & Command">
                    <Demo label="Dropdown menu">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="outline">Open menu</Button></DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem><User className="size-4" /> Profile</DropdownMenuItem>
                                <DropdownMenuItem><Settings className="size-4" /> Settings</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive"><LogOut className="size-4" /> Log out</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </Demo>
                    <Demo label="Context menu" block>
                        <ContextMenu>
                            <ContextMenuTrigger className="flex h-20 w-full items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
                                Right-click here
                            </ContextMenuTrigger>
                            <ContextMenuContent>
                                <ContextMenuItem>Back</ContextMenuItem>
                                <ContextMenuItem>Forward</ContextMenuItem>
                                <ContextMenuSeparator />
                                <ContextMenuItem>Reload</ContextMenuItem>
                            </ContextMenuContent>
                        </ContextMenu>
                    </Demo>
                    <Demo label="Menubar">
                        <Menubar>
                            <MenubarMenu>
                                <MenubarTrigger>File</MenubarTrigger>
                                <MenubarContent>
                                    <MenubarItem>New Tab <MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
                                    <MenubarItem>New Window</MenubarItem>
                                    <MenubarSeparator />
                                    <MenubarItem>Print</MenubarItem>
                                </MenubarContent>
                            </MenubarMenu>
                            <MenubarMenu>
                                <MenubarTrigger>Edit</MenubarTrigger>
                                <MenubarContent>
                                    <MenubarItem>Undo</MenubarItem>
                                    <MenubarItem>Redo</MenubarItem>
                                </MenubarContent>
                            </MenubarMenu>
                        </Menubar>
                    </Demo>
                    <Demo label="Command" span="sm:col-span-2 lg:col-span-1" block>
                        <Command className="rounded-lg border shadow-sm">
                            <CommandInput placeholder="Type a command…" />
                            <CommandList>
                                <CommandEmpty>No results found.</CommandEmpty>
                                <CommandGroup heading="Suggestions">
                                    <CommandItem><CalIcon className="size-4" /> Calendar</CommandItem>
                                    <CommandItem><Mail className="size-4" /> Mail <CommandShortcut>⌘M</CommandShortcut></CommandItem>
                                </CommandGroup>
                                <CommandSeparator />
                                <CommandGroup heading="Settings">
                                    <CommandItem><Settings className="size-4" /> Settings</CommandItem>
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </Demo>
                    <Demo label="Navigation menu" span="sm:col-span-2">
                        <NavigationMenu>
                            <NavigationMenuList>
                                <NavigationMenuItem>
                                    <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
                                    <NavigationMenuContent>
                                        <div className="grid w-[280px] gap-1 p-2">
                                            <NavigationMenuLink className="rounded-md p-2 text-sm hover:bg-accent">Introduction</NavigationMenuLink>
                                            <NavigationMenuLink className="rounded-md p-2 text-sm hover:bg-accent">Installation</NavigationMenuLink>
                                        </div>
                                    </NavigationMenuContent>
                                </NavigationMenuItem>
                            </NavigationMenuList>
                        </NavigationMenu>
                    </Demo>
                </Section>

                {/* ───── Feedback & Status ───── */}
                <Section id="feedback" title="Feedback & Status">
                    <Demo label="Alert" span="sm:col-span-2" block>
                        <Alert>
                            <Star className="size-4" />
                            <AlertTitle>Heads up!</AlertTitle>
                            <AlertDescription>You can add components to your app using the CLI.</AlertDescription>
                        </Alert>
                    </Demo>
                    <Demo label="Progress" block>
                        <Progress value={62} />
                        <Progress value={32} />
                    </Demo>
                    <Demo label="Spinner">
                        <Spinner className="size-4" />
                        <Spinner className="size-6" />
                        <Spinner className="size-8" />
                    </Demo>
                    <Demo label="Skeleton">
                        <div className="flex items-center gap-3">
                            <Skeleton className="size-10 rounded-full" />
                            <div className="space-y-2"><Skeleton className="h-3 w-32" /><Skeleton className="h-3 w-24" /></div>
                        </div>
                    </Demo>
                </Section>

                {/* ───── Data Display ───── */}
                <Section id="data" title="Data Display">
                    <Demo label="Table" span="sm:col-span-2 lg:col-span-3" block>
                        <Table>
                            <TableHeader>
                                <TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead></TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow><TableCell>Jane Doe</TableCell><TableCell>Admin</TableCell><TableCell><Badge>Active</Badge></TableCell></TableRow>
                                <TableRow><TableCell>John Smith</TableCell><TableCell>Editor</TableCell><TableCell><Badge variant="secondary">Invited</Badge></TableCell></TableRow>
                            </TableBody>
                        </Table>
                    </Demo>
                    <Demo label="Data table (sortable, searchable, paginated)" span="sm:col-span-2 lg:col-span-3" block>
                        <DataTable columns={tableColumns} data={tableData} searchKey="name" searchPlaceholder="Search names…" />
                    </Demo>
                    <Demo label="Breadcrumb" span="sm:col-span-2">
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem><BreadcrumbLink href="#">Home</BreadcrumbLink></BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem><BreadcrumbLink href="#">Components</BreadcrumbLink></BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem><BreadcrumbPage>Showcase</BreadcrumbPage></BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </Demo>
                    <Demo label="Pagination">
                        <Pagination>
                            <PaginationContent>
                                <PaginationItem><PaginationPrevious href="#" /></PaginationItem>
                                <PaginationItem><PaginationLink href="#">1</PaginationLink></PaginationItem>
                                <PaginationItem><PaginationLink href="#" isActive>2</PaginationLink></PaginationItem>
                                <PaginationItem><PaginationNext href="#" /></PaginationItem>
                            </PaginationContent>
                        </Pagination>
                    </Demo>
                </Section>

                {/* ───── Dates & Pickers ───── */}
                <Section id="dates" title="Dates & Pickers">
                    <Demo label="Date picker" block><DatePicker value={date} onChange={setDate} /></Demo>
                    <Demo label="Date & time picker" block><DateTimePicker value={dateTime} onChange={setDateTime} /></Demo>
                    <Demo label="Time picker" block><TimePicker value={time} onChange={setTime} /></Demo>
                    <Demo label="Date range picker" block>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className={cn('w-full justify-start font-normal', !range?.from && 'text-muted-foreground')}>
                                    <CalIcon className="size-4" /> {rangeLabel}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar mode="range" selected={range} onSelect={setRange} numberOfMonths={2} defaultMonth={range?.from} />
                            </PopoverContent>
                        </Popover>
                    </Demo>
                    <Demo label="Calendar (inline)" span="sm:col-span-2" center>
                        <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md border" />
                    </Demo>
                </Section>

                {/* ───── Editor & Charts ───── */}
                <Section id="editor" title="Editor & Charts">
                    <Demo label="Rich text editor (Tiptap)" span="sm:col-span-2 lg:col-span-3" block>
                        <RichTextEditor value={rte} onChange={setRte} placeholder="Start writing…" />
                    </Demo>
                    <Demo label="Area chart" span="sm:col-span-2 lg:col-span-1" block>
                        <ChartContainer config={chartConfig} className="h-[200px] w-full">
                            <AreaChart data={chartData} accessibilityLayer>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Area dataKey="desktop" type="monotone" stroke="var(--color-desktop)" fill="var(--color-desktop)" fillOpacity={0.2} strokeWidth={2} />
                            </AreaChart>
                        </ChartContainer>
                    </Demo>
                    <Demo label="Bar chart" span="sm:col-span-2 lg:col-span-2" block>
                        <ChartContainer config={chartConfig} className="h-[200px] w-full">
                            <BarChart data={chartData} accessibilityLayer>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <ChartLegend content={<ChartLegendContent />} />
                                <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
                                <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    </Demo>
                </Section>

                <footer className="border-t pt-6 text-center text-xs text-muted-foreground">
                    All shadcn/ui components live in <code className="rounded bg-muted px-1 py-0.5">resources/js/components/ui</code>.
                </footer>
            </main>
        </div>
    );
}
