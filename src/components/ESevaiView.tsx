import { MessageCircle } from 'lucide-react';
import {
  buildWhatsappLink,
  ESEVAI_DOCUMENT_CHECKLIST,
  formatINR,
  STUDIO_IMAGES,
} from '../data/defaultCatalog';
import type { ServiceItem, ShopSettings } from '../types';
import { EnquiryForm } from './CustomerForms';
import { SafeImage } from './SafeImage';

interface ESevaiViewProps {
  settings: ShopSettings;
  services: ServiceItem[];
}

export function ESevaiView({ settings, services }: ESevaiViewProps) {
  const esevaiServices = services.filter((s) => s.category === 'e_sevai');

  return (
    <div>
      {/* Header split */}
      <section className="max-w-6xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs md:text-sm text-slate-600 mb-3">
              E-Sevai Services · Online Applications · Bill Payments
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-semibold text-slate-900 tracking-tight headline-balance mb-4">
              Guided help for certificates, applications, and bills
            </h1>
            <p className="text-base text-slate-600 leading-relaxed mb-4">
              Get dependable assistance with government certificate filings, PAN cards, online exam
              and scholarship forms, electricity and tax bill payments, and application status checks.
            </p>
            <p className="text-xs text-slate-600 border border-slate-200 bg-white rounded-lg px-3.5 py-2.5 mb-7 leading-relaxed">
              Note: Aadhaar-related services are provided strictly where authorized under applicable
              official guidelines.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#status-enquiry"
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
              >
                Check Application Status
              </a>
              <a
                href={buildWhatsappLink(
                  settings.whatsapp,
                  `Hello ${settings.ownerName}, I have an enquiry about E-Sevai services / required documents.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-800 border border-slate-300 rounded-lg hover:bg-white transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                Ask About Documents
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-72 lg:h-full min-h-[290px] rounded-2xl overflow-hidden bg-slate-200 border border-slate-200">
              <SafeImage
                src={STUDIO_IMAGES.eSevai}
                alt="Clean modern E-Sevai citizen service counter desk with monitor and scanner"
                fallbackTitle="E-Sevai Service Desk"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Services catalog */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-14 md:py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
              Available assistance services
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Service charges shown below apply to filing and counter assistance; statutory
              government portal fees (if any) are payable separately.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {esevaiServices.map((service) => (
              <div
                key={service.id}
                className="bg-[#F9FAFB] border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug">
                      {service.name}
                    </h3>
                    <span className="font-mono text-sm font-medium text-[#1E3A8A] shrink-0">
                      {formatINR(service.price)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{service.unit}</p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-3">{service.description}</p>
                  {service.details && (
                    <p className="text-xs text-slate-500 leading-relaxed">{service.details}</p>
                  )}
                </div>
                <div className="pt-4 mt-4 border-t border-slate-200">
                  <a
                    href={buildWhatsappLink(
                      settings.whatsapp,
                      `Hello ${settings.ownerName}, I need assistance with "${service.name}". What documents should I bring?`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0"
                  >
                    Ask Required Documents
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Documents Checklist */}
      <section className="max-w-6xl mx-auto px-6 py-14 md:py-16">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
            What to bring to the counter
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Carrying original documents helps us scan and complete your application in one visit.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {ESEVAI_DOCUMENT_CHECKLIST.map((group) => (
            <div key={group.title} className="pt-5 border-t border-slate-200">
              <h3 className="font-display text-lg font-semibold text-slate-900 mb-3">
                {group.title}
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-600">
                {group.docs.map((docItem) => (
                  <li key={docItem} className="flex items-start gap-2">
                    <span className="text-slate-400 select-none" aria-hidden="true">
                      –
                    </span>
                    <span>{docItem}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Status Enquiry Form */}
      <section id="status-enquiry" className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-3xl mx-auto px-6 py-14 md:py-16">
          <div className="mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
              Application status &amp; service enquiry
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Share your acknowledgement number or ask which certificates/documents you need before
              visiting the centre.
            </p>
          </div>
          <EnquiryForm
            settings={settings}
            defaultCategory="e_sevai"
            showApplicationNumber={true}
          />
        </div>
      </section>
    </div>
  );
}
