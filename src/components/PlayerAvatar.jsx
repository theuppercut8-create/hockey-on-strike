import React, { useEffect, useState } from 'react';

const photoCache = new Map();

export default function PlayerAvatar({ player, size = 'md', className = '' }) {
  const [photo, setPhoto] = useState(photoCache.get(player.wikiTitle) || null);

  useEffect(() => {
    let active = true;
    if (!player.wikiTitle) return undefined;
    if (photoCache.has(player.wikiTitle)) {
      setPhoto(photoCache.get(player.wikiTitle));
      return undefined;
    }

    fetch(`/api/player-wiki?title=${encodeURIComponent(player.wikiTitle)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.thumbnail) {
          photoCache.set(player.wikiTitle, data.thumbnail);
          if (active) setPhoto(data.thumbnail);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [player.wikiTitle]);

  const sizeMap = {
    sm: 'h-12 w-12 text-lg',
    md: 'h-16 w-16 text-xl',
    lg: 'h-24 w-24 text-3xl',
    xl: 'h-32 w-32 sm:h-40 sm:w-40 text-5xl',
  };

  const initials = player.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-xl border border-white/15 shadow-lg ${sizeMap[size] || sizeMap.md} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${player.accent || '#C8161D'} 0%, #090D16 100%)`,
      }}
    >
      {photo ? (
        <img
          src={photo}
          alt={player.name}
          loading="lazy"
          className="h-full w-full object-cover object-top"
          onError={() => setPhoto(null)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center font-display font-extrabold italic text-white/95">
          <span>#{player.jersey || initials}</span>
        </div>
      )}
      <span className="absolute bottom-1 right-1 rounded bg-obsidian-950/85 px-1 text-[10px] leading-tight">
        {player.flag}
      </span>
    </div>
  );
}
