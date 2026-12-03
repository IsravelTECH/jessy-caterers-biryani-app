'use client';

import React from 'react';
import { motion } from 'framer-motion';

const PAGE_STARS = [
  { top: '14%', left: '5%', size: 14, delay: 0, color: '#fde047' },
  { top: '26%', left: '93%', size: 16, delay: 0.6, color: '#fbbf24' },
  { top: '44%', left: '3%', size: 12, delay: 1.1, color: '#ffffff' },
  { top: '58%', left: '95%', size: 15, delay: 0.4, color: '#fde047' },
  { top: '72%', left: '6%', size: 13, delay: 1.5, color: '#fbbf24' },
  { top: '84%', left: '92%', size: 14, delay: 0.8, color: '#ffffff' },
  { top: '91%', left: '14%', size: 11, delay: 0.3, color: '#fde047' },
];

export function FullPageChristmasDecor() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Full-Page Twinkling Christmas Stars */}
      {PAGE_STARS.map((star, idx) => (
        <motion.div
          key={idx}
          style={{ top: star.top, left: star.left }}
          animate={{
            scale: [0.75, 1.25, 0.75],
            opacity: [0.25, 0.9, 0.25],
            rotate: [0, 35, 0],
          }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            delay: star.delay,
            ease: 'easeInOut',
          }}
          className="absolute"
        >
          <svg
            width={star.size}
            height={star.size}
            viewBox="0 0 24 24"
            fill={star.color}
            style={{ filter: `drop-shadow(0 0 6px ${star.color})` }}
          >
            <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
          </svg>
        </motion.div>
      ))}

      {/* Bottom-Left Decorated Christmas Tree */}
      <motion.div
        animate={{ rotate: [-1.2, 1.2, -1.2] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="origin-bottom absolute bottom-0 left-2 opacity-50 sm:left-6"
      >
        <svg width="115" height="145" viewBox="0 0 120 150" fill="none">
          <circle cx="60" cy="10" r="4.5" fill="#FDE047" />
          <polygon points="60,15 32,56 88,56" fill="#15803d" />
          <polygon points="60,38 22,90 98,90" fill="#166534" />
          <polygon points="60,68 12,130 108,130" fill="#14532d" />
          <rect x="52" y="130" width="16" height="20" fill="#451a03" />
          <circle cx="48" cy="52" r="3" fill="#ef4444" />
          <circle cx="72" cy="80" r="3.5" fill="#fbbf24" />
          <circle cx="40" cy="110" r="3.5" fill="#ef4444" />
          <circle cx="76" cy="112" r="3" fill="#fde047" />
        </svg>
      </motion.div>

      {/* Bottom-Right Decorated Christmas Tree (Next to Gift Box) */}
      <motion.div
        animate={{ rotate: [1, -1, 1] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="origin-bottom absolute bottom-0 right-24 hidden opacity-45 md:block"
      >
        <svg width="95" height="125" viewBox="0 0 110 150" fill="none">
          <circle cx="55" cy="10" r="4" fill="#FDE047" />
          <polygon points="55,14 28,55 82,55" fill="#15803d" />
          <polygon points="55,38 20,88 90,88" fill="#166534" />
          <polygon points="55,66 10,128 100,128" fill="#14532d" />
          <rect x="47" y="128" width="16" height="22" fill="#451a03" />
          <circle cx="64" cy="76" r="3" fill="#fbbf24" />
          <circle cx="40" cy="105" r="3" fill="#ef4444" />
        </svg>
      </motion.div>

      {/* Cheerful Waving Santa Claus (Full Customer Page Companion) */}
      <motion.div
        animate={{ y: [0, -8, 0], rotate: [-2, 2, -2] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-2 left-28 hidden opacity-65 sm:block lg:left-32"
      >
        <svg width="86" height="106" viewBox="0 0 90 110" fill="none">
          <rect x="28" y="92" width="13" height="10" rx="3" fill="#1c1917" />
          <rect x="49" y="92" width="13" height="10" rx="3" fill="#1c1917" />
          <path d="M24 54 Q45 48 66 54 L70 92 L20 92 Z" fill="#C80815" />
          <rect x="20" y="86" width="50" height="7" rx="3.5" fill="#ffffff" />
          <rect x="22" y="72" width="46" height="6" fill="#1c1917" />
          <rect x="39" y="70" width="12" height="10" rx="2" stroke="#F5C451" strokeWidth="2.5" fill="none" />
          <motion.g
            animate={{ rotate: [0, -18, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '24px 58px' }}
          >
            <path d="M24 58 L8 42" stroke="#C80815" strokeWidth="10" strokeLinecap="round" />
            <circle cx="7" cy="40" r="5.5" fill="#ffffff" />
          </motion.g>
          <path d="M66 58 L78 72" stroke="#C80815" strokeWidth="10" strokeLinecap="round" />
          <circle cx="79" cy="73" r="5" fill="#ffffff" />
          <circle cx="45" cy="36" r="14" fill="#fed7aa" />
          <circle cx="40" cy="33" r="1.8" fill="#1c1917" />
          <circle cx="50" cy="33" r="1.8" fill="#1c1917" />
          <circle cx="45" cy="37" r="2.5" fill="#f87171" />
          <path d="M31 39 Q45 60 59 39 Q55 54 45 55 Q35 54 31 39 Z" fill="#ffffff" />
          <path d="M30 28 Q45 6 62 28 Z" fill="#C80815" />
          <rect x="29" y="25" width="32" height="6" rx="3" fill="#ffffff" />
          <circle cx="62" cy="18" r="4.5" fill="#ffffff" />
        </svg>
      </motion.div>
    </div>
  );
}
