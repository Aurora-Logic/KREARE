import { useState } from 'react';
import { ArrowSquareOutIcon, BriefcaseIcon, BrowserIcon, ImagesIcon, ListNumbersIcon, MoonIcon, PlusIcon, QuestionIcon, SparkleIcon, StorefrontIcon, SunIcon, TrayIcon } from '@phosphor-icons/react';
import { useNavigate } from 'react-router';
import { useSearch } from '@/api/queries';
import { hasPermission, useSession } from '@/lib/session';
import { useUi } from '@/lib/ui-store';
import { useTheme } from '@/ui/components/theme-provider';
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from '@/ui/components/ui/command';
import { ALL_ITEMS } from './nav';

// ⌘K: find a record, jump to any screen, or start a common action. Opens
// with no animation: it is used many times a day, and motion there reads as
// lag between the key and the result.

const KIND_ICON = { section: BrowserIcon, enquiry: TrayIcon, services: SparkleIcon, disciplines: ListNumbersIcon, clients: StorefrontIcon, talent: ImagesIcon, faqs: QuestionIcon, openings: BriefcaseIcon };

export default function PaletteBody() {
  const setOpen = useUi((s) => s.setPalette);
  const navigate = useNavigate();
  const session = useSession((s) => s.session);
  const { setTheme, theme } = useTheme();
  const [q, setQ] = useState('');
  const hits = useSearch(q);
  const go = (path: string) => {
    setOpen(false);
    void navigate(path);
  };
  const can = (p: string) => hasPermission(session, p);
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  return (
    <CommandDialog open onOpenChange={setOpen} instant title="Search and jump" description="Find a record, open a screen, or start an action." className="sm:max-w-xl">
      <Command shouldFilter={true}>
        <CommandInput placeholder="A section, an enquiry, a client, or a screen…" value={q} onValueChange={setQ} aria-label="Search" />
        <CommandList className="max-h-[min(26rem,60vh)]">
          <CommandEmpty>{q.trim().length < 2 ? 'Type two letters or more.' : hits.isFetching ? 'Searching…' : `Nothing matches “${q}”.`}</CommandEmpty>
          {hits.data?.length ? (
            <CommandGroup heading="Found">
              {hits.data.map((h) => {
                const Icon = KIND_ICON[h.kind];
                return (
                  // The query is part of the value so cmdk's own filter never hides what the server found.
                  <CommandItem key={`${h.kind}-${h.id}`} value={`${h.kind} ${h.title} ${h.subtitle} ${q}`} onSelect={() => go(h.href)}>
                    <Icon />
                    <span className="truncate">{h.title}</span>
                    <span className="text-muted-foreground truncate text-xs">{h.subtitle}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ) : null}
          <CommandGroup heading="Actions">
            {can('content.edit') ? (
              <>
                <CommandItem value="new add client logo" onSelect={() => go('/clients?new=1')}>
                  <PlusIcon /> Add a client
                </CommandItem>
                <CommandItem value="new add question faq" onSelect={() => go('/faqs?new=1')}>
                  <PlusIcon /> Add a question
                </CommandItem>
              </>
            ) : null}
            <CommandItem
              value="view open live website site"
              onSelect={() => {
                setOpen(false);
                window.open('/', '_blank', 'noopener');
              }}
            >
              <ArrowSquareOutIcon /> Open the website
            </CommandItem>
            <CommandItem
              value={`switch theme ${dark ? 'light' : 'dark'} mode appearance`}
              onSelect={() => {
                setTheme(dark ? 'light' : 'dark');
                setOpen(false);
              }}
            >
              {dark ? <SunIcon /> : <MoonIcon />} Switch to {dark ? 'light' : 'dark'}
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Go to">
            {ALL_ITEMS.filter((i) => !i.permission || can(i.permission)).map((item) => (
              <CommandItem key={item.path} value={`${item.label} ${item.keywords ?? ''}`} onSelect={() => go(item.path)}>
                <item.icon /> {item.label}
                {item.jump ? <CommandShortcut>G {item.jump.toUpperCase()}</CommandShortcut> : null}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
