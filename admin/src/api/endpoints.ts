import { request } from './client';
import type { CollectionName, CollectionTypes, Enquiry, EnquiryFilters, EnquiryStatus, HomeSummary, Notice, Page, SearchHit, Section, SectionContent, SectionSummary, Seo, Session, SiteSettings } from './types';

// Every call the panel makes, typed, one line each: a method and a path
// shaped like the REST API. A new resource is added here first.

export const api = {
  getSession: () => request<Session>('GET', '/auth/session'),
  signIn: (body: { email: string; password: string }) => request<Session>('POST', '/auth/sign-in', { body }),
  signOut: () => request<null>('POST', '/auth/sign-out'),

  getHome: () => request<HomeSummary>('GET', '/home'),

  listSections: () => request<SectionSummary[]>('GET', '/sections'),
  getSection: (key: string) => request<Section>('GET', `/sections/${key}`),
  updateSection: (key: string, body: Partial<SectionContent> | { visible: boolean }) => request<Section>('PATCH', `/sections/${key}`, { body }),

  listCollection: <K extends CollectionName>(type: K) => request<Page<CollectionTypes[K]>>('GET', `/collections/${type}`),
  createItem: <K extends CollectionName>(type: K, body: Partial<CollectionTypes[K]>) => request<CollectionTypes[K]>('POST', `/collections/${type}`, { body }),
  updateItem: <K extends CollectionName>(type: K, id: number, body: Partial<CollectionTypes[K]>) => request<CollectionTypes[K]>('PATCH', `/collections/${type}/${String(id)}`, { body }),
  deleteItem: (type: CollectionName, id: number) => request<null>('DELETE', `/collections/${type}/${String(id)}`),

  getSettings: () => request<SiteSettings>('GET', '/settings'),
  updateSettings: (body: Partial<SiteSettings>) => request<SiteSettings>('PATCH', '/settings', { body }),
  getSeo: () => request<Seo>('GET', '/seo'),
  updateSeo: (body: Partial<Seo>) => request<Seo>('PATCH', '/seo', { body }),

  listEnquiries: (f: EnquiryFilters = {}) => request<Page<Enquiry>>('GET', '/enquiries', { query: { q: f.q, status: f.status?.join(','), kind: f.kind } }),
  getEnquiry: (id: string) => request<Enquiry>('GET', `/enquiries/${id}`),
  setEnquiryStatus: (id: string, status: EnquiryStatus) => request<Enquiry>('PATCH', `/enquiries/${id}`, { body: { status } }),
  deleteEnquiry: (id: string) => request<null>('DELETE', `/enquiries/${id}`),

  notifications: () => request<Notice[]>('GET', '/notifications'),
  readAllNotifications: () => request<null>('POST', '/notifications/read-all'),
  search: (q: string) => request<SearchHit[]>('GET', '/search', { query: { q } }),
};
