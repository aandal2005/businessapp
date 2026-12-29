import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsappLink, formatINR } from '../data/defaultCatalog';
import {
  CATEGORY_LABELS,
  type PageId,
  type ServiceCategory,
  type ServiceItem,
  type ShopSettings,
} from '../types';

interface PriceListViewProps {
  settings: ShopSettings;
  services: ServiceItem[];
  onNavigate: (page: PageId, scrollTarget?: string) => void;
}

export function PriceListView({ settings, services, onNavigate }: PriceListViewProps) {
  const [filter, setFilter] = useState<'all' | ServiceCategory>('all');

  const filtered =
    filter === 'all' ? services : services.filter((item) => item.category === filter);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 md:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs md:text-sm text-slate-600 mb-3">
            Transparent Rates · Updated by Shop Owner
          </p>
          <h1 className="font-display text-3xl md:text-5xl font-semibold text-slate-900 tracking-tight headline-balance mb-3">
            Service price list
          </h1>
          <p className="text-sm md:text-base text-slate-600 leading-relaxed">
            Standard prices across Photo Studio, Cable TV packages, and E-Sevai services. Custom
            wedding quotes and multi-set orders can be confirmed over phone or WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start md:self-auto">
          {(['all', 'photo_studio', 'cable_tv', 'e_sevai'] as const).map((cat) => (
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
              {cat === 'all' ? 'All Services' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3.5 px-5">Service</th>
                <th className="py-3.5 px-5 hidden md:table-cell">Category</th>
                <th className="py-3.5 px-5 hidden lg:table-cell">Notes</th>
                <th className="py-3.5 px-5 text-right">Price</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 px-5 text-center text-slate-500">
                    No services found for this category.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-5 align-top">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5 md:hidden">
                        {CATEGORY_LABELS[item.category]}
                      </p>
                      <p className="text-xs text-slate-600 mt-1 max-w-md lg:hidden">
                        {item.description}
                      </p>
                    </td>
                    <td className="py-4 px-5 align-top hidden md:table-cell text-xs text-slate-600 whitespace-nowrap">
                      {CATEGORY_LABELS[item.category]}
                    </td>
                    <td className="py-4 px-5 align-top hidden lg:table-cell text-xs text-slate-600 max-w-sm">
                      <p>{item.description}</p>
                      {item.details && <p className="text-slate-500 mt-0.5">{item.details}</p>}
                    </td>
                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      <p className="font-mono font-medium text-slate-900">
                        {formatINR(item.price)}
                      </p>
                      <p className="text-xs text-slate-500">{item.unit}</p>
                    </td>
                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      {item.category === 'photo_studio' ? (
                        <button
                          type="button"
                          onClick={() => onNavigate('visit', 'book-session')}
                          className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          Book
                        </button>
                      ) : (
                        <a
                          href={buildWhatsappLink(
                            settings.whatsapp,
                            `Hello ${settings.ownerName}, I would like to enquire about "${item.name}" (${formatINR(item.price)} ${item.unit}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-[#1E3A8A] hover:underline"
                        >
                          Enquire
                        </a>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200 pt-6">
        <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
          Statutory government fees for E-Sevai certificates and custom album page additions for
          weddings are confirmed at the counter before processing.
        </p>
        <a
          href={buildWhatsappLink(
            settings.whatsapp,
            `Hello ${settings.ownerName}, please share the latest quote for my requirement.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
          Request Custom Quote
        </a>
      </div>
    </div>
  );
}
