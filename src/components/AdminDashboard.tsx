import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { LogOut, MessageCircle, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import {
  buildWhatsappLink,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_SERVICES,
  DEFAULT_SHOP_SETTINGS,
  formatINR,
  sanitizeDocId,
} from '../data/defaultCatalog';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ADMIN_EMAIL,
  CATEGORY_LABELS,
  GALLERY_CATEGORY_LABELS,
  ISSUE_TYPE_LABELS,
  type AnnouncementCategory,
  type AnnouncementItem,
  type AppointmentRecord,
  type AppointmentStatus,
  type ComplaintRecord,
  type ComplaintStatus,
  type EnquiryRecord,
  type EnquiryStatus,
  type GalleryCategory,
  type GalleryItem,
  type ServiceCategory,
  type ServiceItem,
  type ShopSettings,
} from '../types';

type AdminTab =
  | 'services'
  | 'announcements'
  | 'appointments'
  | 'enquiries'
  | 'complaints'
  | 'gallery'
  | 'settings';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  onDataUpdated: () => Promise<void>;
}

export function AdminDashboard({ user, authReady, onDataUpdated }: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('services');
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  // Admin data collections
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [shopForm, setShopForm] = useState<ShopSettings>(DEFAULT_SHOP_SETTINGS);

  // Add/Edit Service state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [svcName, setSvcName] = useState('');
  const [svcCat, setSvcCat] = useState<ServiceCategory>('photo_studio');
  const [svcPrice, setSvcPrice] = useState('');
  const [svcUnit, setSvcUnit] = useState('per service');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcDetails, setSvcDetails] = useState('');
  const [svcOrder, setSvcOrder] = useState('10');
  const [svcActive, setSvcActive] = useState(true);

  // Add Announcement state
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annCat, setAnnCat] = useState<AnnouncementCategory>('general');

  // Add Gallery state
  const [galTitle, setGalTitle] = useState('');
  const [galCat, setGalCat] = useState<GalleryCategory>('wedding');
  const [galUrl, setGalUrl] = useState('');
  const [galCaption, setGalCaption] = useState('');

  const isAuthorizedAdmin =
    Boolean(user) &&
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const loadAllAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setBusy(true);
    try {
      const [svcSnap, annSnap, aptSnap, enqSnap, cmpSnap, galSnap] = await Promise.all([
        getDocs(query(collection(db, 'services'), orderBy('sortOrder', 'asc'), limit(100))),
        getDocs(query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'appointments'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'complaints'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'galleryItems'), orderBy('createdAt', 'desc'), limit(60))),
      ]);

      setServices(svcSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) })));
      setAnnouncements(
        annSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementItem, 'id'>) }))
      );
      setAppointments(
        aptSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppointmentRecord, 'id'>) }))
      );
      setEnquiries(
        enqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryRecord, 'id'>) }))
      );
      setComplaints(
        cmpSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ComplaintRecord, 'id'>) }))
      );
      setGallery(galSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) })));

      const settingsSnap = await getDocs(query(collection(db, 'settings'), limit(5)));
      const shopDoc = settingsSnap.docs.find((d) => d.id === 'shop');
      if (shopDoc) {
        setShopForm({ ...DEFAULT_SHOP_SETTINGS, ...(shopDoc.data() as Partial<ShopSettings>) });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_dashboard_load');
    } finally {
      setBusy(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (authReady && isAuthorizedAdmin) {
      void loadAllAdminData();
    }
  }, [authReady, isAuthorizedAdmin, loadAllAdminData]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  const handleSeedStarterCatalog = async () => {
    setBusy(true);
    try {
      const batch = writeBatch(db);
      for (const item of DEFAULT_SERVICES) {
        batch.set(doc(db, 'services', item.id), {
          name: item.name,
          category: item.category,
          price: item.price,
          unit: item.unit,
          description: item.description,
          details: item.details || '',
          active: item.active,
          sortOrder: item.sortOrder,
          updatedAt: serverTimestamp(),
        });
      }
      for (const ann of DEFAULT_ANNOUNCEMENTS) {
        batch.set(doc(db, 'announcements', ann.id), {
          title: ann.title,
          message: ann.message,
          category: ann.category,
          active: ann.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const g of DEFAULT_GALLERY_ITEMS) {
        batch.set(doc(db, 'galleryItems', g.id), {
          title: g.title,
          category: g.category,
          imageUrl: g.imageUrl,
          caption: g.caption,
          featured: g.featured,
          createdAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'settings', 'shop'), {
        ...DEFAULT_SHOP_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await loadAllAdminData();
      await onDataUpdated();
      flashNotice('Starter services, gallery, announcement, and shop settings saved to database.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'starter_catalog_seed');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(svcPrice);
    const numericOrder = Number(svcOrder);
    if (!svcName.trim() || !Number.isFinite(numericPrice) || numericPrice < 0) return;

    const id = editingServiceId || sanitizeDocId(`${svcCat}-${svcName}-${Date.now().toString(36)}`);
    setBusy(true);
    try {
      const payload = {
        name: svcName.trim().slice(0, 120),
        category: svcCat,
        price: numericPrice,
        unit: svcUnit.trim().slice(0, 40) || 'per service',
        description: svcDesc.trim().slice(0, 400),
        details: svcDetails.trim().slice(0, 600),
        active: svcActive,
        sortOrder: Number.isFinite(numericOrder) ? Math.max(0, Math.min(10000, numericOrder)) : 10,
        updatedAt: serverTimestamp(),
      };
      if (editingServiceId) {
        await updateDoc(doc(db, 'services', id), payload);
        flashNotice('Service updated.');
      } else {
        await setDoc(doc(db, 'services', id), payload);
        flashNotice('Service added.');
      }
      setEditingServiceId(null);
      setSvcName('');
      setSvcPrice('');
      setSvcUnit('per service');
      setSvcDesc('');
      setSvcDetails('');
      setSvcOrder('10');
      setSvcActive(true);
      await loadAllAdminData();
      await onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `services/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const startEditService = (item: ServiceItem) => {
    setEditingServiceId(item.id);
    setSvcName(item.name);
    setSvcCat(item.category);
    setSvcPrice(String(item.price));
    setSvcUnit(item.unit);
    setSvcDesc(item.description);
    setSvcDetails(item.details || '');
    setSvcOrder(String(item.sortOrder));
    setSvcActive(item.active);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteService = async (id: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'services', id));
      await loadAllAdminData();
      await onDataUpdated();
      flashNotice('Service deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleServiceActive = async (item: ServiceItem) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'services', item.id), {
        active: !item.active,
        updatedAt: serverTimestamp(),
      });
      await loadAllAdminData();
      await onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `services/${item.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAddAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    if (annTitle.trim().length < 2 || annMessage.trim().length < 2) return;
    const id = `ann-${Date.now()}`;
    setBusy(true);
    try {
      await setDoc(doc(db, 'announcements', id), {
        title: annTitle.trim().slice(0, 120),
        message: annMessage.trim().slice(0, 500),
        category: annCat,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAnnTitle('');
      setAnnMessage('');
      await loadAllAdminData();
      await onDataUpdated();
      flashNotice('Announcement published.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `announcements/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAnnouncement = async (item: AnnouncementItem) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'announcements', item.id), {
        active: !item.active,
        updatedAt: serverTimestamp(),
      });
      await loadAllAdminData();
      await onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `announcements/${item.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'announcements', id));
      await loadAllAdminData();
      await onDataUpdated();
      flashNotice('Announcement removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `announcements/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateAppointmentStatus = async (id: string, status: AppointmentStatus) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'appointments', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      await loadAllAdminData();
      flashNotice(`Booking marked ${status}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `appointments/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'enquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      await loadAllAdminData();
      flashNotice(`Enquiry marked ${status.replace('_', ' ')}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateComplaintStatus = async (id: string, status: ComplaintStatus) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'complaints', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      await loadAllAdminData();
      flashNotice(`Complaint marked ${status}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `complaints/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAddGalleryItem = async (e: FormEvent) => {
    e.preventDefault();
    const url = galUrl.trim();
    if (!url.startsWith('https://') && !url.startsWith('/src/assets/images/')) {
      flashNotice('Image URL must start with https://');
      return;
    }
    const id = `gal-${Date.now()}`;
    setBusy(true);
    try {
      await setDoc(doc(db, 'galleryItems', id), {
        title: galTitle.trim().slice(0, 100),
        category: galCat,
        imageUrl: url.slice(0, 500),
        caption: galCaption.trim().slice(0, 300),
        featured: true,
        createdAt: serverTimestamp(),
      });
      setGalTitle('');
      setGalUrl('');
      setGalCaption('');
      await loadAllAdminData();
      await onDataUpdated();
      flashNotice('Gallery photo added.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `galleryItems/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'galleryItems', id));
      await loadAllAdminData();
      await onDataUpdated();
      flashNotice('Gallery photo removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `galleryItems/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveShopSettings = async (e: FormEvent) => {
    e.preventDefault();
    const lat = Number(shopForm.latitude);
    const lng = Number(shopForm.longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      flashNotice('Please enter valid latitude (-90 to 90) and longitude (-180 to 180).');
      return;
    }
    setBusy(true);
    try {
      await setDoc(doc(db, 'settings', 'shop'), {
        businessName: shopForm.businessName.trim().slice(0, 120),
        shortName: shopForm.shortName.trim().slice(0, 40),
        ownerName: shopForm.ownerName.trim().slice(0, 80),
        tagline: shopForm.tagline.trim().slice(0, 180),
        phone: shopForm.phone.trim().slice(0, 20),
        whatsapp: shopForm.whatsapp.replace(/[^0-9]/g, '').slice(0, 18),
        email: shopForm.email.trim().slice(0, 160),
        address: shopForm.address.trim().slice(0, 300),
        hours: shopForm.hours.trim().slice(0, 160),
        latitude: lat,
        longitude: lng,
        upiId: shopForm.upiId.trim().slice(0, 100),
        updatedAt: serverTimestamp(),
      });
      await onDataUpdated();
      flashNotice('Shop details and map location updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/shop');
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center text-sm text-slate-600">
        Checking account status...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-6 py-20">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <ShieldCheck className="w-8 h-8 text-[#1E3A8A] mx-auto mb-4" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold text-slate-900 mb-2">
            Owner Admin Sign In
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Sign in with the shop owner Google account to update prices, services, announcements,
            bookings, enquiries, and Cable TV complaints.
          </p>
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
          {authError && <p className="text-xs text-red-700 mt-4">{authError}</p>}
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="max-w-md mx-auto px-6 py-20">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-slate-900 mb-2">
            Access restricted
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Signed in as <span className="font-medium text-slate-900">{user.email}</span>. Only the
            authorized shop owner account can access the Admin Dashboard.
          </p>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 md:py-14">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
        <div>
          <p className="text-xs text-slate-500 mb-1">Signed in as {user.email}</p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 tracking-tight">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {services.length === 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSeedStarterCatalog}
              className="px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load Starter Catalog
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void loadAllAdminData()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-6 px-4 py-3 text-sm text-[#1E3A8A] bg-blue-50 border border-blue-200 rounded-lg">
          {notice}
        </div>
      )}

      {/* Summary Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Services &amp; Packages</p>
          <p className="font-mono text-2xl font-medium text-slate-900 mt-1">{services.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Pending Bookings</p>
          <p className="font-mono text-2xl font-medium text-slate-900 mt-1">
            {appointments.filter((a) => a.status === 'pending').length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">New Enquiries</p>
          <p className="font-mono text-2xl font-medium text-slate-900 mt-1">
            {enquiries.filter((e) => e.status === 'new').length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Open Complaints</p>
          <p className="font-mono text-2xl font-medium text-slate-900 mt-1">
            {complaints.filter((c) => c.status === 'open').length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 mb-8">
        {(
          [
            ['services', 'Services & Prices'],
            ['announcements', 'Announcements'],
            ['appointments', 'Bookings'],
            ['enquiries', 'Enquiries'],
            ['complaints', 'Complaints'],
            ['gallery', 'Gallery'],
            ['settings', 'Shop Settings'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* SERVICES TAB */}
      {tab === 'services' && (
        <div className="space-y-8">
          <form
            onSubmit={handleSaveService}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                {editingServiceId ? 'Edit Service / Package' : 'Add Service / Package'}
              </h2>
              {editingServiceId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingServiceId(null);
                    setSvcName('');
                    setSvcPrice('');
                    setSvcDesc('');
                    setSvcDetails('');
                  }}
                  className="text-xs text-slate-600 hover:underline cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={svcName}
                  onChange={(e) => setSvcName(e.target.value)}
                  placeholder="e.g., Family Entertainment HD"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select
                  value={svcCat}
                  onChange={(e) => setSvcCat(e.target.value as ServiceCategory)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="photo_studio">Photo Studio</option>
                  <option value="cable_tv">Cable TV</option>
                  <option value="e_sevai">E-Sevai</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Price (₹)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={svcPrice}
                  onChange={(e) => setSvcPrice(e.target.value)}
                  placeholder="290"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Unit</label>
                <input
                  type="text"
                  maxLength={40}
                  value={svcUnit}
                  onChange={(e) => setSvcUnit(e.target.value)}
                  placeholder="per month / set of 8"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Sort Order</label>
                <input
                  type="number"
                  min={0}
                  value={svcOrder}
                  onChange={(e) => setSvcOrder(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700 pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={svcActive}
                  onChange={(e) => setSvcActive(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Visible on website
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  required
                  maxLength={400}
                  value={svcDesc}
                  onChange={(e) => setSvcDesc(e.target.value)}
                  placeholder="Short description shown to customers"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Extra Details (Optional)
                </label>
                <input
                  type="text"
                  maxLength={600}
                  value={svcDetails}
                  onChange={(e) => setSvcDetails(e.target.value)}
                  placeholder="Turnaround time, channel count, or documents"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {editingServiceId ? 'Save Changes' : 'Add Service'}
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Price</th>
                    <th className="py-3 px-4">Visibility</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {services.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">{item.unit}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {CATEGORY_LABELS[item.category]}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-900">
                        {formatINR(item.price)}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => void handleToggleServiceActive(item)}
                          className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                        >
                          {item.active ? 'Shown' : 'Hidden'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => startEditService(item)}
                          className="text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteService(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="text-xs text-red-700 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {services.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 px-4 text-center text-slate-500">
                        No services in database yet. Click &ldquo;Load Starter Catalog&rdquo; above or add your first item.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ANNOUNCEMENTS TAB */}
      {tab === 'announcements' && (
        <div className="space-y-8">
          <form
            onSubmit={handleAddAnnouncement}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Post a shop announcement
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g., Festive Wedding Package Offer"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select
                  value={annCat}
                  onChange={(e) => setAnnCat(e.target.value as AnnouncementCategory)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="general">General</option>
                  <option value="photo_studio">Photo Studio</option>
                  <option value="cable_tv">Cable TV</option>
                  <option value="e_sevai">E-Sevai</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
              <textarea
                rows={2}
                required
                maxLength={500}
                value={annMessage}
                onChange={(e) => setAnnMessage(e.target.value)}
                placeholder="Announcement message displayed at the top of the home page"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              Publish Announcement
            </button>
          </form>

          <div className="space-y-3">
            {announcements.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">
                    {item.category.replace('_', ' ')} · {item.active ? 'Active' : 'Hidden'}
                  </p>
                  <h3 className="font-medium text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{item.message}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleToggleAnnouncement(item)}
                    className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    {item.active ? 'Hide' : 'Show'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteAnnouncement(item.id)}
                    className="text-xs text-red-700 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* APPOINTMENTS TAB */}
      {tab === 'appointments' && (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              No photography session bookings yet.
            </div>
          ) : (
            appointments.map((apt) => (
              <div
                key={apt.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 font-mono">
                    {apt.referenceCode} · {apt.preferredDate} · {apt.preferredSlot}
                  </p>
                  <h3 className="font-medium text-slate-900">
                    {apt.customerName} — {apt.serviceType}
                  </h3>
                  <p className="text-sm text-slate-600">{apt.phone}</p>
                  {apt.notes && <p className="text-xs text-slate-500">{apt.notes}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={apt.status}
                    onChange={(e) =>
                      void handleUpdateAppointmentStatus(apt.id, e.target.value as AppointmentStatus)
                    }
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <a
                    href={buildWhatsappLink(
                      apt.phone.replace(/[^0-9]/g, '').length === 10
                        ? `91${apt.phone.replace(/[^0-9]/g, '')}`
                        : apt.phone,
                      `Hello ${apt.customerName}, regarding your booking ${apt.referenceCode} for ${apt.serviceType} on ${apt.preferredDate}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#15803D] border border-green-200 bg-green-50 rounded-lg hover:bg-green-100"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ENQUIRIES TAB */}
      {tab === 'enquiries' && (
        <div className="space-y-4">
          {enquiries.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              No customer enquiries yet.
            </div>
          ) : (
            enquiries.map((enq) => (
              <div
                key={enq.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 font-mono">
                    {enq.referenceCode} · {enq.category.replace('_', ' ')}
                    {enq.applicationNumber ? ` · App #${enq.applicationNumber}` : ''}
                  </p>
                  <h3 className="font-medium text-slate-900">
                    {enq.customerName} ({enq.phone})
                  </h3>
                  <p className="text-sm text-slate-600">{enq.requirement}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={enq.status}
                    onChange={(e) =>
                      void handleUpdateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                    }
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <a
                    href={buildWhatsappLink(
                      enq.phone.replace(/[^0-9]/g, '').length === 10
                        ? `91${enq.phone.replace(/[^0-9]/g, '')}`
                        : enq.phone,
                      `Hello ${enq.customerName}, regarding your enquiry ${enq.referenceCode} at Raja Studio.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#15803D] border border-green-200 bg-green-50 rounded-lg hover:bg-green-100"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* COMPLAINTS TAB */}
      {tab === 'complaints' && (
        <div className="space-y-4">
          {complaints.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              No Cable TV complaints or connection requests yet.
            </div>
          ) : (
            complaints.map((cmp) => (
              <div
                key={cmp.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 font-mono">
                    {cmp.referenceCode} · {ISSUE_TYPE_LABELS[cmp.issueType]}
                    {cmp.boxNumber ? ` · Box ${cmp.boxNumber}` : ''}
                  </p>
                  <h3 className="font-medium text-slate-900">
                    {cmp.customerName} ({cmp.phone})
                  </h3>
                  <p className="text-sm text-slate-600">{cmp.description}</p>
                  {cmp.address && <p className="text-xs text-slate-500">{cmp.address}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={cmp.status}
                    onChange={(e) =>
                      void handleUpdateComplaintStatus(cmp.id, e.target.value as ComplaintStatus)
                    }
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="open">Open</option>
                    <option value="assigned">Assigned</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <a
                    href={buildWhatsappLink(
                      cmp.phone.replace(/[^0-9]/g, '').length === 10
                        ? `91${cmp.phone.replace(/[^0-9]/g, '')}`
                        : cmp.phone,
                      `Hello ${cmp.customerName}, regarding your Cable TV ticket ${cmp.referenceCode}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#15803D] border border-green-200 bg-green-50 rounded-lg hover:bg-green-100"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* GALLERY TAB */}
      {tab === 'gallery' && (
        <div className="space-y-8">
          <form
            onSubmit={handleAddGalleryItem}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-slate-900">Add gallery photo</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Photo Title</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  placeholder="e.g., Temple Wedding Portrait"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select
                  value={galCat}
                  onChange={(e) => setGalCat(e.target.value as GalleryCategory)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="wedding">Weddings</option>
                  <option value="birthday">Birthdays</option>
                  <option value="studio">Studio</option>
                  <option value="prints">Prints &amp; Albums</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Image URL (HTTPS)
              </label>
              <input
                type="url"
                required
                maxLength={500}
                value={galUrl}
                onChange={(e) => setGalUrl(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Caption</label>
              <input
                type="text"
                maxLength={300}
                value={galCaption}
                onChange={(e) => setGalCaption(e.target.value)}
                placeholder="Short description of the event or print finish"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              Add Photo
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {GALLERY_CATEGORY_LABELS[item.category]}
                    </p>
                    <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteGalleryItem(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SHOP SETTINGS TAB */}
      {tab === 'settings' && (
        <form
          onSubmit={handleSaveShopSettings}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 max-w-3xl"
        >
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Shop details &amp; Google Map coordinates
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Update your phone number, WhatsApp number (with country code, e.g., 919840012345),
              address, opening hours, and exact shop latitude/longitude.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Business Name</label>
              <input
                type="text"
                required
                value={shopForm.businessName}
                onChange={(e) => setShopForm({ ...shopForm, businessName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Owner Name</label>
              <input
                type="text"
                required
                value={shopForm.ownerName}
                onChange={(e) => setShopForm({ ...shopForm, ownerName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                required
                value={shopForm.phone}
                onChange={(e) => setShopForm({ ...shopForm, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                WhatsApp Digits (with 91)
              </label>
              <input
                type="text"
                required
                value={shopForm.whatsapp}
                onChange={(e) => setShopForm({ ...shopForm, whatsapp: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Address</label>
            <input
              type="text"
              required
              value={shopForm.address}
              onChange={(e) => setShopForm({ ...shopForm, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Opening Hours</label>
              <input
                type="text"
                required
                value={shopForm.hours}
                onChange={(e) => setShopForm({ ...shopForm, hours: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">UPI ID (for Cable TV)</label>
              <input
                type="text"
                value={shopForm.upiId}
                onChange={(e) => setShopForm({ ...shopForm, upiId: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Map Latitude</label>
              <input
                type="number"
                step="any"
                required
                value={shopForm.latitude}
                onChange={(e) => setShopForm({ ...shopForm, latitude: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Map Longitude</label>
              <input
                type="number"
                step="any"
                required
                value={shopForm.longitude}
                onChange={(e) => setShopForm({ ...shopForm, longitude: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="px-6 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
          >
            Save Shop Settings
          </button>
        </form>
      )}
    </div>
  );
}
