// The shapes the server sends. Times are ISO strings in UTC. Images are
// stored paths (img/… shipped with the site, uploads/… added here); draw
// them with mediaUrl().

export interface Session {
  member: { name: string; email: string; roleName: string };
  /** What the role may do. The server checks again on every request; this only draws the screens. */
  permissions: string[];
}

export interface Page<T> {
  data: T[];
  total: number;
}

// ---- page sections -----------------------------------------------------

export type FieldType = 'text' | 'textarea' | 'image' | 'list' | 'items';

export interface FieldSpec {
  name: string;
  label: string;
  type: FieldType;
  help: string | null;
  required: boolean;
  /** Characters, for text, textarea and each line of a list. */
  max?: number;
  maxItems?: number;
  pattern?: 'digits' | null;
  /** The fields of each item, for `items`. */
  fields?: FieldSpec[];
}

export type FieldValue = string | string[] | Record<string, string>[] | null;
export type SectionContent = Record<string, FieldValue>;

export interface SectionSummary {
  key: string;
  label: string;
  description: string;
  anchor: string | null;
  /** "01", "08–09", or null for a section with no number. */
  number: string | null;
  visible: boolean;
  hideable: boolean;
  /** False while it still shows the launch copy. */
  edited: boolean;
  updatedAt: string | null;
}

export interface Section extends SectionSummary {
  fields: FieldSpec[];
  content: SectionContent;
  defaults: SectionContent;
}

// ---- lists -------------------------------------------------------------

interface Row {
  id: number;
  visible: boolean;
  /** 1-based place in the list. */
  position: number;
  updatedAt: string | null;
}

export interface Service extends Row { title: string; description: string; aside: string | null; tags: string[] | null }
export interface Discipline extends Row { title: string; aside: string | null }
export interface Client extends Row { name: string; logo: string; url: string | null }
export interface TalentPhoto extends Row { image: string; alt: string; row: 1 | 2 }
export interface Faq extends Row { question: string; answer: string; note: string | null }
export type OpeningType = 'full_time' | 'part_time' | 'internship' | 'freelance';
export interface Opening extends Row { title: string; team: string | null; type: OpeningType; location: string; summary: string; description: string }

export interface CollectionTypes {
  services: Service;
  disciplines: Discipline;
  clients: Client;
  talent: TalentPhoto;
  faqs: Faq;
  openings: Opening;
}
export type CollectionName = keyof CollectionTypes;

// ---- settings ----------------------------------------------------------

export interface SiteSettings {
  phone: string;
  email: string;
  notifyEmail: string;
  instagram: string;
  address: string;
  logoLight: string;
  logoRed: string;
}

export interface Seo {
  title: string;
  description: string;
  shareTitle: string;
  shareDescription: string;
  shareImage: string;
  favicon: string;
  allowIndexing: boolean;
}

// ---- enquiries ---------------------------------------------------------

export type EnquiryStatus = 'new' | 'contacted' | 'in_progress' | 'won' | 'closed';

export interface Enquiry {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: EnquiryStatus;
  /** A project enquiry (the signed card) or a job application (the careers page). */
  kind: 'project' | 'career';
  /** The role applied for, as titled when they applied. */
  role: string | null;
  portfolioUrl: string | null;
  createdAt: string;
  signatureUrl: string | null;
}

export interface EnquiryFilters {
  q?: string;
  status?: string[];
  kind?: 'project' | 'career';
}

export interface HomeSummary {
  newEnquiries: number;
  enquiriesMonth: number;
  hiddenSections: { key: string; label: string }[];
  lastEdit: { key: string; label: string; at: string } | null;
  daily: { label: string; value: number }[];
  recent: Enquiry[];
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  href: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface SearchHit {
  kind: 'section' | 'enquiry' | CollectionName;
  id: string;
  title: string;
  subtitle: string;
  href: string;
}
