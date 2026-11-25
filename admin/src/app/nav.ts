import type { Icon } from '@phosphor-icons/react';
import { BriefcaseIcon, BrowserIcon, GearSixIcon, GlobeSimpleIcon, HouseIcon, ImagesIcon, ListNumbersIcon, QuestionIcon, SparkleIcon, StorefrontIcon, TrayIcon } from '@phosphor-icons/react';

// Every screen of the panel, once: the sidebar, the phone bar, the command
// palette, the breadcrumb, the tab's title and the keyboard's "g then …"
// jumps all read this list, so a new screen is added here and nowhere else.
// Labels are the words the people using it say, not the system's.

export interface NavItem {
  path: string;
  label: string;
  icon: Icon;
  /** The second key of a "g then …" jump. */
  jump?: string;
  /** Words the command palette also matches. */
  keywords?: string;
  /** The permission needed to see it ("a|b" for either). */
  permission?: string;
}

export interface NavGroup {
  label: string | null;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: null,
    items: [
      { path: '/', label: 'Home', icon: HouseIcon, jump: 'h', keywords: 'dashboard today overview' },
      { path: '/enquiries', label: 'Enquiries', icon: TrayIcon, jump: 'i', keywords: 'leads inbox contact signatures messages' },
    ],
  },
  {
    label: 'Website',
    items: [
      { path: '/page', label: 'Page', icon: BrowserIcon, jump: 'p', keywords: 'home page sections copy words hero footer content' },
      { path: '/services', label: 'Services', icon: SparkleIcon, jump: 's', keywords: 'product brand artist what we do' },
      { path: '/disciplines', label: 'Disciplines', icon: ListNumbersIcon, jump: 'd', keywords: 'ticker branding strategy' },
      { path: '/clients', label: 'Clients', icon: StorefrontIcon, jump: 'c', keywords: 'logos brands worked with' },
      { path: '/talent', label: 'Talent photos', icon: ImagesIcon, jump: 't', keywords: 'reel pictures images gallery' },
      { path: '/faqs', label: 'FAQ', icon: QuestionIcon, jump: 'f', keywords: 'questions answers honest' },
      { path: '/careers', label: 'Careers', icon: BriefcaseIcon, jump: 'r', keywords: 'jobs roles hiring openings vacancies' },
      { path: '/seo', label: 'Search and sharing', icon: GlobeSimpleIcon, jump: 'e', keywords: 'seo google meta title description share image favicon index robots sitemap' },
    ],
  },
];

export const FOOT: NavItem[] = [{ path: '/settings', label: 'Settings', icon: GearSixIcon, jump: ',', keywords: 'contact phone email address instagram logo appearance theme' }];

export const ALL_ITEMS: NavItem[] = [...NAV.flatMap((g) => g.items), ...FOOT];

/** The phone's bottom bar: at most four screens, the ones opened most on the move. "More" opens the rest. */
export const PHONE_BAR = ['/', '/enquiries', '/page'];

/** Screens inside a section, named in the breadcrumb. A record's page names itself with useRecordCrumb. */
export const SUBPAGES: Record<string, string> = {};

export function itemFor(pathname: string): NavItem | undefined {
  if (pathname === '/') return ALL_ITEMS[0];
  return ALL_ITEMS.filter((i) => i.path !== '/' && (pathname === i.path || pathname.startsWith(i.path + '/'))).sort((a, b) => b.path.length - a.path.length)[0];
}
