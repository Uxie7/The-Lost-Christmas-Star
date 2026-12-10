import React from 'react';
import { GameItem } from '../types/game';

interface ItemIconProps {
  item: GameItem;
  size?: number;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ item, size = 28 }) => {
  const { symbol, iconColor, accentColor } = item;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {symbol === 'star' && (
        <>
          <path
            d="M12 2L14.9 8.6L22 9.3L16.6 14L18.2 21L12 17.3L5.8 21L7.4 14L2 9.3L9.1 8.6L12 2Z"
            fill={iconColor}
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </>
      )}
      {symbol === 'cookie' && (
        <>
          <path
            d="M12 3L14.6 8.8L21 9.5L16.2 13.8L17.6 20L12 16.8L6.4 20L7.8 13.8L3 9.5L9.4 8.8L12 3Z"
            fill={iconColor}
            stroke={accentColor}
            strokeWidth="1.4"
          />
          <circle cx="12" cy="12" r="2" fill={accentColor} />
        </>
      )}
      {symbol === 'berry' && (
        <>
          <circle cx="9.5" cy="14" r="4.5" fill={iconColor} />
          <circle cx="15" cy="13" r="4" fill={iconColor} stroke={accentColor} strokeWidth="1" />
          <path d="M12 9C12 6.5 14 5 16 4" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {symbol === 'mug' && (
        <>
          <rect x="5" y="8" width="11" height="11" rx="2" fill={iconColor} stroke={accentColor} strokeWidth="1.4" />
          <path d="M16 10H18.5C19.6 10 20.5 10.9 20.5 12V14C20.5 15.1 19.6 16 18.5 16H16" stroke={accentColor} strokeWidth="1.6" />
          <path d="M8 5C8 4 9 3 9 2M12 5C12 4 13 3 13 2" stroke="#eef0ff" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {symbol === 'fish' && (
        <>
          <path
            d="M3 12C6 7.5 12.5 7 17 11L21 8V16L17 13C12.5 17 6 16.5 3 12Z"
            fill={iconColor}
            stroke={accentColor}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="8" cy="11.5" r="1.2" fill="#181933" />
        </>
      )}
      {symbol === 'bell' && (
        <>
          <path
            d="M12 4C8.7 4 6 6.7 6 10V15L4 17H20L18 15V10C18 6.7 15.3 4 12 4Z"
            fill={iconColor}
            stroke={accentColor}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="19.5" r="1.8" fill={accentColor} />
        </>
      )}
      {symbol === 'gear' && (
        <>
          <circle cx="12" cy="12" r="5" fill={iconColor} stroke={accentColor} strokeWidth="2" />
          <path
            d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7.1 7.1M16.9 16.9L19.1 19.1M19.1 4.9L16.9 7.1M7.1 16.9L4.9 19.1"
            stroke={iconColor}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2" fill="#181933" />
        </>
      )}
      {symbol === 'scarf' && (
        <>
          <rect x="4" y="6" width="16" height="5" rx="2" fill={iconColor} stroke={accentColor} strokeWidth="1.3" />
          <rect x="13" y="9" width="5" height="11" rx="1.5" fill={iconColor} stroke={accentColor} strokeWidth="1.3" />
        </>
      )}
      {symbol === 'lantern' && (
        <>
          <path d="M9 5H15L16.5 8H7.5L9 5Z" fill="#475569" />
          <rect x="7" y="8" width="10" height="10" rx="1.5" fill={iconColor} stroke={accentColor} strokeWidth="1.4" />
          <rect x="10" y="10.5" width="4" height="5" fill="#fffbeb" />
          <path d="M9.5 5C9.5 3.5 10.6 2.5 12 2.5C13.4 2.5 14.5 3.5 14.5 5" stroke={accentColor} strokeWidth="1.4" />
        </>
      )}
      {symbol === 'crystal' && (
        <polygon
          points="12,2 19,9 12,22 5,9"
          fill={iconColor}
          stroke={accentColor}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {symbol === 'letter' && (
        <>
          <rect x="3" y="6" width="18" height="12" rx="1.5" fill={iconColor} stroke="#78350f" strokeWidth="1.3" />
          <path d="M3 7L12 13L21 7" stroke={accentColor} strokeWidth="1.5" />
        </>
      )}
      {symbol === 'feather' && (
        <path
          d="M19 4C13 4 7 9 5 19C12 18 18 13 19 4Z"
          fill={iconColor}
          stroke={accentColor}
          strokeWidth="1.4"
        />
      )}
    </svg>
  );
};
