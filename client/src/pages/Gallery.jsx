import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Camera, Film, Images, Play } from 'lucide-react';
import { api } from '../lib/api.js';
import Lightbox from '../components/Lightbox.jsx';
import { EmptyState, PageLoader, cx } from '../components/ui.jsx';

export default function Gallery() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All');
  const [items, setItems] = useState([]);
  const [index, setIndex] = useState(-1);

  useEffect(() => {
    api.get('/gallery').then(setData).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!data) return;
    const filtered = category === 'All' ? data.gallery : data.gallery.filter((g) => g.category === category);
    setItems(filtered);
    const itemId = params.get('item');
    if (itemId) {
      const found = filtered.findIndex((g) => g.id === itemId);
      if (found >= 0) setIndex(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, category]);

  const open = (i) => {
    setIndex(i);
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set('item', items[i].id);
      return next;
    }, { replace: true });
  };

  const close = () => {
    setIndex(-1);
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.delete('item');
      return next;
    }, { replace: true });
  };

  if (error) return <div className="container-x py-20 text-center"><h1 className="text-xl font-bold">Gallery unavailable</h1><p className="mt-2 text-sm text-slate-500">{error}</p></div>;
  if (!data) return <PageLoader label="Loading the gallery…" />;

  const counts = { All: data.gallery.length, ...Object.fromEntries(data.categories.map((c) => [c, data.gallery.filter((g) => g.category === c).length])) };

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-x py-10 sm:py-14">
          <p className="eyebrow">Campus life</p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Gallery</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            Moments from the studios, labs, events and graduation. Click any photo or video to open it.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {['All', ...data.categories].map((cat) => (
              <button key={cat} type="button" onClick={() => setCategory(cat)} className={cx('chip', category === cat && 'chip-active')}>
                {cat === 'All' ? <Images className="h-3.5 w-3.5" /> : null}
                {cat}
                <span className={cx('text-[10px] font-bold', category === cat ? 'text-white/70' : 'text-slate-400')}>{counts[cat] || 0}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section pt-8">
        <div className="container-x">
          {items.length === 0 ? (
            <EmptyState icon={Camera} title="No media in this category yet" text="Please check back soon." />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => open(i)}
                  className={cx(
                    'group relative overflow-hidden rounded-xl bg-slate-200 text-left ring-1 ring-slate-200 transition hover:ring-2 hover:ring-brand-500 sm:rounded-2xl',
                    i % 7 === 0 && 'col-span-2 row-span-2'
                  )}
                  aria-label={`Open ${item.type === 'video' ? 'video' : 'photo'}: ${item.title}`}
                >
                  <img
                    src={item.type === 'video' ? item.thumbnail : item.url}
                    alt={item.title}
                    loading="lazy"
                    className={cx('w-full object-cover transition duration-500 group-hover:scale-105', i % 7 === 0 ? 'aspect-square' : 'aspect-[4/3]')}
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/10 to-transparent" aria-hidden="true" />
                  {item.type === 'video' && (
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-brand-900 shadow-lg transition group-hover:scale-110">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 p-3">
                    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-accent-300">
                      {item.type === 'video' ? <Film className="h-3 w-3" /> : <Camera className="h-3 w-3" />} {item.category}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-xs font-semibold text-white sm:text-sm">{item.title}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {index >= 0 && <Lightbox items={items} index={index} onClose={close} onIndex={setIndex} />}
    </>
  );
}
