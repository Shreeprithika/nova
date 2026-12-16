import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Badge } from './ui.jsx';

export default function Lightbox({ items = [], index = 0, onClose, onIndex }) {
  const item = items[index];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [index, items.length, onClose, onIndex]);

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-[95] flex flex-col bg-brand-950/95 backdrop-blur" role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-white sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{item.title}</p>
          <p className="text-[11px] text-brand-200/70">{index + 1} of {items.length} · {item.category}</p>
        </div>
        <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close lightbox">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2 pb-4 sm:px-14">
        <button type="button" onClick={() => onIndex((index - 1 + items.length) % items.length)} className="absolute left-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-4" aria-label="Previous item">
          <ChevronLeft className="h-6 w-6" />
        </button>
        {item.type === 'video' ? (
          <video key={item.id} controls autoPlay className="max-h-[75vh] w-full max-w-4xl rounded-xl bg-black" poster={item.thumbnail}>
            <source src={item.url} />
            Your browser cannot play this video.
          </video>
        ) : (
          <img key={item.id} src={item.url} alt={item.title} className="max-h-[75vh] max-w-full rounded-xl object-contain" />
        )}
        <button type="button" onClick={() => onIndex((index + 1) % items.length)} className="absolute right-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-4" aria-label="Next item">
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      <div className="flex justify-center pb-5">
        <Badge tone="accent">{item.category}</Badge>
      </div>
    </div>
  );
}
