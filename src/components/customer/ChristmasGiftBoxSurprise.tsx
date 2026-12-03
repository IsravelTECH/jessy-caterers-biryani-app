'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, ShoppingBag, Users, Sparkles } from 'lucide-react';

export function ChristmasGiftBoxSurprise() {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenGift = () => {
    setIsOpen(true);
    confetti({
      particleCount: 95,
      spread: 75,
      origin: { x: 0.85, y: 0.8 },
      colors: ['#C80815', '#D4AF37', '#FFFFFF', '#16A34A'],
    });
  };

  return (
    <>
      {/* Floating Interactive Gift Box Button */}
      <motion.button
        type="button"
        onClick={handleOpenGift}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.8, type: 'spring', stiffness: 220 }}
        whileHover={{ scale: 1.08, rotate: [-2, 2, -2, 0] }}
        whileTap={{ scale: 0.94 }}
        aria-label="Open Christmas Biryani Gift Box"
        className="fixed bottom-5 right-5 z-40 group flex flex-col items-center focus:outline-none"
      >
        <span className="mb-1.5 rounded-full border border-amber-400/50 bg-[#1a0708]/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 shadow-lg backdrop-blur-md">
          Tap Gift Box!
        </span>

        {/* Animated Wrapped Gift Box SVG */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/50 bg-gradient-to-br from-[#C80815] to-[#7f040c] shadow-[0_12px_30px_rgba(200,8,21,0.55)]"
        >
          {/* Gold Vertical & Horizontal Ribbons */}
          <div className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500" />
          <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500" />
          {/* Bow on Top */}
          <div className="absolute -top-2.5 left-1/2 flex -translate-x-1/2 items-center gap-0.5">
            <span className="h-3.5 w-4 -rotate-12 rounded-full border-2 border-amber-300 bg-amber-400/90" />
            <span className="h-3.5 w-4 rotate-12 rounded-full border-2 border-amber-300 bg-amber-400/90" />
          </div>
          {/* Mini JC Badge */}
          <div className="relative z-10 h-7 w-7 overflow-hidden rounded-full border border-amber-300 bg-[#C80815] shadow">
            <Image
              src="/images/jc-icon.png"
              alt="Jessy Caterers"
              fill
              className="object-cover"
            />
          </div>
        </motion.div>
      </motion.button>

      {/* Opened Gift Reveal Modal showing Biryani Bucket + Jessy Caterers Logo */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.6, y: 40, rotateX: 25, opacity: 0 }}
              animate={{ scale: 1, y: 0, rotateX: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 240, damping: 20 }}
              className="glass-card relative w-full max-w-md overflow-hidden rounded-3xl p-6 text-center sm:p-8"
            >
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close gift reveal"
                className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-amber-100 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Christmas Gift Unwrapped!
              </div>

              {/* Stylized 3D Branded Biryani Bucket Showcase with Jessy Caterers Logo */}
              <motion.div
                initial={{ y: 24, scale: 0.85 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ delay: 0.12, type: 'spring', stiffness: 200 }}
                className="relative mx-auto my-6 flex w-60 flex-col items-center"
              >
                {/* Handle */}
                <div className="h-10 w-44 rounded-t-full border-4 border-b-0 border-amber-400" />
                {/* Biryani Top Mound */}
                <div className="-mt-1 h-7 w-48 rounded-t-full border-b-4 border-amber-400 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 shadow-inner" />
                {/* Crimson Bucket Body with Official Logo */}
                <div
                  className="relative flex w-48 flex-col items-center justify-center rounded-b-3xl border-x-2 border-b-4 border-amber-400 bg-gradient-to-b from-[#D10A18] via-[#B30612] to-[#7A030B] px-4 py-5 shadow-2xl"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 88% 100%, 12% 100%)' }}
                >
                  <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-amber-300 bg-[#C80815] shadow-lg">
                    <Image
                      src="/images/jc-icon.png"
                      alt="Jessy Caterers Official Logo"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-2 font-serif text-base font-extrabold tracking-wide text-white">
                    JESSY CATERERS
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                    Chicken &amp; Mutton Biryani
                  </p>
                </div>
              </motion.div>

              <h3 className="font-serif text-2xl font-bold text-white">
                Your Royal Christmas Feast!
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-amber-100/80">
                Includes <strong>Signature Biryani, Onion Raita, Brinjal Pachadi, Chicken 65 &amp; Bread Halwa</strong>.
              </p>

              <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300">
                <Users className="h-3.5 w-3.5" /> 1 Bucket Serves 7–8 Members
              </div>

              <a
                href="#order-section"
                onClick={() => setIsOpen(false)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#C80815] via-[#E11D48] to-amber-600 py-3.5 text-sm font-extrabold text-white shadow-xl transition hover:brightness-110"
              >
                <ShoppingBag className="h-4 w-4" />
                Order This Bucket Now
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
