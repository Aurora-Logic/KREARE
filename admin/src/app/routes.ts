import { createElement, lazy, useState, type ComponentType, type ReactNode } from 'react';

// Every screen is its own file, so the first load carries only the shell,
// sign-in and the screen asked for. Once that has painted, the others are
// fetched while the browser is idle (prefetchScreens), and pointing at a
// sidebar link fetches its screen at once.

interface LazyPage {
  (): ReactNode;
  preload: () => Promise<unknown>;
}

function page<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K): LazyPage {
  let loaded: ComponentType | undefined;
  let pending: Promise<{ default: ComponentType }> | undefined;
  const preload = () => {
    pending ??= load().then(
      (m) => {
        loaded = m[name];
        return { default: m[name] };
      },
      (error: unknown) => {
        pending = undefined;
        throw error;
      },
    );
    return pending;
  };
  const Lazy = lazy(preload);
  // Chosen once per mount, so a screen whose code arrives while it is shown is not remounted.
  function Page(): ReactNode {
    const [Screen] = useState<ComponentType>(() => loaded ?? Lazy);
    return createElement(Screen);
  }
  Page.preload = preload;
  return Page;
}

export const SignInPage = page(() => import('@/pages/sign-in-page'), 'SignInPage');
export const HomePage = page(() => import('@/pages/home-page'), 'HomePage');
export const EnquiriesPage = page(() => import('@/pages/enquiries-page'), 'EnquiriesPage');
export const EnquiryPage = page(() => import('@/pages/enquiry-page'), 'EnquiryPage');
export const SectionsPage = page(() => import('@/pages/sections-page'), 'SectionsPage');
export const SectionPage = page(() => import('@/pages/section-page'), 'SectionPage');
export const ServicesPage = page(() => import('@/pages/collections'), 'ServicesPage');
export const DisciplinesPage = page(() => import('@/pages/collections'), 'DisciplinesPage');
export const ClientsPage = page(() => import('@/pages/collections'), 'ClientsPage');
export const TalentPage = page(() => import('@/pages/collections'), 'TalentPage');
export const FaqsPage = page(() => import('@/pages/collections'), 'FaqsPage');
export const CareersPage = page(() => import('@/pages/collections'), 'CareersPage');
export const SeoPage = page(() => import('@/pages/seo-page'), 'SeoPage');
export const SettingsPage = page(() => import('@/pages/settings-page'), 'SettingsPage');

// Which files a sidebar entry needs, so pointing at it can fetch them.
const BY_PATH: Record<string, LazyPage[]> = {
  '/': [HomePage],
  '/enquiries': [EnquiriesPage, EnquiryPage],
  '/page': [SectionsPage, SectionPage],
  '/services': [ServicesPage],
  '/disciplines': [DisciplinesPage],
  '/clients': [ClientsPage],
  '/talent': [TalentPage],
  '/faqs': [FaqsPage],
  '/careers': [CareersPage],
  '/seo': [SeoPage],
  '/settings': [SettingsPage],
};

export function prefetchScreens(paths: string[] = Object.keys(BY_PATH)) {
  for (const p of paths) for (const screen of BY_PATH[p] ?? []) void screen.preload().catch(() => undefined);
}
