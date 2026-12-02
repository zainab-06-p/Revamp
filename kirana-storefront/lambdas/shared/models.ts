export type SiteStatus = 'draft' | 'live';

export interface SiteContent {
  title: string;
  tagline: string;
  about: string;
  highlights: string[];
  schedule: Array<{ label: string; detail: string }>;
  contactPhone?: string;
  contactEmail?: string;
  ctaText: string;
}

export interface Site {
  pk: string;
  sk: string;
  siteId: string;
  slug: string;
  title: string;
  businessType: string;
  entityName: string;
  statusOptions: string[];
  content: SiteContent;
  imageKeys: string[];
  amplifyAppId?: string;
  liveUrl?: string;
  snsTopicArn?: string;
  status: SiteStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RegistrationRecord {
  pk: string;
  sk: string;
  id: string;
  name: string;
  status: string;
  info: string;
  createdAt: string;
  updatedAt: string;
}

export const sitePk = (ownerId: string): string => `OWNER#${ownerId}`;
export const siteSk = (siteId: string): string => `SITE#${siteId}`;
export const recordPk = (siteId: string): string => `SITE#${siteId}`;
export const recordSk = (recordId: string): string => `REC#${recordId}`;
