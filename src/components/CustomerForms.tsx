import { useState, type FormEvent } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { buildWhatsappLink, generateRefCode } from '../data/defaultCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { ISSUE_TYPE_LABELS, type ComplaintIssueType, type ShopSettings } from '../types';

const PHONE_REGEX = /^[+0-9\-\s()]{7,20}$/;
const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

const PHOTO_SERVICE_OPTIONS = [
  'Passport-Size Photos',
  'Wedding Photography & Video',
  'Birthday & Family Events',
  'Photo Editing & Restoration',
  'Photo Printing & Albums',
  'Family Portrait Session',
];

const TIME_SLOTS = [
  '9:30 AM – 11:00 AM',
  '11:00 AM – 1:00 PM',
  '2:30 PM – 4:30 PM',
  '4:30 PM – 6:30 PM',
  '6:30 PM – 8:00 PM',
];

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface AppointmentFormProps {
  settings: ShopSettings;
  defaultService?: string;
}

export function AppointmentForm({ settings, defaultService }: AppointmentFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState(defaultService || PHOTO_SERVICE_OPTIONS[0]);
  const [preferredDate, setPreferredDate] = useState(getTodayIso());
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = customerName.trim().slice(0, 100);
    const cleanPhone = phone.trim().slice(0, 20);
    const cleanService = serviceType.trim().slice(0, 100);
    const cleanNotes = notes.trim().slice(0, 600);

    if (cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!PHONE_REGEX.test(cleanPhone)) {
      setError('Please enter a valid phone number (7–20 digits).');
      return;
    }
    if (!DATE_REGEX.test(preferredDate)) {
      setError('Please select a valid appointment date.');
      return;
    }

    const referenceCode = generateRefCode('APT');
    const docId = `apt-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    setSubmitting(true);

    try {
      await setDoc(doc(db, 'appointments', docId), {
        referenceCode,
        customerName: cleanName,
        phone: cleanPhone,
        serviceType: cleanService,
        preferredDate,
        preferredSlot: preferredSlot.slice(0, 60),
        notes: cleanNotes,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setConfirmedRef(referenceCode);
      setCustomerName('');
      setPhone('');
      setNotes('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `appointments/${docId}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    const waText = `Hello ${settings.ownerName}, I booked a photography session on the website. Reference: ${confirmedRef} (${serviceType}, ${preferredDate}, ${preferredSlot}).`;
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="flex items-start gap-3 mb-4">
          <CheckCircle2 className="w-6 h-6 text-[#1E3A8A] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-display text-xl font-semibold text-slate-900">
              Booking request received
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Your appointment request has been saved. Our studio will confirm by phone or WhatsApp.
            </p>
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 mb-6 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-600">Booking Reference</span>
          <span className="font-mono text-sm font-medium text-slate-900">{confirmedRef}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsappLink(settings.whatsapp, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Share on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setConfirmedRef(null)}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Another Session
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="apt-name" className="block text-sm font-medium text-slate-800 mb-1.5">
            Full Name
          </label>
          <input
            id="apt-name"
            type="text"
            required
            maxLength={100}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g., Karthik Sundaram"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          />
        </div>
        <div>
          <label htmlFor="apt-phone" className="block text-sm font-medium text-slate-800 mb-1.5">
            Phone Number
          </label>
          <input
            id="apt-phone"
            type="tel"
            required
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g., 98400 12345"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="apt-service" className="block text-sm font-medium text-slate-800 mb-1.5">
          Photography Service
        </label>
        <select
          id="apt-service"
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
        >
          {PHOTO_SERVICE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="apt-date" className="block text-sm font-medium text-slate-800 mb-1.5">
            Preferred Date
          </label>
          <input
            id="apt-date"
            type="date"
            required
            min={getTodayIso()}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          />
        </div>
        <div>
          <label htmlFor="apt-slot" className="block text-sm font-medium text-slate-800 mb-1.5">
            Preferred Time Slot
          </label>
          <select
            id="apt-slot"
            value={preferredSlot}
            onChange={(e) => setPreferredSlot(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="apt-notes" className="block text-sm font-medium text-slate-800 mb-1.5">
          Event Venue or Notes (Optional)
        </label>
        <textarea
          id="apt-notes"
          rows={3}
          maxLength={600}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Number of copies, wedding venue, outdoor request, or album preference"
          className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
        />
      </div>

      {error && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full md:w-auto px-6 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {submitting ? 'Booking...' : 'Confirm Appointment Request'}
      </button>
    </form>
  );
}

interface EnquiryFormProps {
  settings: ShopSettings;
  defaultCategory?: 'photo_studio' | 'cable_tv' | 'e_sevai' | 'general';
  heading?: string;
  showApplicationNumber?: boolean;
}

export function EnquiryForm({
  settings,
  defaultCategory = 'general',
  heading,
  showApplicationNumber = false,
}: EnquiryFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<'photo_studio' | 'cable_tv' | 'e_sevai' | 'general'>(
    defaultCategory
  );
  const [requirement, setRequirement] = useState('');
  const [applicationNumber, setApplicationNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = customerName.trim().slice(0, 100);
    const cleanPhone = phone.trim().slice(0, 20);
    const cleanReq = requirement.trim().slice(0, 800);
    const cleanAppNo = applicationNumber.trim().slice(0, 80);

    if (cleanName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!PHONE_REGEX.test(cleanPhone)) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (cleanReq.length < 3) {
      setError('Please describe what service or assistance you need.');
      return;
    }

    const referenceCode = generateRefCode('ENQ');
    const docId = `enq-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    setSubmitting(true);

    try {
      await setDoc(doc(db, 'enquiries', docId), {
        referenceCode,
        customerName: cleanName,
        phone: cleanPhone,
        category,
        requirement: cleanReq,
        applicationNumber: cleanAppNo,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setConfirmedRef(referenceCode);
      setCustomerName('');
      setPhone('');
      setRequirement('');
      setApplicationNumber('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `enquiries/${docId}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    const waText = `Hello ${settings.ownerName}, I submitted an enquiry (${confirmedRef}) regarding ${category.replace('_', ' ')}.`;
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="flex items-start gap-3 mb-4">
          <CheckCircle2 className="w-6 h-6 text-[#1E3A8A] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-display text-xl font-semibold text-slate-900">Enquiry submitted</h3>
            <p className="text-sm text-slate-600 mt-1">
              Thank you for contacting us. We will call or message you back shortly.
            </p>
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 mb-6 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-600">Enquiry Reference</span>
          <span className="font-mono text-sm font-medium text-slate-900">{confirmedRef}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsappLink(settings.whatsapp, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Follow Up on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setConfirmedRef(null)}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-5">
      {heading && (
        <h3 className="font-display text-xl font-semibold text-slate-900">{heading}</h3>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`enq-name-${defaultCategory}`} className="block text-sm font-medium text-slate-800 mb-1.5">
            Your Name
          </label>
          <input
            id={`enq-name-${defaultCategory}`}
            type="text"
            required
            maxLength={100}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g., Meenakshi R."
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          />
        </div>
        <div>
          <label htmlFor={`enq-phone-${defaultCategory}`} className="block text-sm font-medium text-slate-800 mb-1.5">
            Phone Number
          </label>
          <input
            id={`enq-phone-${defaultCategory}`}
            type="tel"
            required
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g., 98400 12345"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          />
        </div>
      </div>

      <div>
        <label htmlFor={`enq-cat-${defaultCategory}`} className="block text-sm font-medium text-slate-800 mb-1.5">
          Service Category
        </label>
        <select
          id={`enq-cat-${defaultCategory}`}
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as 'photo_studio' | 'cable_tv' | 'e_sevai' | 'general')
          }
          className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
        >
          <option value="photo_studio">Photo Studio</option>
          <option value="cable_tv">Cable TV</option>
          <option value="e_sevai">E-Sevai Services</option>
          <option value="general">General Enquiry</option>
        </select>
      </div>

      {(showApplicationNumber || category === 'e_sevai') && (
        <div>
          <label htmlFor={`enq-appno-${defaultCategory}`} className="block text-sm font-medium text-slate-800 mb-1.5">
            Application / Acknowledgement Number (Optional)
          </label>
          <input
            id={`enq-appno-${defaultCategory}`}
            type="text"
            maxLength={80}
            value={applicationNumber}
            onChange={(e) => setApplicationNumber(e.target.value)}
            placeholder="e.g., TN-1234567890 for status check"
            className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          />
        </div>
      )}

      <div>
        <label htmlFor={`enq-req-${defaultCategory}`} className="block text-sm font-medium text-slate-800 mb-1.5">
          Service Requirement
        </label>
        <textarea
          id={`enq-req-${defaultCategory}`}
          rows={3}
          required
          maxLength={800}
          value={requirement}
          onChange={(e) => setRequirement(e.target.value)}
          placeholder="Tell us what you need (e.g., wedding quote, community certificate, new HD connection, bill payment)"
          className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
        />
      </div>

      {error && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full md:w-auto px-6 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {submitting ? 'Submitting...' : 'Submit Enquiry'}
      </button>
    </form>
  );
}

interface ComplaintFormProps {
  settings: ShopSettings;
  defaultIssue?: ComplaintIssueType;
}

export function ComplaintForm({ settings, defaultIssue = 'no_signal' }: ComplaintFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [boxNumber, setBoxNumber] = useState('');
  const [address, setAddress] = useState('');
  const [issueType, setIssueType] = useState<ComplaintIssueType>(defaultIssue);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = customerName.trim().slice(0, 100);
    const cleanPhone = phone.trim().slice(0, 20);
    const cleanBox = boxNumber.trim().slice(0, 60);
    const cleanAddress = address.trim().slice(0, 250);
    const cleanDesc = description.trim().slice(0, 600);

    if (cleanName.length < 2) {
      setError('Please enter the subscriber name.');
      return;
    }
    if (!PHONE_REGEX.test(cleanPhone)) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (cleanDesc.length < 3) {
      setError('Please describe the Cable TV issue or connection request.');
      return;
    }

    const referenceCode = generateRefCode('CTV');
    const docId = `cmp-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    setSubmitting(true);

    try {
      await setDoc(doc(db, 'complaints', docId), {
        referenceCode,
        customerName: cleanName,
        phone: cleanPhone,
        boxNumber: cleanBox,
        address: cleanAddress,
        issueType,
        description: cleanDesc,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setConfirmedRef(referenceCode);
      setCustomerName('');
      setPhone('');
      setBoxNumber('');
      setAddress('');
      setDescription('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `complaints/${docId}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    const waText = `Hello ${settings.ownerName}, I registered a Cable TV complaint/request. Ref: ${confirmedRef} (${ISSUE_TYPE_LABELS[issueType]}).`;
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="flex items-start gap-3 mb-4">
          <CheckCircle2 className="w-6 h-6 text-[#1E3A8A] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-display text-xl font-semibold text-slate-900">
              Complaint registered
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Our technician will review your request and contact you on the phone number provided.
            </p>
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 mb-6 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-600">Ticket Reference</span>
          <span className="font-mono text-sm font-medium text-slate-900">{confirmedRef}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsappLink(settings.whatsapp, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Send Ticket via WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setConfirmedRef(null)}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Register Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cmp-name" className="block text-sm font-medium text-slate-800 mb-1.5">
            Subscriber Name
          </label>
          <input
            id="cmp-name"
            type="text"
            required
            maxLength={100}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g., Senthil Kumar"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          />
        </div>
        <div>
          <label htmlFor="cmp-phone" className="block text-sm font-medium text-slate-800 mb-1.5">
            Mobile Number
          </label>
          <input
            id="cmp-phone"
            type="tel"
            required
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g., 98400 12345"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cmp-issue" className="block text-sm font-medium text-slate-800 mb-1.5">
            Request / Issue Type
          </label>
          <select
            id="cmp-issue"
            value={issueType}
            onChange={(e) => setIssueType(e.target.value as ComplaintIssueType)}
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          >
            {(Object.keys(ISSUE_TYPE_LABELS) as ComplaintIssueType[]).map((key) => (
              <option key={key} value={key}>
                {ISSUE_TYPE_LABELS[key]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cmp-box" className="block text-sm font-medium text-slate-800 mb-1.5">
            Set-Top Box / VC Number (Optional)
          </label>
          <input
            id="cmp-box"
            type="text"
            maxLength={60}
            value={boxNumber}
            onChange={(e) => setBoxNumber(e.target.value)}
            placeholder="e.g., STB-004512"
            className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="cmp-address" className="block text-sm font-medium text-slate-800 mb-1.5">
          Street / Door Address (Optional)
        </label>
        <input
          id="cmp-address"
          type="text"
          maxLength={250}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Door number, street name, landmark"
          className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
        />
      </div>

      <div>
        <label htmlFor="cmp-desc" className="block text-sm font-medium text-slate-800 mb-1.5">
          Details
        </label>
        <textarea
          id="cmp-desc"
          rows={3}
          required
          maxLength={600}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the signal problem, error message on TV, or preferred installation time"
          className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
        />
      </div>

      {error && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full md:w-auto px-6 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {submitting ? 'Submitting...' : 'Register Complaint / Request'}
      </button>
    </form>
  );
}
