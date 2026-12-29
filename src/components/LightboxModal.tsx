import { useEffect } from 'react';
import { X } from 'lucide-react';
import { GALLERY_CATEGORY_LABELS, type GalleryItem } from '../types';
import { SafeImage } from './SafeImage';

interface LightboxModalProps {
  item: GalleryItem | null;
  onClose: () => void;
}

export function LightboxModal({ item, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo preview"
        className="absolute top-4 right-4 md:top-6 md:right-6 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </button>

      <div
        className="max-w-4xl w-full bg-slate-900 rounded-xl overflow-hidden border border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-[4/3] md:aspect-[16/10] w-full bg-slate-950">
          <SafeImage
            src={item.imageUrl}
            alt={item.title}
            fallbackTitle={item.title}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-t border-slate-800">
          <div>
            <p className="text-xs text-slate-400 mb-1">
              {GALLERY_CATEGORY_LABELS[item.category]}
            </p>
            <h3 className="font-display text-xl font-semibold text-white">{item.title}</h3>
            {item.caption && (
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">{item.caption}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="self-start md:self-center px-4 py-2 text-xs font-medium text-white border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
