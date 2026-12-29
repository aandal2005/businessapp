import { useState } from 'react';
import { formatINR, STUDIO_IMAGES } from '../data/defaultCatalog';
import {
  GALLERY_CATEGORY_LABELS,
  type GalleryCategory,
  type GalleryItem,
  type ServiceItem,
  type ShopSettings,
} from '../types';
import { AppointmentForm } from './CustomerForms';
import { SafeImage } from './SafeImage';

interface PhotoStudioViewProps {
  settings: ShopSettings;
  services: ServiceItem[];
  gallery: GalleryItem[];
  onSelectPhoto: (item: GalleryItem) => void;
}

export function PhotoStudioView({
  settings,
  services,
  gallery,
  onSelectPhoto,
}: PhotoStudioViewProps) {
  const [filter, setFilter] = useState<'all' | GalleryCategory>('all');
  const [bookingService, setBookingService] = useState<string>('Wedding Photography & Video');

  const studioServices = services.filter((s) => s.category === 'photo_studio');
  const visibleGallery =
    filter === 'all' ? gallery : gallery.filter((item) => item.category === filter);

  const handleBookService = (serviceName: string) => {
    setBookingService(serviceName);
    const el = document.getElementById('studio-booking');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Header split */}
      <section className="max-w-6xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs md:text-sm text-slate-600 mb-3">
              Photography · Videography · Printing &amp; Albums
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-semibold text-slate-900 tracking-tight headline-balance mb-4">
              Timeless portraits, celebrations, and heirloom prints
            </h1>
            <p className="text-base text-slate-600 leading-relaxed mb-7">
              From 10-minute passport photos to full traditional weddings, birthdays, retouching, and
              custom linen-bound photo albums, every frame is finished carefully in-house.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#studio-booking"
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
              >
                Book Photography Session
              </a>
              <a
                href="#gallery"
                className="px-5 py-2.5 text-sm font-medium text-slate-800 border border-slate-300 rounded-lg hover:bg-white transition-colors whitespace-nowrap shrink-0"
              >
                Browse Gallery
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl overflow-hidden bg-slate-200 border border-slate-200 aspect-[4/5] sm:aspect-auto">
              <SafeImage
                src={STUDIO_IMAGES.wedding}
                alt="Traditional South Indian wedding garland exchange photography"
                fallbackTitle="Wedding Photography"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-rows-2 gap-4">
              <div className="rounded-xl overflow-hidden bg-slate-200 border border-slate-200">
                <SafeImage
                  src={STUDIO_IMAGES.birthday}
                  alt="Candid family birthday celebration photo"
                  fallbackTitle="Birthday Photography"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-xl overflow-hidden bg-slate-200 border border-slate-200">
                <SafeImage
                  src={STUDIO_IMAGES.prints}
                  alt="Printed matte portraits and leather-bound heirloom album"
                  fallbackTitle="Printing & Albums"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services List */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-14 md:py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
              Studio &amp; event services
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Click any service to pre-select it in our online appointment booking form below.
            </p>
          </div>

          <div className="divide-y divide-slate-200 border-t border-slate-200">
            {studioServices.map((service, idx) => (
              <div
                key={service.id}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
              >
                <div className="md:col-span-1 font-mono text-xs text-slate-500 pt-1">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="md:col-span-6">
                  <h3 className="font-display text-xl font-semibold text-slate-900 mb-1">
                    {service.name}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>
                  {service.details && (
                    <p className="text-xs text-slate-500 mt-1.5">{service.details}</p>
                  )}
                </div>
                <div className="md:col-span-3 md:text-right">
                  <p className="font-mono text-base font-medium text-slate-900">
                    {formatINR(service.price)}
                  </p>
                  <p className="text-xs text-slate-500">{service.unit}</p>
                </div>
                <div className="md:col-span-2 md:text-right">
                  <button
                    type="button"
                    onClick={() => handleBookService(service.name)}
                    className="px-4 py-2 text-xs font-medium text-[#1E3A8A] border border-[#1E3A8A]/30 rounded-lg hover:bg-[#1E3A8A] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Book
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Photo Gallery */}
      <section id="gallery" className="max-w-6xl mx-auto px-6 py-14 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
              Customer photo gallery
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Select any photograph to view it in full screen.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start md:self-auto">
            {(['all', 'wedding', 'birthday', 'studio', 'prints'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === cat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat === 'all' ? 'All Photos' : GALLERY_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        {visibleGallery.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-600">
            No photos in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleGallery.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPhoto(item)}
                className="group text-left bg-white rounded-xl overflow-hidden border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-500 mb-1">
                    {GALLERY_CATEGORY_LABELS[item.category]}
                  </p>
                  <p className="font-medium text-sm text-slate-900">{item.title}</p>
                  {item.caption && (
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.caption}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Appointment Booking Form */}
      <section id="studio-booking" className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-3xl mx-auto px-6 py-14 md:py-16">
          <div className="mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
              Book a photography session
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Reserve your slot for passport photos, portraits, birthdays, or wedding coverage.
            </p>
          </div>
          <AppointmentForm key={bookingService} settings={settings} defaultService={bookingService} />
        </div>
      </section>
    </div>
  );
}
