import { Briefcase, CircleHelp, Images, ListOrdered, Sparkles, Store } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ImageField, TextField, mediaUrl } from '@/components/admin/fields';

// What each list the website draws row by row holds, and how its form
// reads. The server's registry (App\Admin\Collections) has the same fields
// and the limits these counters show.

export const OPENING_TYPE = { full_time: 'Full-time', part_time: 'Part-time', internship: 'Internship', freelance: 'Freelance' };
const str = (v) => (typeof v === 'string' ? v : '');

export const LISTS = {
    services: {
        title: 'Services',
        noun: 'service',
        icon: Sparkles,
        where: 'The big rows under “What we do”, in this order.',
        siteHref: () => '/#services',
        name: (r) => r.title,
        detail: (r) => r.description,
        blank: { title: '', description: '', aside: '', tags: [] },
        fields: (d, set, e) => (
            <>
                <TextField label="Name" value={str(d.title)} onChange={(v) => set('title', v)} max={40} help="Shown huge, in capitals. One word works best." error={e.title} />
                <TextField label="Handwritten line" value={str(d.aside)} onChange={(v) => set('aside', v)} max={80} required={false} help="Appears on hover." error={e.aside} />
                <TextField label="Description" value={str(d.description)} onChange={(v) => set('description', v)} max={200} multiline error={e.description} />
                <TextField
                    label="Tags"
                    value={(d.tags ?? []).join(', ')}
                    onChange={(v) => set('tags', v.split(',').map((x) => x.trimStart()).filter((x, i, a) => x || i === a.length - 1))}
                    required={false}
                    help="Separated by commas. Up to 8."
                    error={e.tags ?? Object.entries(e).find(([k]) => k.startsWith('tags.'))?.[1]}
                />
            </>
        ),
    },
    disciplines: {
        title: 'Disciplines',
        noun: 'discipline',
        icon: ListOrdered,
        where: 'The numbered list, the ticker under the hero, and the disciplines count all follow this list.',
        siteHref: () => '/#services',
        name: (r) => r.title,
        detail: (r) => r.aside ?? '',
        blank: { title: '', aside: '' },
        fields: (d, set, e) => (
            <>
                <TextField label="Name" value={str(d.title)} onChange={(v) => set('title', v)} max={60} error={e.title} />
                <TextField label="Handwritten joke" value={str(d.aside)} onChange={(v) => set('aside', v)} max={80} required={false} help="Revealed on hover." error={e.aside} />
            </>
        ),
    },
    clients: {
        title: 'Clients',
        noun: 'client',
        icon: Store,
        where: 'The logo grid under “Brands we’ve worked with”, five to a row.',
        siteHref: () => '/#clients',
        name: (r) => r.name,
        detail: (r) => r.url || 'No link',
        thumb: (r) => mediaUrl(r.logo),
        blank: { name: '', logo: '', url: '' },
        fields: (d, set, e) => (
            <>
                <TextField label="Name" value={str(d.name)} onChange={(v) => set('name', v)} max={80} help="Read aloud for the logo." error={e.name} />
                <TextField label="Link" value={str(d.url)} onChange={(v) => set('url', v)} max={255} required={false} inputMode="url" help="Opens in a new tab. Leave empty for no link." error={e.url} />
                <ImageField label="Logo" value={d.logo || null} onChange={(v) => set('logo', v)} help="Shown in a 16:9 tile, grey until hovered. About 660 × 332 px." error={e.logo} fit="cover" />
            </>
        ),
    },
    talent: {
        title: 'Talent photos',
        noun: 'photo',
        icon: Images,
        where: 'The two drifting rows in the red Talent section. The lightbox steps through the top row, then the bottom.',
        siteHref: () => '/#talent',
        name: (r) => r.alt,
        detail: (r) => (r.row === 1 ? 'Top row' : 'Bottom row'),
        thumb: (r) => mediaUrl(r.image),
        thumbShape: 'h-10 w-6',
        blank: { image: '', alt: 'Talent KREARE has worked with', row: 1 },
        fields: (d, set, e) => (
            <>
                <ImageField label="Photo" value={d.image || null} onChange={(v) => set('image', v)} help="Portrait, about 3:5.6. 440 × 820 px is plenty." error={e.image} aspect="aspect-[3/5.6] max-w-48" fit="cover" />
                <div className="space-y-5">
                    <TextField label="Description" value={str(d.alt)} onChange={(v) => set('alt', v)} max={160} help="Read aloud by screen readers. Name the person if you can." error={e.alt} />
                    <div className="space-y-2">
                        <Label>Row</Label>
                        <ToggleGroup type="single" variant="outline" value={String(d.row ?? 1)} onValueChange={(v) => v && set('row', Number(v))} className="justify-start">
                            <ToggleGroupItem value="1">Top row</ToggleGroupItem>
                            <ToggleGroupItem value="2">Bottom row</ToggleGroupItem>
                        </ToggleGroup>
                        {e.row && <p className="text-sm text-destructive">{e.row}</p>}
                    </div>
                </div>
            </>
        ),
    },
    faqs: {
        title: 'FAQ',
        noun: 'question',
        icon: CircleHelp,
        where: 'The questions under “Honest answers”. One opens at a time.',
        siteHref: () => '/#faq',
        name: (r) => r.question,
        detail: (r) => r.answer,
        blank: { question: '', answer: '', note: '' },
        fields: (d, set, e) => (
            <>
                <TextField label="Question" value={str(d.question)} onChange={(v) => set('question', v)} max={160} error={e.question} />
                <TextField label="Handwritten note" value={str(d.note)} onChange={(v) => set('note', v)} max={120} required={false} help="Under the answer, in red." error={e.note} />
                <TextField label="Answer" value={str(d.answer)} onChange={(v) => set('answer', v)} max={800} multiline error={e.answer} />
            </>
        ),
    },
    careers: {
        title: 'Careers',
        noun: 'role',
        icon: Briefcase,
        where: 'The open roles on /careers, in this order. Applications arrive in Enquiries. The page’s own words are under Page › Careers page.',
        siteHref: (r) => (r ? `/careers#role-${r.id}` : '/careers'),
        name: (r) => r.title,
        detail: (r) => [r.team, OPENING_TYPE[r.type] ?? r.type, r.location].filter(Boolean).join(' · '),
        blank: { title: '', team: '', type: 'full_time', location: 'Mumbai · in the studio', summary: '', description: '' },
        fields: (d, set, e) => (
            <>
                <TextField label="Title" value={str(d.title)} onChange={(v) => set('title', v)} max={80} error={e.title} />
                <TextField label="Team" value={str(d.team)} onChange={(v) => set('team', v)} max={40} required={false} help="Production, Brand, Talent…" error={e.team} />
                <TextField label="Where" value={str(d.location)} onChange={(v) => set('location', v)} max={80} error={e.location} />
                <div className="space-y-2">
                    <Label>Type</Label>
                    <ToggleGroup type="single" variant="outline" value={d.type ?? 'full_time'} onValueChange={(v) => v && set('type', v)} className="flex-wrap justify-start">
                        {Object.entries(OPENING_TYPE).map(([value, label]) => (
                            <ToggleGroupItem key={value} value={value}>{label}</ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                    {e.type && <p className="text-sm text-destructive">{e.type}</p>}
                </div>
                <TextField label="In one line" value={str(d.summary)} onChange={(v) => set('summary', v)} max={200} multiline help="Shown first when the role is opened, in bold." error={e.summary} />
                <TextField label="The role" value={str(d.description)} onChange={(v) => set('description', v)} max={4000} multiline help="What they will do and who you are looking for. Line breaks are kept." error={e.description} />
            </>
        ),
    },
};
