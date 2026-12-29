import type { AnnouncementItem, GalleryItem, ServiceItem, ShopSettings } from '../types';

export const STUDIO_IMAGES = {
  hero: '/src/assets/images/hero_studio_showcase_1798521832315.jpg',
  wedding: '/src/assets/images/wedding_photography_1798521833722.jpg',
  birthday: '/src/assets/images/birthday_photography_1798521834020.jpg',
  prints: '/src/assets/images/passport_printing_studio_1798521833868.jpg',
  cableTv: '/src/assets/images/cable_tv_entertainment_1798521834166.jpg',
  eSevai: '/src/assets/images/esevai_service_desk_1798521834379.jpg',
};

export const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  businessName: 'Raja Photos & Videos, Cable TV & E-Sevai Centre',
  shortName: 'Raja Studio',
  ownerName: 'Raja',
  tagline: 'Neighborhood photography studio, digital cable television, and citizen service desk.',
  phone: '+91 90258 30037',
  whatsapp: '919025830037',
  email: 'aandalpriya94@gmail.com',
  address: '10 C, Avitan Puram, Srivilliputhur, Tamil Nadu 626125',
  hours: 'Mon – Sat: 9:00 AM – 8:30 PM · Sun: 10:00 AM – 2:00 PM',
  latitude: 9.5127,
  longitude: 77.6337,
  upiId: 'rajastudio@upi',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  // Photo Studio
  {
    id: 'passport-size-photos',
    name: 'Passport-Size Photos',
    category: 'photo_studio',
    price: 80,
    unit: 'set of 8',
    description: 'Instant studio-lit passport, visa, PAN, and ID photos printed on matte archival paper.',
    details: '10-minute delivery · Digital soft copy included on request',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'wedding-photography',
    name: 'Wedding Photography & Video',
    category: 'photo_studio',
    price: 25000,
    unit: 'starting package',
    description: 'Traditional & candid ceremony coverage with edited full-HD video and heirloom album options.',
    details: 'Muhurtham & reception coverage · Custom linen or Karizma albums available',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'birthday-photography',
    name: 'Birthday & Family Events',
    category: 'photo_studio',
    price: 4500,
    unit: 'per event',
    description: 'Candid home or banquet hall photography for birthdays, naming ceremonies, and family gatherings.',
    details: 'Up to 4 hours coverage · All color-graded photos delivered digitally',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'photo-editing-restoration',
    name: 'Photo Editing & Restoration',
    category: 'photo_studio',
    price: 150,
    unit: 'per photo',
    description: 'Portrait retouching, background replacement, color correction, and old damaged photo restoration.',
    details: 'Ready within 24 hours · Preview shown before printing',
    active: true,
    sortOrder: 4,
  },
  {
    id: 'photo-printing-albums',
    name: 'Photo Printing & Albums',
    category: 'photo_studio',
    price: 350,
    unit: 'starting price',
    description: 'Glossy and matte prints (4x6 to 12x18), wooden lamination frames, and lay-flat wedding albums.',
    details: 'Standard prints ready same day · Custom albums in 7–10 days',
    active: true,
    sortOrder: 5,
  },

  // Cable TV
  {
    id: 'cable-family-sd',
    name: 'Family Basic SD Pack',
    category: 'cable_tv',
    price: 180,
    unit: 'per month',
    description: 'Essential Tamil, regional entertainment, news, devotional, and kids channels in standard definition.',
    details: '160+ channels · Free monthly bill reminder via WhatsApp',
    active: true,
    sortOrder: 10,
  },
  {
    id: 'cable-family-hd',
    name: 'Family Entertainment HD',
    category: 'cable_tv',
    price: 290,
    unit: 'per month',
    description: 'Popular Tamil HD, movies, music, sports highlights, infotainment, and kids channels.',
    details: '220+ channels including 35+ HD · Crisp Dolby-ready feed',
    active: true,
    sortOrder: 11,
  },
  {
    id: 'cable-sports-hd',
    name: 'Super Sports & Cinema HD',
    category: 'cable_tv',
    price: 360,
    unit: 'per month',
    description: 'Complete entertainment, live cricket & sports networks, English movies, and regional HD packs.',
    details: '265+ channels including 55+ HD · Priority line support',
    active: true,
    sortOrder: 12,
  },
  {
    id: 'cable-new-connection',
    name: 'New Cable TV Connection',
    category: 'cable_tv',
    price: 1200,
    unit: 'one-time setup',
    description: 'HD set-top box, coaxial drop cabling, installation, and activation of your first month pack.',
    details: 'Same-day local installation · 1-year set-top box warranty',
    active: true,
    sortOrder: 13,
  },

  // E-Sevai
  {
    id: 'esevai-gov-certificates',
    name: 'Government Certificate Assistance',
    category: 'e_sevai',
    price: 60,
    unit: 'per application',
    description: 'Online filing assistance for Community, Income, Nativity, First Graduate, and Legal Heir certificates.',
    details: 'Bring Aadhaar, Ration Card, and school/supporting documents',
    active: true,
    sortOrder: 20,
  },
  {
    id: 'esevai-aadhaar-services',
    name: 'Aadhaar Assistance (Where Authorized)',
    category: 'e_sevai',
    price: 50,
    unit: 'service fee',
    description: 'Guidance for authorized Aadhaar services, address updates, PVC card orders, and status checks.',
    details: 'Provided strictly where authorized under applicable guidelines',
    active: true,
    sortOrder: 21,
  },
  {
    id: 'esevai-pan-card',
    name: 'PAN Card Application Assistance',
    category: 'e_sevai',
    price: 150,
    unit: 'per application',
    description: 'New PAN applications, name/DOB corrections, reprint requests, and Aadhaar-PAN linking assistance.',
    details: 'Includes photo/signature resize and document upload',
    active: true,
    sortOrder: 22,
  },
  {
    id: 'esevai-online-forms',
    name: 'Online Application Assistance',
    category: 'e_sevai',
    price: 80,
    unit: 'per form',
    description: 'Exam forms, scholarship portals, Passport Seva slot booking, and RTO / licence online submissions.',
    details: 'Includes scanning, photo formatting, and printed receipt copy',
    active: true,
    sortOrder: 23,
  },
  {
    id: 'esevai-bill-payments',
    name: 'Bill Payments & Recharges',
    category: 'e_sevai',
    price: 10,
    unit: 'service charge',
    description: 'Electricity (EB), water tax, property tax, broadband, DTH, and mobile recharge counter service.',
    details: 'Instant printed payment acknowledgement provided',
    active: true,
    sortOrder: 24,
  },
  {
    id: 'esevai-status-check',
    name: 'Application Status Enquiry',
    category: 'e_sevai',
    price: 20,
    unit: 'per enquiry',
    description: 'Track pending certificate, PAN, Passport, or scheme applications with printed status slip.',
    details: 'Share your application acknowledgement number at counter or online',
    active: true,
    sortOrder: 25,
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-wedding-1',
    title: 'Traditional Muhurtham Moments',
    category: 'wedding',
    imageUrl: STUDIO_IMAGES.wedding,
    caption: 'Candid garland exchange coverage in natural morning mandap light.',
    featured: true,
  },
  {
    id: 'gal-birthday-1',
    title: 'First Birthday at Home',
    category: 'birthday',
    imageUrl: STUDIO_IMAGES.birthday,
    caption: 'Warm documentary family portrait and cake-cutting celebration.',
    featured: true,
  },
  {
    id: 'gal-prints-1',
    title: 'Heirloom Albums & Archival Prints',
    category: 'prints',
    imageUrl: STUDIO_IMAGES.prints,
    caption: 'Lay-flat leather-bound wedding albums and hand-checked matte portraits.',
    featured: true,
  },
  {
    id: 'gal-studio-1',
    title: 'Inside Raja Photo & Video Studio',
    category: 'studio',
    imageUrl: STUDIO_IMAGES.hero,
    caption: 'Our studio floor equipped for portraits, passport photos, and video shoots.',
    featured: false,
  },
];

export const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'welcome-notice',
    title: 'Online Booking & WhatsApp Support Open',
    message: 'Book photography sessions online or send your Cable TV box number via WhatsApp for quick recharge and signal support.',
    category: 'general',
    active: true,
  },
];

export const ESEVAI_DOCUMENT_CHECKLIST = [
  {
    title: 'Community / Income / Nativity Certificate',
    docs: ['Aadhaar Card copy', 'Family Ration / Smart Card', 'Recent passport photo', 'Self-declaration / salary proof (for Income)'],
  },
  {
    title: 'New PAN Card / Correction',
    docs: ['Aadhaar Card (with mobile linked if e-KYC)', '2 passport-size photos', 'Proof of change (for correction requests)'],
  },
  {
    title: 'Electricity & Tax Bill Payments',
    docs: ['Consumer / Service connection number', 'Previous bill receipt (optional)', 'Cash or UPI payment at counter'],
  },
  {
    title: 'Online Exam & Scholarship Forms',
    docs: ['10th / 12th / Degree marksheets', 'Scanned signature & photo (we assist in studio)', 'Active email & mobile number for OTP'],
  },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateRefCode(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${suffix}`;
}

export function buildWhatsappLink(whatsappNumber: string, message: string): string {
  const rawDigits = whatsappNumber.replace(/[^0-9]/g, '');
  const digits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function sanitizeDocId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}
