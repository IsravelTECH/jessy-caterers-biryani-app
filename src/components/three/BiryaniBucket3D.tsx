'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Sparkles, Users, Flame } from 'lucide-react';

export function BiryaniBucket3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [14, -14]), {
    stiffness: 160,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-16, 16]), {
    stiffness: 160,
    damping: 18,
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
      className="relative flex h-[410px] w-full items-center justify-center sm:h-[470px] lg:h-[530px]"
    >
      {/* Pulsing Golden & Crimson Festive Spotlight Rings */}
      <motion.div
        animate={{ scale: [0.95, 1.08, 0.95], opacity: [0.45, 0.75, 0.45] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-gradient-to-tr from-[#C80815]/50 via-amber-500/35 to-emerald-600/20 blur-3xl"
      />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute h-[370px] w-[370px] rounded-full border border-dashed border-amber-400/25 sm:h-[435px] sm:w-[435px]"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute h-[405px] w-[405px] rounded-full border border-dotted border-red-400/20 sm:h-[475px] sm:w-[475px]"
      />

      {/* 3D Interactive Floating Real Biryani Bucket */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
        transition={{
          opacity: { duration: 0.7 },
          scale: { duration: 0.7 },
          y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
        }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-[360px] w-[360px] sm:h-[430px] sm:w-[430px] lg:h-[470px] lg:w-[470px]"
      >
        {/* Seamless Soft-Edge Masked Real Bucket Image (No Boxy Frame) */}
        <div
          className="relative h-full w-full overflow-hidden rounded-full"
          style={{
            WebkitMaskImage:
              'radial-gradient(circle at 50% 50%, black 56%, rgba(0,0,0,0.85) 68%, transparent 96%)',
            maskImage:
              'radial-gradient(circle at 50% 50%, black 56%, rgba(0,0,0,0.85) 68%, transparent 96%)',
          }}
        >
          <Image
            src="/images/real-biryani-bucket.jpg"
            alt="Jessy Caterers Royal Christmas Biryani Bucket"
            fill
            priority
            className="object-cover transition-transform duration-700 hover:scale-105"
          />

          {/* Official Jessy Caterers Logo + Name + Chicken & Mutton Directly Inside the Bucket Emblem */}
          <div
            style={{ transform: 'translateZ(25px)' }}
            className="pointer-events-none absolute left-1/2 top-[65%] flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-amber-300/90 bg-gradient-to-b from-[#B30612]/95 to-[#6e0209]/95 p-1.5 text-center shadow-[0_0_24px_rgba(245,196,81,0.55)] sm:h-32 sm:w-32"
          >
            <div className="relative h-9 w-9 overflow-hidden rounded-full border border-amber-300 bg-[#C80815] sm:h-10 sm:w-10">
              <Image
                src="/images/jc-icon.png"
                alt="Jessy Caterers Crest"
                fill
                className="object-cover"
              />
            </div>
            <span className="mt-1 font-serif text-[10px] font-extrabold leading-tight tracking-wide text-white sm:text-[11px]">
              JESSY CATERERS
            </span>
            <span className="mt-0.5 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[7px] font-extrabold uppercase tracking-wider text-amber-300 sm:text-[8px]">
              Chicken &amp; Mutton
            </span>
          </div>

          {/* Volumetric Hot Fog / Steam Rising from Inside the Real Biryani */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <motion.div
              key={i}
              initial={{ y: 30, opacity: 0, scale: 0.6 }}
              animate={{
                y: [10, -95],
                x: [0, i % 2 === 0 ? 18 : -18, i % 2 === 0 ? -8 : 8],
                opacity: [0, 0.42, 0.28, 0],
                scale: [0.6, 1.25, 1.75],
              }}
              transition={{
                duration: 3.6 + (i % 3) * 0.6,
                repeat: Infinity,
                delay: i * 0.65,
                ease: 'easeOut',
              }}
              className="pointer-events-none absolute top-[18%] h-20 w-20 rounded-full bg-amber-50/35 blur-2xl"
              style={{ left: `${28 + i * 8}%` }}
            />
          ))}
        </div>

        {/* Orbiting Golden Sparkle Stars around the Bucket */}
        {[
          { top: '8%', left: '10%', delay: 0 },
          { top: '14%', right: '8%', delay: 0.6 },
          { bottom: '20%', left: '6%', delay: 1.1 },
          { bottom: '24%', right: '6%', delay: 1.6 },
        ].map((pos, idx) => (
          <motion.div
            key={idx}
            style={{ ...pos, transform: 'translateZ(55px)' }}
            animate={{
              scale: [0.7, 1.35, 0.7],
              opacity: [0.45, 1, 0.45],
              rotate: [0, 90, 180],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: pos.delay,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute text-amber-300 drop-shadow-[0_0_8px_#fde047]"
          >
            <Sparkles className="h-4 w-4" />
          </motion.div>
        ))}

        {/* Floating 3D Serves 7-8 Pill */}
        <motion.div
          style={{ transform: 'translateZ(50px)' }}
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-2 top-8 flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-[#0d2818]/90 px-3.5 py-1.5 text-xs font-extrabold text-emerald-300 shadow-xl backdrop-blur-md"
        >
          <Users className="h-3.5 w-3.5" />
          Serves 7–8
        </motion.div>

        {/* Floating Bottom-Center 5-in-1 Feast Pill */}
        <motion.div
          style={{ transform: 'translateZ(40px)' }}
          className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-amber-400/50 bg-[#180708]/95 px-4 py-1.5 text-[11px] font-bold text-amber-200 shadow-2xl backdrop-blur-md"
        >
          <Flame className="h-3.5 w-3.5 text-amber-400" />
          Biryani • Onion Raita • Brinjal Pachadi • Chicken 65 • Bread Halwa
          <Sparkles className="h-3 w-3 text-amber-300" />
        </motion.div>
      </motion.div>
    </div>
  );
}
