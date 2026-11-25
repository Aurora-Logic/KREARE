import { Suspense, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { BellIcon, CaretRightIcon, KeyboardIcon, ListIcon, MagnifyingGlassIcon, MonitorIcon, MoonIcon, SignOutIcon, SunIcon } from '@phosphor-icons/react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router';
import { api } from '@/api/endpoints';
import { keys, queryClient, useAction, useNotifications } from '@/api/queries';
import { hasPermission, useCurrentSession, useSession } from '@/lib/session';
import { useUi } from '@/lib/ui-store';
import { useTheme } from '@/ui/components/theme-provider';
import { Avatar, AvatarFallback } from '@/ui/components/ui/avatar';
import { Button } from '@/ui/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/ui/components/ui/dropdown-menu';
import { Kbd } from '@/ui/components/ui/kbd';
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/components/ui/popover';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/ui/components/ui/sidebar';
import { Skeleton } from '@/ui/components/ui/skeleton';
import { Toaster } from '@/ui/components/ui/toast';
import { exact, initials, relative } from '@/ui/lib/format';
import { cn } from '@/ui/lib/utils';
import { BRAND } from './brand';
import { CommandPalette, preloadPalette } from './command-palette';
import { ShortcutSheet, useGlobalKeys } from './keys';
import { LeaveGuard } from './leave-guard';
import { ALL_ITEMS, FOOT, NAV, PHONE_BAR, SUBPAGES, itemFor, type NavItem } from './nav';
import { prefetchScreens } from './routes';

// The frame every signed-in screen sits in: the sidebar, the top bar whose
// breadcrumb is the page's one h1, the screen, and on a phone a bottom bar.
// A screen draws no title of its own.

function isActive(pathname: string, path: string) {
  return path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(path + '/');
}

function useVisible(items: NavItem[]) {
  const session = useSession((s) => s.session);
  return items.filter((i) => !i.permission || hasPermission(session, i.permission));
}

/** KREARE's hand-drawn mark: black on the light theme, white on the dark. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('flex size-7 shrink-0 items-center justify-center', className)}>
      <img src="/img/mark-black.png" alt="" className="h-5 w-auto dark:hidden" />
      <img src="/img/mark.png" alt="" className="hidden h-5 w-auto dark:block" />
    </span>
  );
}

function NavLinkItem({ item, onPick }: { item: NavItem; onPick: () => void }) {
  const { pathname } = useLocation();
  const active = isActive(pathname, item.path);
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={active}
        tooltip={item.label}
        render={<NavLink to={item.path} end={item.path === '/'} onClick={onPick} onPointerEnter={() => prefetchScreens([item.path])} onFocus={() => prefetchScreens([item.path])} />}
      >
        <item.icon weight={active ? 'fill' : 'regular'} />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function AppSidebar() {
  const session = useCurrentSession();
  const { setOpenMobile, isMobile } = useSidebar();
  const close = () => {
    if (isMobile) setOpenMobile(false);
  };
  const groups = NAV.map((g) => ({ ...g, items: g.items.filter((i) => !i.permission || hasPermission(session, i.permission)) })).filter((g) => g.items.length);
  const foot = useVisible(FOOT);
  return (
    <Sidebar collapsible="icon">
      {/* The whole sidebar is one navigation landmark: outside one, a screen
          reader's landmark list skipped the panel's main menu. */}
      <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col">
        <SidebarHeader className="h-14 justify-center px-3">
          <Link to="/" onClick={close} className="flex min-w-0 items-center gap-2 rounded-sm px-1 group-data-[collapsible=icon]:px-0">
            <BrandMark />
            {/* Its visible words are its name. An aria-label saying more ("…, home") stopped voice control finding it by what is on screen. */}
            <span className="truncate text-[13px] font-semibold group-data-[collapsible=icon]:sr-only">{BRAND.name}</span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <div>
            {groups.map((group) => (
              <SidebarGroup key={group.label ?? 'top'} className="py-1">
                {group.label ? <SidebarGroupLabel>{group.label}</SidebarGroupLabel> : null}
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <NavLinkItem key={item.path} item={item} onPick={close} />
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </div>
        </SidebarContent>
        {foot.length ? (
          <SidebarFooter>
            <SidebarMenu>
              {foot.map((item) => (
                <NavLinkItem key={item.path} item={item} onPick={close} />
              ))}
            </SidebarMenu>
          </SidebarFooter>
        ) : null}
      </nav>
    </Sidebar>
  );
}

function Crumbs() {
  const { pathname } = useLocation();
  const record = useUi((s) => s.record);
  const item = itemFor(pathname);
  const sub = SUBPAGES[pathname] ?? record;
  const label = item?.label ?? 'Not found';
  return (
    <h1 className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
      {sub && item ? (
        <>
          <Link to={item.path} className="text-muted-foreground hover:text-foreground hidden shrink-0 rounded-sm sm:inline">
            {label}
          </Link>
          <CaretRightIcon aria-hidden className="text-muted-foreground hidden size-3 shrink-0 sm:inline" />
          <span className="truncate">{sub}</span>
        </>
      ) : (
        <span className="truncate">{label}</span>
      )}
    </h1>
  );
}

function Notifications() {
  const { data } = useNotifications();
  const navigate = useNavigate();
  const unread = data?.filter((n) => !n.read).length ?? 0;
  const readAll = useAction(() => api.readAllNotifications(), { invalidate: [keys.notifications] });
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="icon" aria-label={unread ? `Notifications, ${String(unread)} unread` : 'Notifications'} className="relative" />}>
        <BellIcon />
        {unread ? <span aria-hidden className="bg-destructive-solid ring-background absolute top-1.5 right-1.5 size-2 rounded-full ring-2" /> : null}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-1.5rem))] gap-0 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <p className="text-sm font-medium">Notifications</p>
          {unread ? (
            <Button variant="clear" size="xs" disabled={readAll.isPending} onClick={() => readAll.mutate(undefined)}>
              Mark all read
            </Button>
          ) : null}
        </div>
        <ul className="max-h-96 overflow-y-auto">
          {(data ?? []).map((n) => (
            <li key={n.id} className="border-b last:border-b-0">
              <button type="button" onClick={() => void navigate(n.href)} className="hover:bg-muted flex w-full gap-2.5 px-3 py-2.5 text-left">
                <span aria-hidden className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', n.read ? 'bg-transparent' : n.severity === 'critical' ? 'bg-destructive' : n.severity === 'warning' ? 'bg-warning' : 'bg-info')} />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className={cn('text-[13px]', !n.read && 'font-medium')}>{n.title}</span>
                  <span className="text-muted-foreground text-xs">
                    {n.body} · <time dateTime={n.at} title={exact(n.at)}>{relative(n.at)}</time>
                  </span>
                </span>
              </button>
            </li>
          ))}
          {data && data.length === 0 ? <li className="text-muted-foreground px-3 py-6 text-center text-[13px]">Nothing new.</li> : null}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function AccountMenu() {
  const session = useCurrentSession();
  const end = useSession((s) => s.end);
  const { theme, setTheme } = useTheme();
  const setShortcuts = useUi((s) => s.setShortcuts);
  const navigate = useNavigate();
  const m = session.member;
  const signOut = () => {
    void api.signOut().finally(() => {
      end('signed_out');
      queryClient.clear();
      void navigate('/sign-in', { replace: true });
    });
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`${initials(m.name)}, account menu for ${m.name}`} />}>
        <Avatar size="sm">
          <AvatarFallback className="bg-primary-tint text-primary-text text-[11px] font-semibold">{initials(m.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
            <span className="text-foreground text-[13px] font-medium">{m.name}</span>
            <span className="truncate">{m.email}</span>
            <span>{m.roleName}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={theme} onValueChange={(v) => setTheme(v as 'light' | 'dark' | 'system')}>
          <DropdownMenuLabel>Appearance</DropdownMenuLabel>
          <DropdownMenuRadioItem value="light">
            <SunIcon /> Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <MoonIcon /> Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <MonitorIcon /> Match the system
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => setShortcuts(true)}>
            <KeyboardIcon /> Keyboard shortcuts
          </DropdownMenuItem>
          <DropdownMenuItem onClick={signOut}>
            <SignOutIcon /> Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function PhoneBar() {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const visible = useVisible(ALL_ITEMS);
  const items = PHONE_BAR.map((p) => visible.find((i) => i.path === p)).filter((i) => i !== undefined);
  return (
    <nav aria-label="Primary" className="bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" data-print="hide">
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${String(items.length + 1)}, minmax(0, 1fr))` }}>
        {items.map((item) => {
          const active = isActive(pathname, item.path);
          return (
            <li key={item.path}>
              <NavLink to={item.path} end={item.path === '/'} data-own-target className={cn('flex h-14 flex-col items-center justify-center gap-0.5 text-[11px]', active ? 'text-foreground font-medium' : 'text-muted-foreground')}>
                <item.icon className="size-5" weight={active ? 'fill' : 'regular'} />
                {item.label}
              </NavLink>
            </li>
          );
        })}
        <li>
          <button type="button" data-own-target onClick={() => setOpenMobile(true)} className="text-muted-foreground flex h-14 w-full flex-col items-center justify-center gap-0.5 text-[11px]">
            <ListIcon className="size-5" />
            More
          </button>
        </li>
      </ul>
    </nav>
  );
}

// A new screen starts at the top and takes the focus, so a keyboard carries
// on from the page rather than from a link that is no longer there. Back
// returns to where the last one was left.
function useScreenArrival() {
  const location = useLocation();
  const type = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const shown = useRef(location.key);
  const path = useRef(location.pathname);
  useEffect(() => {
    const onScroll = () => positions.current.set(shown.current, window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useLayoutEffect(() => {
    const changed = path.current !== location.pathname;
    path.current = location.pathname;
    shown.current = location.key;
    if (!changed) return;
    window.scrollTo({ top: type === 'POP' ? (positions.current.get(location.key) ?? 0) : 0, behavior: 'instant' });
    const active = document.activeElement;
    if (!active?.closest('[data-slot="sidebar"]')) document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [location.pathname, location.key, type]);
}

function SearchButton() {
  const setPalette = useUi((s) => s.setPalette);
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <Button
      variant="outline"
      size="sm"
      aria-keyshortcuts={mac ? 'Meta+K' : 'Control+K'}
      onPointerEnter={preloadPalette}
      onClick={() => setPalette(true)}
      className="text-muted-foreground h-8 gap-2 px-2.5 font-normal max-sm:size-9 max-sm:border-transparent max-sm:bg-transparent max-sm:px-0 dark:max-sm:border-transparent dark:max-sm:bg-transparent sm:w-56 sm:justify-start"
    >
      <MagnifyingGlassIcon />
      {/* The visible words are the button's name, so "click Search" works by voice. */}
      <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Search…</span>
      <Kbd className="ml-auto hidden sm:inline-flex">{mac ? '⌘K' : 'Ctrl K'}</Kbd>
    </Button>
  );
}

export function AppShell({ children }: { children?: ReactNode }) {
  const { pathname } = useLocation();
  const record = useUi((s) => s.record);
  useScreenArrival();
  useGlobalKeys();
  useEffect(() => {
    const item = itemFor(pathname);
    const here = SUBPAGES[pathname] ?? record ?? item?.label ?? 'Not found';
    document.title = `${here} · ${BRAND.name}`;
  }, [pathname, record]);
  useEffect(() => {
    // Once the first screen is up, the rest download while the browser is
    // idle, so moving around never waits on a file. Safari has no
    // requestIdleCallback; there a plain timer does.
    const idle = typeof requestIdleCallback === 'function' ? (fn: () => void) => requestIdleCallback(fn, { timeout: 4000 }) : (fn: () => void) => setTimeout(fn, 800);
    const id = setTimeout(() => idle(() => prefetchScreens()), 1200);
    return () => clearTimeout(id);
  }, []);
  return (
    <SidebarProvider defaultOpen>
      <a href="#main-content" className="bg-background focus-visible:ring-ring sr-only rounded-md text-sm font-medium focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:left-2 focus-visible:z-50 focus-visible:px-3 focus-visible:py-2">
        Skip to content
      </a>
      <AppSidebar />
      <SidebarInset className="bg-background min-w-0">
        <header className="bg-background/90 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b px-3 backdrop-blur md:px-4" data-print="hide">
          <SidebarTrigger className="hidden md:inline-flex" />
          <Link to="/" className="flex md:hidden" aria-label={`${BRAND.name}, home`}>
            <BrandMark />
          </Link>
          <Crumbs />
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <SearchButton />
            <Notifications />
            <AccountMenu />
          </div>
        </header>
        <Suspense fallback={<RouteFallback />}>
          <main id="main-content" tabIndex={-1} key={pathname} className="screen-enter mx-auto flex w-full max-w-[1400px] min-w-0 flex-1 flex-col gap-5 p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] outline-none md:p-6 md:pb-8">
            {children ?? <Outlet />}
          </main>
        </Suspense>
      </SidebarInset>
      <PhoneBar />
      <CommandPalette />
      <ShortcutSheet />
      <LeaveGuard />
      <Toaster />
    </SidebarProvider>
  );
}

function RouteFallback() {
  return (
    <div role="status" aria-label="Loading" className="delayed-in mx-auto flex w-full max-w-[1400px] flex-col gap-4 p-4 md:p-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  );
}
