'use client';

import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Users } from 'lucide-react';

export function BiryaniBucket3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), {
    stiffness: 160,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), {
    stiffness: 160,
    damping: 20,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 1200 }}
      className="relative flex h-[360px] w-full items-center justify-center sm:h-[430px] lg:h-[480px]"
    >
      {/* Ambient Festive Glow behind Video */}
      <motion.div
        animate={{ scale: [0.96, 1.06, 0.96], opacity: [0.45, 0.72, 0.45] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-gradient-to-tr from-[#C80815]/45 via-amber-500/30 to-emerald-600/20 blur-3xl"
      />

      {/* 3D Tilt Floating Video Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full w-full max-w-[540px] overflow-hidden rounded-3xl border-2 border-amber-400/45 bg-black shadow-[0_25px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(200,8,21,0.3)]"
      >
        <video
          src="/images/gemini_generated_video_8a56f98a.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover"
        />

        {/* Subtle Edge Vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

        {/* Serves 7-8 Pill */}
        <motion.div
          style={{ transform: 'translateZ(30px)' }}
          className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-[#0d2818]/90 px-3.5 py-1.5 text-xs font-extrabold text-emerald-300 shadow-xl backdrop-blur-md"
        >
          <Users className="h-3.5 w-3.5" />
          Serves 7–8
        </motion.div>
      </motion.div>
    </div>
  );
}
