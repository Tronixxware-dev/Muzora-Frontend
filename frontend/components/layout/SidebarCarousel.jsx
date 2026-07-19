import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import api from '../../lib/api';

export default function SidebarCarousel() {
  const [items, setItems] = useState([]);
  const [index, setIndex] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    Promise.all([
      api.get('/artists?limit=5'),
      api.get('/albums?limit=5'),
    ])
      .then(([ar, al]) => {
        const artistItems = ar.data.artists.map((a) => ({
          type: 'artist',
          id: a._id,
          name: a.name,
          image: a.imageUrl,
          href: `/artists/${a._id}`,
        }));
        const albumItems = al.data.albums.map((a) => ({
          type: 'album',
          id: a._id,
          name: a.title,
          image: a.coverUrl,
          href: `/albums/${a._id}`,
        }));
        const merged = [];
        const max = Math.max(artistItems.length, albumItems.length);
        for (let i = 0; i < max; i++) {
          if (artistItems[i]) merged.push(artistItems[i]);
          if (albumItems[i]) merged.push(albumItems[i]);
        }
        setItems(merged.slice(0, 8));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (items.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, 3500);
    return () => clearInterval(timerRef.current);
  }, [items]);

  if (items.length === 0) return null;

  const current = items[index];

  return (
    <Link
      href={current.href}
      className="relative block rounded-xl overflow-hidden mb-2 group"
      style={{ height: '140px' }}
    >
      <img
        src={current.image || '/placeholder.png'}
        alt={current.name}
        className="w-full h-full object-cover transition-opacity duration-500"
      />
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.1) 60%, transparent 100%)' }}
      />
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <span
          className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full inline-block mb-1"
          style={{ background: 'rgba(34,211,238,0.9)', color: '#000' }}
        >
          {current.type === 'artist' ? 'Artist' : 'Album'}
        </span>
        <p className="text-white text-sm font-bold truncate">{current.name}</p>
      </div>

      {/* Dots */}
      <div className="absolute top-2 right-2 flex gap-1">
        {items.map((_, i) => (
          <span
            key={i}
            style={{
              width: '5px',
              height: '5px',
              borderRadius: '50%',
              background: i === index ? '#22d3ee' : 'rgba(255,255,255,0.4)',
              boxShadow: i === index ? '0 0 6px #22d3ee' : 'none',
              transition: 'background 0.3s',
            }}
          />
        ))}
      </div>
    </Link>
  );
}