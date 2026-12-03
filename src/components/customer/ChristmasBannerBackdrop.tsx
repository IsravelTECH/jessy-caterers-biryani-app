'use client';

import React from 'react';
import { motion } from 'framer-motion';

const TWINKLE_STARS = [
  { top: '10%', left: '8%', size: 16, delay: 0, color: '#fde047' },
  { top: '18%', left: '24%', size: 11, delay: 0.5, color: '#ffffff' },
  { top: '12%', left: '42%', size: 18, delay: 1.1, color: '#fbbf24' },
  { top: '25%', left: '56%', size: 12, delay: 0.3, color: '#ffffff' },
  { top: '8%', left: '72%', size: 20, delay: 0.8, color: '#fde047' },
  { top: '22%', left: '88%', size: 14, delay: 1.4, color: '#ffffff' },
  { top: '42%', left: '14%', size: 10, delay: 0.9, color: '#fbbf24' },
  { top: '38%', left: '48%', size: 14, delay: 1.7, color: '#fde047' },
  { top: '48%', left: '92%', size: 12, delay: 0.4, color: '#ffffff' },
];

const SNOW_FLURRY = [
  { left: '6%', size: 6, duration: 7, delay: 0 },
  { left: '16%', size: 9, duration: 9, delay: 1.2 },
  { left: '28%', size: 5, duration: 6.5, delay: 0.5 },
  { left: '39%', size: 8, duration: 8.5, delay: 2.1 },
  { left: '51%', size: 6, duration: 7.5, delay: 0.8 },
  { left: '63%', size: 10, duration: 10, delay: 1.7 },
  { left: '74%', size: 5, duration: 6.8, delay: 0.3 },
  { left: '85%', size: 8, duration: 8.2, delay: 1.9 },
  { left: '94%', size: 6, duration: 7.2, delay: 1.1 },
];

const BANNER_TREES = [
  { left: '2%', scale: 0.85, delay: 0, opacity: 0.35 },
  { left: '11%', scale: 1.15, delay: 0.4, opacity: 0.48 },
  { left: '21%', scale: 0.72, delay: 0.8, opacity: 0.28 },
  { left: '46%', scale: 0.9, delay: 0.3, opacity: 0.3 },
  { left: '76%', scale: 1.1, delay: 0.6, opacity: 0.42 },
  { left: '88%', scale: 0.8, delay: 1.0, opacity: 0.34 },
];

export function ChristmasBannerBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Festive Aurora Glows */}
      <motion.div
        animate={{
          scale: [1, 1.12, 1],
          opacity: [0.35, 0.55, 0.35],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#C80815]/30 blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1.05, 0.95, 1.05],
          opacity: [0.25, 0.45, 0.25],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute right-0 top-10 h-[420px] w-[420px] rounded-full bg-emerald-700/20 blur-3xl"
      />
      <motion.div
        animate={{ opacity: [0.2, 0.38, 0.2] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-0 left-1/3 h-64 w-96 rounded-full bg-amber-500/15 blur-3xl"
      />

      {/* Shooting Christmas Star */}
      <motion.div
        initial={{ x: '-10%', y: '12%', opacity: 0 }}
        animate={{
          x: ['0%', '115%'],
          y: ['10%', '38%'],
          opacity: [0, 1, 1, 0],
        }}
        transition={{
          duration: 3.2,
          repeat: Infinity,
          repeatDelay: 5.5,
          ease: 'easeOut',
        }}
        className="absolute left-0 top-0 h-0.5 w-28 -rotate-12 bg-gradient-to-r from-transparent via-amber-200 to-white shadow-[0_0_12px_#fde047]"
      />

      {/* Flying Santa Claus & Reindeer Sleigh across Banner Sky */}
      <motion.div
        initial={{ x: '-220px', y: 36 }}
        animate={{
          x: ['-220px', '110vw'],
          y: [38, 16, 44, 20],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute left-0 top-4 z-10 flex items-center gap-1 opacity-85"
      >
        {/* Golden Stardust Trail */}
        <div className="h-1 w-24 rounded-full bg-gradient-to-r from-transparent via-amber-300/60 to-amber-200 blur-[1px]" />
        {/* Santa Sleigh & Reindeer SVG */}
        <svg width="150" height="54" viewBox="0 0 150 54" fill="none">
          {/* Sleigh runners */}
          <path d="M8 44 Q24 50 48 44 L54 38" stroke="#F5C451" strokeWidth="2.5" strokeLinecap="round" />
          {/* Red Sleigh Body */}
          <path d="M12 28 L46 28 L52 38 L14 40 Z" fill="#C80815" stroke="#F5C451" strokeWidth="1.5" />
          {/* Gift sack */}
          <circle cx="22" cy="24" r="7" fill="#15803d" />
          {/* Santa in Sleigh */}
          <circle cx="36" cy="22" r="5.5" fill="#fed7aa" />
          <path d="M30 19 Q36 10 42 19 Z" fill="#C80815" />
          <circle cx="42" cy="15" r="2" fill="#ffffff" />
          <path d="M32 25 Q36 30 40 25" fill="#ffffff" />
          {/* Reins */}
          <path d="M46 28 L108 30" stroke="#F5C451" strokeWidth="1" strokeDasharray="3 2" />
          {/* Reindeer 1 */}
          <ellipse cx="86" cy="34" rx="10" ry="5" fill="#92400e" />
          <circle cx="96" cy="28" r="4" fill="#92400e" />
          <circle cx="100" cy="28" r="1.8" fill="#ef4444" />
          <path d="M95 24 L93 18 M97 24 L100 18" stroke="#fde047" strokeWidth="1.5" />
          {/* Reindeer 2 (Rudolph) */}
          <ellipse cx="122" cy="32" rx="10" ry="5" fill="#78350f" />
          <circle cx="132" cy="26" r="4" fill="#78350f" />
          <circle cx="136" cy="26" r="2.2" fill="#ef4444" />
          <path d="M131 22 L129 16 M133 22 L136 16" stroke="#fde047" strokeWidth="1.5" />
        </svg>
      </motion.div>

      {/* Twinkling 4-Point Stars */}
      {TWINKLE_STARS.map((star, idx) => (
        <motion.div
          key={idx}
          style={{ top: star.top, left: star.left }}
          animate={{
            scale: [0.7, 1.25, 0.7],
            opacity: [0.35, 1, 0.35],
            rotate: [0, 45, 0],
          }}
          transition={{
            duration: 2.8,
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

      {/* Drifting Banner Snow Flurry */}
      {SNOW_FLURRY.map((flake, i) => (
        <motion.div
          key={i}
          style={{ left: flake.left, width: flake.size, height: flake.size }}
          initial={{ y: -20, opacity: 0 }}
          animate={{
            y: ['0%', '620px'],
            x: [0, i % 2 === 0 ? 22 : -22, 0],
            opacity: [0, 0.85, 0.85, 0],
            rotate: [0, 360],
          }}
          transition={{
            duration: flake.duration,
            repeat: Infinity,
            delay: flake.delay,
            ease: 'linear',
          }}
          className="absolute top-0 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
        />
      ))}

      {/* Swaying Christmas Pine Tree Silhouettes Along Banner Bottom */}
      <div className="absolute inset-x-0 bottom-0 h-44 overflow-hidden">
        {BANNER_TREES.map((tree, idx) => (
          <motion.div
            key={idx}
            style={{ left: tree.left, opacity: tree.opacity }}
            animate={{ rotate: [-1.5, 1.5, -1.5] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              delay: tree.delay,
              ease: 'easeInOut',
            }}
            className="origin-bottom absolute bottom-0"
          >
            <svg
              width={110 * tree.scale}
              height={150 * tree.scale}
              viewBox="0 0 110 150"
              fill="none"
            >
              {/* Star on top */}
              <circle cx="55" cy="10" r="4" fill="#FDE047" />
              {/* Pine tiers */}
              <polygon points="55,14 28,55 82,55" fill="#15803d" />
              <polygon points="55,38 20,88 90,88" fill="#166534" />
              <polygon points="55,66 10,128 100,128" fill="#14532d" />
              {/* Trunk */}
              <rect x="47" y="128" width="16" height="22" fill="#451a03" />
              {/* Glowing ornaments */}
              <circle cx="46" cy="50" r="3" fill="#ef4444" />
              <circle cx="66" cy="76" r="3.5" fill="#fbbf24" />
              <circle cx="38" cy="106" r="3.5" fill="#ef4444" />
              <circle cx="72" cy="112" r="3" fill="#fde047" />
            </svg>
          </motion.div>
        ))}
        {/* Soft snowy ground mist */}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#110707] via-[#110707]/60 to-transparent" />
      </div>
    </div>
  );
}
