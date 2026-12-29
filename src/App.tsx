import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { CableTvView } from './components/CableTvView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ESevaiView } from './components/ESevaiView';
import { HomeView } from './components/HomeView';
import { LightboxModal } from './components/LightboxModal';
import { PhotoStudioView } from './components/PhotoStudioView';
import { PriceListView } from './components/PriceListView';
import { VisitUsView } from './components/VisitUsView';
import {
  buildWhatsappLink,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_SERVICES,
  DEFAULT_SHOP_SETTINGS,
} from './data/defaultCatalog';
import { auth, db } from './lib/firebase';
import type {
  AnnouncementItem,
  GalleryItem,
  PageId,
  ServiceItem,
  ShopSettings,
} from './types';

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'cable_tv', label: 'Cable TV' },
  { id: 'photo_studio', label: 'Photo Studio' },
  { id: 'e_sevai', label: 'E-Sevai' },
  { id: 'prices', label: 'Price List' },
  { id: 'visit', label: 'Visit Us' },
];

export default function App() {
  const [page, setPage] = useState<PageId>('home');
  const [visitTab, setVisitTab] = useState<'book' | 'enquiry' | 'complaint'>('book');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SHOP_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(DEFAULT_ANNOUNCEMENTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadPublicData = useCallback(async () => {
    try {
      const [shopSnap, svcSnap, annSnap, galSnap] = await Promise.all([
        getDoc(doc(db, 'settings', 'shop')).catch(() => null),
        getDocs(query(collection(db, 'services'), where('active', '==', true), limit(100))).catch(
          () => null
        ),
        getDocs(
          query(collection(db, 'announcements'), where('active', '==', true), limit(10))
        ).catch(() => null),
        getDocs(query(collection(db, 'galleryItems'), limit(60))).catch(() => null),
      ]);

      if (shopSnap && shopSnap.exists()) {
        setSettings({
          ...DEFAULT_SHOP_SETTINGS,
          ...(shopSnap.data() as Partial<ShopSettings>),
        });
      }

      if (svcSnap && !svcSnap.empty) {
        const loaded = svcSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        setServices(loaded);
      }

      if (annSnap && !annSnap.empty) {
        const loaded = annSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AnnouncementItem, 'id'>),
        }));
        setAnnouncements(loaded);
      } else if (annSnap && annSnap.empty) {
        setAnnouncements(DEFAULT_ANNOUNCEMENTS);
      }

      if (galSnap && !galSnap.empty) {
        const loaded = galSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<GalleryItem, 'id'>),
        }));
        setGallery(loaded);
      }
    } catch (err) {
      console.error('Failed to load storefront data:', err);
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  const navigate = (targetPage: PageId, scrollTarget?: string) => {
    if (targetPage === 'visit' && scrollTarget === 'book-session') {
      setVisitTab('book');
    }
    setPage(targetPage);
    setMobileMenuOpen(false);

    if (scrollTarget) {
      setTimeout(() => {
        const el = document.getElementById(scrollTarget);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F9FAFB] text-[#111827]">
        {/* Case A Demo Key quota banner (only displayed on quota error event) */}
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {/* Strict 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single wordmark */}
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {settings.shortName}
            </button>

            {/* Zone 2: 5 concise single-line nav links */}
            <nav
              aria-label="Main navigation"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
            >
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    page === item.id
                      ? 'border-[#1E3A8A] text-slate-900'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: 1 primary action (+ mobile hamburger) */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('visit', 'book-session')}
                className="px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book Session
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="md:hidden w-10 h-10 flex items-center justify-center text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <nav
              aria-label="Mobile navigation"
              className="md:hidden border-t border-slate-200 bg-white px-6 py-4 flex flex-col gap-1"
            >
              <button
                type="button"
                onClick={() => navigate('home')}
                className="py-2.5 text-left text-sm font-medium text-slate-800 border-b border-slate-100"
              >
                Home
              </button>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-2.5 text-left text-sm font-medium border-b border-slate-100 ${
                    page === item.id ? 'text-[#1E3A8A]' : 'text-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="py-2.5 text-left text-sm font-medium text-slate-600"
              >
                Admin Dashboard
              </button>
            </nav>
          )}
        </header>

        {/* Active View */}
        <main className="flex-1">
          {page === 'home' && (
            <HomeView
              settings={settings}
              services={services}
              announcements={announcements}
              gallery={gallery}
              onNavigate={navigate}
              onSelectPhoto={setLightboxItem}
            />
          )}
          {page === 'cable_tv' && <CableTvView settings={settings} services={services} />}
          {page === 'photo_studio' && (
            <PhotoStudioView
              settings={settings}
              services={services}
              gallery={gallery}
              onSelectPhoto={setLightboxItem}
            />
          )}
          {page === 'e_sevai' && <ESevaiView settings={settings} services={services} />}
          {page === 'prices' && (
            <PriceListView settings={settings} services={services} onNavigate={navigate} />
          )}
          {page === 'visit' && (
            <VisitUsView key={visitTab} settings={settings} initialTab={visitTab} />
          )}
          {page === 'admin' && (
            <AdminDashboard user={user} authReady={authReady} onDataUpdated={loadPublicData} />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-6 py-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-200">
              <div className="md:col-span-5">
                <p className="font-display text-lg font-bold text-slate-900 mb-2">
                  {settings.businessName}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed mb-3 max-w-sm">
                  {settings.address}
                </p>
                <p className="text-xs text-slate-500">{settings.hours}</p>
              </div>

              <div className="md:col-span-3">
                <p className="text-xs font-semibold text-slate-900 mb-3">Services</p>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('cable_tv')}
                      className="hover:text-slate-900 cursor-pointer"
                    >
                      Cable TV Services
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('photo_studio')}
                      className="hover:text-slate-900 cursor-pointer"
                    >
                      Photo Studio
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('e_sevai')}
                      className="hover:text-slate-900 cursor-pointer"
                    >
                      E-Sevai Services
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigate('prices')}
                      className="hover:text-slate-900 cursor-pointer"
                    >
                      Service Price List
                    </button>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-4">
                <p className="text-xs font-semibold text-slate-900 mb-3">Direct Contact</p>
                <div className="space-y-2.5 text-sm">
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2 text-slate-700 hover:text-[#1E3A8A]"
                  >
                    <Phone className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    {settings.phone}
                  </a>
                  <a
                    href={buildWhatsappLink(
                      settings.whatsapp,
                      `Hello ${settings.ownerName}, I have an enquiry for ${settings.shortName}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-[#15803D] font-medium hover:underline"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Contact on WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
              <p>
                © {new Date().getFullYear()} {settings.businessName}. All rights reserved.
              </p>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="text-slate-600 hover:text-[#1E3A8A] font-medium whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
              >
                Admin Dashboard
              </button>
            </div>
          </div>
        </footer>

        <LightboxModal item={lightboxItem} onClose={() => setLightboxItem(null)} />
      </div>
    </ErrorBoundary>
  );
}
