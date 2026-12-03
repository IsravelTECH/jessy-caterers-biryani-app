'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Sparkles, Users, Flame } from 'lucide-react';

export function BiryaniBucket3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [12, -12]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-14, 14]), {
    stiffness: 180,
    damping: 20,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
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
      className="relative flex h-[400px] w-full items-center justify-center sm:h-[460px] lg:h-[520px]"
    >
      {/* Ambient Festive Crimson & Gold Glow */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.8, 0.55] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-gradient-to-tr from-[#C80815]/45 via-amber-500/30 to-emerald-600/20 blur-3xl"
      />

      {/* 3D Interactive Floating Real Biryani Bucket Card */}
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="relative h-[350px] w-[350px] sm:h-[420px] sm:w-[420px] lg:h-[460px] lg:w-[460px]"
      >
        {/* Main Real Food Photography Bucket */}
        <div className="relative h-full w-full overflow-hidden rounded-[2.2rem] border-2 border-amber-400/45 shadow-[0_30px_80px_rgba(0,0,0,0.85),0_0_45px_rgba(200,8,21,0.35)]">
          <Image
            src="/images/real-biryani-bucket.jpg"
            alt="Jessy Caterers Royal Christmas Biryani Bucket"
            fill
            priority
            className="object-cover transition-transform duration-500 hover:scale-105"
          />

          {/* Subtle vignette so edges blend into dark theme */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110707]/85 via-transparent to-[#110707]/20" />

          {/* Rising Animated Steam Shimmer over Biryani */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              initial={{ y: 40, opacity: 0, scale: 0.7 }}
              animate={{
                y: [-10, -75],
                x: [0, i % 2 === 0 ? 12 : -12, 0],
                opacity: [0, 0.35, 0],
                scale: [0.7, 1.3],
              }}
              transition={{
                duration: 3.2,
                repeat: Infinity,
                delay: i * 1.05,
                ease: 'easeOut',
              }}
              className="pointer-events-none absolute top-14 h-16 w-16 rounded-full bg-white/30 blur-xl"
              style={{ left: `${32 + i * 16}%` }}
            />
          ))}
        </div>

        {/* Floating 3D Jessy Caterers Logo Badge (Top-Left Popout) */}
        <motion.div
          style={{ transform: 'translateZ(45px)' }}
          animate={{ rotate: [-2, 2, -2] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-3 -top-3 flex items-center gap-2 rounded-2xl border border-amber-400/60 bg-[#1a0708]/90 px-3 py-2 shadow-2xl backdrop-blur-md sm:-left-5"
        >
          <div className="relative h-8 w-8 overflow-hidden rounded-lg border border-amber-300 bg-[#C80815]">
            <Image
              src="/images/jc-icon.png"
              alt="Jessy Caterers Logo"
              fill
              className="object-cover"
            />
          </div>
          <div className="text-left">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Jessy Caterers
            </span>
            <span className="block text-xs font-extrabold text-white">
              Chicken &amp; Mutton
            </span>
          </div>
        </motion.div>

        {/* Floating 3D Serves 7-8 Badge (Top-Right Popout) */}
        <motion.div
          style={{ transform: 'translateZ(50px)' }}
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-3 top-6 flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-[#0d2818]/90 px-3.5 py-1.5 text-xs font-extrabold text-emerald-300 shadow-xl backdrop-blur-md sm:-right-5"
        >
          <Users className="h-3.5 w-3.5" />
          Serves 7–8
        </motion.div>

        {/* Floating Bottom-Center 4-in-1 Feast Pill */}
        <motion.div
          style={{ transform: 'translateZ(40px)' }}
          className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-amber-400/50 bg-[#180708]/95 px-4 py-1.5 text-[11px] font-bold text-amber-200 shadow-2xl backdrop-blur-md"
        >
          <Flame className="h-3.5 w-3.5 text-amber-400" />
          Biryani • Onion Raita • Brinjal Pachadi • Chicken 65 • Bread Halwa
          <Sparkles className="h-3 w-3 text-amber-300" />
        </motion.div>
      </motion.div>
    </div>
  );
}
