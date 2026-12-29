import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsappLink, formatINR, STUDIO_IMAGES } from '../data/defaultCatalog';
import {
  GALLERY_CATEGORY_LABELS,
  type AnnouncementItem,
  type GalleryItem,
  type PageId,
  type ServiceItem,
  type ShopSettings,
} from '../types';
import { EnquiryForm } from './CustomerForms';
import { SafeImage } from './SafeImage';
import { ShopMap } from './ShopMap';

interface HomeViewProps {
  settings: ShopSettings;
  services: ServiceItem[];
  announcements: AnnouncementItem[];
  gallery: GalleryItem[];
  onNavigate: (page: PageId, scrollTarget?: string) => void;
  onSelectPhoto: (item: GalleryItem) => void;
}

export function HomeView({
  settings,
  services,
  announcements,
  gallery,
  onNavigate,
  onSelectPhoto,
}: HomeViewProps) {
  const cableStarting = services
    .filter((s) => s.category === 'cable_tv' && s.unit.toLowerCase().includes('month'))
    .sort((a, b) => a.price - b.price)[0];

  const passportService = services.find((s) => s.name.toLowerCase().includes('passport'));
  const esevaiCount = services.filter((s) => s.category === 'e_sevai').length;
  const featuredGallery = gallery.slice(0, 4);

  return (
    <div>
      {/* Quiet non-sticky announcement strip */}
      {announcements.length > 0 && (
        <div className="border-b border-slate-200 bg-slate-50">
          <div className="max-w-6xl mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs md:text-sm text-slate-700">
            <p className="leading-snug">
              <span className="font-semibold text-[#1E3A8A]">{announcements[0].title}:</span>{' '}
              {announcements[0].message}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('visit', 'book-session')}
              className="text-xs font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Now
            </button>
          </div>
        </div>
      )}

      {/* Split Editorial Hero */}
      <section className="max-w-6xl mx-auto px-6 py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs md:text-sm text-slate-600 mb-4 tracking-wide">
              Photo Studio · Cable TV · E-Sevai Centre
            </p>
            <h1 className="font-display font-semibold text-slate-900 text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.1] tracking-tight headline-balance mb-5">
              Raja Photos &amp; Videos, Cable TV &amp; E-Sevai Centre
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
              {settings.tagline} Serving families with instant passport photos, wedding &amp; event
              coverage, reliable HD cable connections, and everyday government certificate assistance.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('visit', 'book-session')}
                className="px-6 py-3 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book Photo Session
              </button>
              <a
                href={buildWhatsappLink(
                  settings.whatsapp,
                  `Hello ${settings.ownerName}, I would like to enquire about your services at ${settings.businessName}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-800 border border-slate-300 rounded-lg hover:bg-white transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                WhatsApp Us
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden bg-slate-200 border border-slate-200">
              <SafeImage
                src={STUDIO_IMAGES.hero}
                alt="Inside Raja Photos & Videos studio showing cinema camera and handcrafted wedding albums"
                fallbackTitle="Raja Photos & Videos Studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 3 Core Pillars Row */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-14 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
                Three essential services under one roof
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">
                Walk in during opening hours or reach us online for bookings, recharges, and enquiries.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('prices')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Full Price List
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            <div className="flex flex-col justify-between pt-5 border-t border-slate-200">
              <div>
                <p className="font-mono text-xs text-slate-500 mb-2">01</p>
                <h3 className="font-display text-xl font-semibold text-slate-900 mb-2">
                  Photo &amp; Video Studio
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Instant passport photos, wedding &amp; birthday coverage, careful retouching,
                  archival prints, and custom-bound heirloom albums.
                </p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-mono text-xs text-slate-600">
                  {passportService
                    ? `Passport from ${formatINR(passportService.price)}`
                    : 'Walk-in & booked shoots'}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('photo_studio')}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between pt-5 border-t border-slate-200">
              <div>
                <p className="font-mono text-xs text-slate-500 mb-2">02</p>
                <h3 className="font-display text-xl font-semibold text-slate-900 mb-2">
                  Cable TV Services
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  New HD &amp; SD connections, transparent monthly channel packages, fast recharge
                  reminders, and direct complaint registration.
                </p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-mono text-xs text-slate-600">
                  {cableStarting
                    ? `Plans from ${formatINR(cableStarting.price)}/mo`
                    : 'SD & HD packs'}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('cable_tv')}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between pt-5 border-t border-slate-200">
              <div>
                <p className="font-mono text-xs text-slate-500 mb-2">03</p>
                <h3 className="font-display text-xl font-semibold text-slate-900 mb-2">
                  E-Sevai Centre
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Government certificate filings, PAN &amp; authorized Aadhaar assistance, online
                  applications, utility bill payments, and status checks.
                </p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-mono text-xs text-slate-600">
                  {esevaiCount} services listed
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('e_sevai')}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Media Showcase Strip (Dark Contrast Rhythm) */}
      <section className="bg-[#0F172A] text-white">
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-white">
                Recent studio work
              </h2>
              <p className="text-sm text-slate-300 mt-1.5">
                Weddings, birthdays, framed prints, and album craftsmanship captured locally.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('photo_studio', 'gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-white underline underline-offset-4 hover:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Full Gallery
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredGallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPhoto(item)}
                className="group text-left bg-slate-900 rounded-xl overflow-hidden border border-slate-800 hover:border-slate-600 transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-950">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-400 mb-1">
                    {GALLERY_CATEGORY_LABELS[item.category]}
                  </p>
                  <p className="font-medium text-sm text-white truncate">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Enquiry & Shop Location Section */}
      <section className="max-w-6xl mx-auto px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
                Send a quick enquiry
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Ask about wedding availability, Cable TV recharge, or E-Sevai document requirements.
              </p>
            </div>
            <EnquiryForm settings={settings} />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
                Visit our shop
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                {settings.address}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-600">
                <span>{settings.hours}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  {settings.phone}
                </a>
              </div>
            </div>
            <ShopMap settings={settings} className="h-[340px]" />
          </div>
        </div>
      </section>
    </div>
  );
}
