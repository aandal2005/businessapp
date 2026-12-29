import type { Timestamp } from 'firebase/firestore';

export type PageId =
  | 'home'
  | 'cable_tv'
  | 'photo_studio'
  | 'e_sevai'
  | 'prices'
  | 'visit'
  | 'admin';

export type ServiceCategory = 'photo_studio' | 'cable_tv' | 'e_sevai';
export type AnnouncementCategory = 'general' | 'photo_studio' | 'cable_tv' | 'e_sevai';
export type GalleryCategory = 'wedding' | 'birthday' | 'studio' | 'prints';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type EnquiryStatus = 'new' | 'in_progress' | 'resolved';
export type ComplaintStatus = 'open' | 'assigned' | 'resolved';
export type ComplaintIssueType =
  | 'no_signal'
  | 'set_top_box'
  | 'audio_video'
  | 'channel_missing'
  | 'billing'
  | 'relocation'
  | 'new_connection';

export interface ShopSettings {
  businessName: string;
  shortName: string;
  ownerName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  latitude: number;
  longitude: number;
  upiId: string;
  updatedAt?: Timestamp | Date | null;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  price: number;
  unit: string;
  description: string;
  details?: string;
  active: boolean;
  sortOrder: number;
  updatedAt?: Timestamp | Date | null;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  category: AnnouncementCategory;
  active: boolean;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption: string;
  featured: boolean;
  createdAt?: Timestamp | Date | null;
}

export interface AppointmentRecord {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  serviceType: string;
  preferredDate: string;
  preferredSlot: string;
  notes: string;
  status: AppointmentStatus;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface EnquiryRecord {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  category: 'photo_studio' | 'cable_tv' | 'e_sevai' | 'general';
  requirement: string;
  applicationNumber: string;
  status: EnquiryStatus;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface ComplaintRecord {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  boxNumber: string;
  address: string;
  issueType: ComplaintIssueType;
  description: string;
  status: ComplaintStatus;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export const ADMIN_EMAIL = 'aandalpriya94@gmail.com';

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  photo_studio: 'Photo Studio',
  cable_tv: 'Cable TV',
  e_sevai: 'E-Sevai',
};

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  wedding: 'Weddings',
  birthday: 'Birthdays',
  studio: 'Studio',
  prints: 'Prints & Albums',
};

export const ISSUE_TYPE_LABELS: Record<ComplaintIssueType, string> = {
  no_signal: 'No Signal',
  set_top_box: 'Set-Top Box Fault',
  audio_video: 'Audio / Video Issue',
  channel_missing: 'Missing Channel',
  billing: 'Billing / Recharge',
  relocation: 'Line Relocation',
  new_connection: 'New Cable Connection',
};
