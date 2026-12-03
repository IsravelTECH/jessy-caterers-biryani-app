'use client';

import React from 'react';
import { motion } from 'framer-motion';

const LIGHT_COLORS = [
  '#ef4444', // Crimson Red
  '#fbbf24', // Warm Gold
  '#22c55e', // Christmas Pine Green
  '#ffffff', // Snow White
  '#f97316', // Amber
];

export function ChristmasLights() {
  const bulbs = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    color: LIGHT_COLORS[i % LIGHT_COLORS.length],
    delay: (i % 5) * 0.25,
  }));

  return (
    <div
      className="pointer-events-none relative z-20 flex w-full items-start justify-between overflow-hidden border-b border-amber-500/15 bg-black/25 px-2 py-1.5"
      aria-hidden="true"
    >
      {bulbs.map((b) => (
        <motion.div
          key={b.id}
          animate={{
            opacity: [0.4, 1, 0.4],
            scale: [0.9, 1.15, 0.9],
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            delay: b.delay,
            ease: 'easeInOut',
          }}
          className="h-2.5 w-2.5 rounded-full"
          style={{
            backgroundColor: b.color,
            boxShadow: `0 0 10px ${b.color}, 0 0 18px ${b.color}`,
          }}
        />
      ))}
    </div>
  );
}
