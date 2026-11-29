import React, { useState } from 'react';
import { AVATAR_OPTIONS } from '../data/catalog';

interface PlayerAvatarProps {
  avatarId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  ringColor?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PlayerAvatarProps['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

function SvgClanAvatar({ id, accent }: { id: string; accent: string }) {
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full">
      <defs>
        <radialGradient id={`grad-${id}`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
          <stop offset="100%" stopColor="#120d21" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="80" height="80" fill={`url(#grad-${id})`} />
      <circle cx="40" cy="40" r="30" fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="1.5" />
      {id === 'shadow_weaver' && (
        <g stroke={accent} strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M40 16 L40 64 M16 40 L64 40 M23 23 L57 57 M57 23 L23 57" strokeOpacity="0.35" strokeWidth="1.2" />
          <path d="M35 34 L22 24 L18 30 M35 40 L20 40 L17 48 M36 46 L24 56 L24 62" />
          <path d="M45 34 L58 24 L62 30 M45 40 L60 40 L63 48 M44 46 L56 56 L56 62" />
          <ellipse cx="40" cy="46" rx="8" ry="11" fill="#18122b" />
          <circle cx="40" cy="33" r="6" fill="#18122b" />
          <circle cx="37.5" cy="32" r="1.5" fill={accent} stroke="none" />
          <circle cx="42.5" cy="32" r="1.5" fill={accent} stroke="none" />
        </g>
      )}
      {id === 'gold_scarab' && (
        <g stroke={accent} strokeWidth="2.2" strokeLinecap="round" fill="none">
          <polygon points="40,15 58,28 58,52 40,65 22,52 22,28" fill="#1c1429" />
          <path d="M40 21 L40 59 M28 33 L52 33 M26 45 L54 45" />
          <circle cx="40" cy="39" r="6" fill={accent} />
        </g>
      )}
      {id === 'ruby_viper' && (
        <g stroke={accent} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M24 54 C24 30, 56 30, 56 54" fill="#21101d" />
          <polygon points="40,20 50,36 40,56 30,36" fill="#2b1224" />
          <circle cx="36" cy="35" r="2" fill={accent} stroke="none" />
          <circle cx="44" cy="35" r="2" fill={accent} stroke="none" />
        </g>
      )}
      {id === 'obsidian_knight' && (
        <g stroke={accent} strokeWidth="2.3" strokeLinecap="round" fill="none">
          <path d="M25 26 L40 18 L55 26 L53 50 L40 62 L27 50 Z" fill="#13192b" />
          <path d="M30 35 L40 39 L50 35" strokeWidth="3" />
          <path d="M40 22 L40 56" strokeOpacity="0.6" />
        </g>
      )}
    </svg>
  );
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  avatarId,
  size = 'md',
  ringColor,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const avatar = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-[#171129] ${SIZE_CLASSES[size]} ${className}`}
      style={{
        boxShadow: ringColor
          ? `0 0 0 2.5px ${ringColor}, 0 4px 12px rgba(0,0,0,0.45)`
          : '0 0 0 1.5px rgba(251, 191, 36, 0.35)',
      }}
    >
      {avatar.type === 'image' && avatar.src && !imgFailed ? (
        <img
          src={avatar.src}
          alt={avatar.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <SvgClanAvatar id={avatar.type === 'svg' ? avatar.id : 'shadow_weaver'} accent={avatar.accentColor} />
      )}
    </div>
  );
};
