import { MessageCircle, Phone } from 'lucide-react';
import { buildWhatsappLink, formatINR, STUDIO_IMAGES } from '../data/defaultCatalog';
import type { ServiceItem, ShopSettings } from '../types';
import { ComplaintForm } from './CustomerForms';
import { SafeImage } from './SafeImage';

interface CableTvViewProps {
  settings: ShopSettings;
  services: ServiceItem[];
}

export function CableTvView({ settings, services }: CableTvViewProps) {
  const cableItems = services.filter((s) => s.category === 'cable_tv');

  return (
    <div>
      {/* Header split */}
      <section className="max-w-6xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs md:text-sm text-slate-600 mb-3">
              Cable TV Services · New Connections · Support
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-semibold text-slate-900 tracking-tight headline-balance mb-4">
              Clear digital Cable TV with local same-day support
            </h1>
            <p className="text-base text-slate-600 leading-relaxed mb-7">
              Choose affordable SD and HD channel packages, request a new set-top box connection,
              renew subscriptions via UPI or cash, and register line complaints directly with our
              team.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#cable-complaint"
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
              >
                Register Complaint
              </a>
              <a
                href={buildWhatsappLink(
                  settings.whatsapp,
                  `Hello ${settings.ownerName}, I need help with my Cable TV recharge / connection.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-800 border border-slate-300 rounded-lg hover:bg-white transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                WhatsApp Support
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-72 lg:h-full min-h-[290px] rounded-2xl overflow-hidden bg-slate-200 border border-slate-200">
              <SafeImage
                src={STUDIO_IMAGES.cableTv}
                alt="Contemporary living room television with digital HD set-top box"
                fallbackTitle="Digital HD Cable TV"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Channel Packages */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-14 md:py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
              Channel packages &amp; new connections
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              All monthly rates are updated directly by our office. Call or visit for custom add-on
              channel selections.
            </p>
          </div>

          {cableItems.length === 0 ? (
            <p className="text-sm text-slate-600 py-8 border-t border-slate-200">
              No Cable TV packages are currently listed. Contact our shop for current plans.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cableItems.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-[#F9FAFB] border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h3 className="font-display text-xl font-semibold text-slate-900">
                        {pkg.name}
                      </h3>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-lg font-medium text-[#1E3A8A]">
                          {formatINR(pkg.price)}
                        </p>
                        <p className="text-xs text-slate-500">{pkg.unit}</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed mb-3">{pkg.description}</p>
                    {pkg.details && (
                      <p className="text-xs text-slate-500 leading-relaxed">{pkg.details}</p>
                    )}
                  </div>
                  <div className="pt-5 mt-5 border-t border-slate-200 flex items-center justify-between gap-3">
                    <a
                      href={buildWhatsappLink(
                        settings.whatsapp,
                        `Hello ${settings.ownerName}, I am interested in the "${pkg.name}" (${formatINR(pkg.price)} ${pkg.unit}).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0"
                    >
                      Request This Pack
                    </a>
                    <a
                      href="#cable-complaint"
                      className="text-xs text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                    >
                      Order Online
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recharge & Subscription Details */}
      <section className="max-w-6xl mx-auto px-6 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="pt-5 border-t border-slate-200">
            <p className="font-mono text-xs text-slate-500 mb-2">01</p>
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
              Recharge &amp; Due Cycle
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Subscriptions run on a 30-day cycle from your activation date. Pay on or before your
              due date to avoid interruption.
            </p>
          </div>
          <div className="pt-5 border-t border-slate-200">
            <p className="font-mono text-xs text-slate-500 mb-2">02</p>
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
              Payment Options
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pay by cash at the shop counter or via UPI using{' '}
              <span className="font-mono text-slate-900">{settings.upiId || settings.phone}</span>{' '}
              and share the screenshot with your box number on WhatsApp.
            </p>
          </div>
          <div className="pt-5 border-t border-slate-200">
            <p className="font-mono text-xs text-slate-500 mb-2">03</p>
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
              Direct Support Desk
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              {settings.hours}
            </p>
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A8A] hover:underline"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              {settings.phone}
            </a>
          </div>
        </div>
      </section>

      {/* Complaint & New Connection Form */}
      <section id="cable-complaint" className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-3xl mx-auto px-6 py-14 md:py-16">
          <div className="mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
              Complaint registration &amp; new connection request
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Report no-signal issues, set-top box faults, missing channels, or request a brand-new
              Cable TV line at your home.
            </p>
          </div>
          <ComplaintForm settings={settings} />
        </div>
      </section>
    </div>
  );
}
