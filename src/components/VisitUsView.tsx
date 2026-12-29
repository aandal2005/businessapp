import { useState } from 'react';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsappLink } from '../data/defaultCatalog';
import type { ShopSettings } from '../types';
import { AppointmentForm, ComplaintForm, EnquiryForm } from './CustomerForms';
import { ShopMap } from './ShopMap';

interface VisitUsViewProps {
  settings: ShopSettings;
  initialTab?: 'book' | 'enquiry' | 'complaint';
}

export function VisitUsView({ settings, initialTab = 'book' }: VisitUsViewProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'enquiry' | 'complaint'>(initialTab);

  return (
    <div>
      <section className="max-w-6xl mx-auto px-6 py-12 md:py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs md:text-sm text-slate-600 mb-3">
            Bookings · Enquiries · Directions
          </p>
          <h1 className="font-display text-3xl md:text-5xl font-semibold text-slate-900 tracking-tight headline-balance mb-3">
            Visit us or book online
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Reach {settings.ownerName} directly by phone or WhatsApp, reserve a photography slot,
            submit an enquiry, or get directions to our shop.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Interactive Map & Shop Details */}
          <div className="lg:col-span-5 space-y-6">
            <ShopMap settings={settings} className="h-[340px]" />

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Shop Address</p>
                  <p className="text-sm text-slate-900 leading-relaxed mt-0.5">{settings.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
                <Clock className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Opening Hours</p>
                  <p className="text-sm text-slate-900 mt-0.5">{settings.hours}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
                <Phone className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Phone &amp; Support</p>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="text-sm font-medium text-[#1E3A8A] hover:underline block mt-0.5"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <a
                  href={buildWhatsappLink(
                    settings.whatsapp,
                    `Hello ${settings.ownerName}, I am contacting you from the ${settings.shortName} website.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Forms Tabs */}
          <div id="book-session" className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start w-fit">
              <button
                type="button"
                onClick={() => setActiveTab('book')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'book'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Book Photo Session
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('enquiry')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'enquiry'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Customer Enquiry
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('complaint')}
                className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'complaint'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cable TV Complaint
              </button>
            </div>

            {activeTab === 'book' && <AppointmentForm settings={settings} />}
            {activeTab === 'enquiry' && (
              <EnquiryForm settings={settings} showApplicationNumber={true} />
            )}
            {activeTab === 'complaint' && <ComplaintForm settings={settings} />}
          </div>
        </div>
      </section>
    </div>
  );
}
