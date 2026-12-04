'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, ShoppingBag, Users, Gift, Sparkles } from 'lucide-react';

export function ChristmasGiftBoxSurprise() {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenGift = () => {
    setIsOpen(true);
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { x: 0.85, y: 0.8 },
      colors: ['#C80815', '#D4AF37', '#FFFFFF', '#16A34A'],
    });
  };

  return (
    <>
      {/* Floating Luxury Christmas Gift Box Trigger */}
      <motion.button
        type="button"
        onClick={handleOpenGift}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.7, type: 'spring', stiffness: 220 }}
        whileHover={{ scale: 1.07, y: -4 }}
        whileTap={{ scale: 0.94 }}
        aria-label="Open Christmas Feast Gift Box"
        className="fixed bottom-3 right-3 z-40 group flex items-center gap-2 rounded-2xl border border-amber-400/55 bg-gradient-to-r from-[#24090c]/95 via-[#C80815]/90 to-[#8a040e]/95 px-3 py-2.5 text-left shadow-[0_14px_35px_rgba(200,8,21,0.5)] backdrop-blur-md focus:outline-none sm:bottom-5 sm:right-5 sm:gap-2.5 sm:px-4 sm:py-3"
      >
        <motion.div
          animate={{ rotate: [-6, 6, -6] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-400/20 text-amber-300"
        >
          <Gift className="h-5 w-5" />
        </motion.div>
        <div className="hidden sm:block">
          <span className="block text-[10px] font-bold uppercase tracking-widest text-amber-300">
            Christmas Surprise
          </span>
          <span className="block text-xs font-extrabold text-white">
            Unwrap Feast Box
          </span>
        </div>
      </motion.button>

      {/* Unwrapped Christmas Feast Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.75, y: 32, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.85, y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 250, damping: 22 }}
              className="glass-card relative w-full max-w-md overflow-hidden rounded-3xl p-6 text-center sm:p-7"
            >
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close gift reveal"
                className="absolute right-4 top-4 z-20 rounded-full bg-white/10 p-2 text-amber-100 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Twinkling Christmas Lights Strip */}
              <div className="mb-3 flex items-center justify-center gap-2.5">
                {['#ef4444', '#fbbf24', '#22c55e', '#ffffff', '#ef4444', '#fbbf24'].map(
                  (c, i) => (
                    <motion.span
                      key={i}
                      animate={{ opacity: [0.4, 1, 0.4], scale: [0.85, 1.2, 0.85] }}
                      transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.16 }}
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: c, boxShadow: `0 0 8px ${c}` }}
                    />
                  )
                )}
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Jessy Caterers Christmas Gift
              </div>

              {/* Real Photo-Realistic Black Bucket & 4 Side Bowls */}
              <motion.div
                initial={{ y: 18, scale: 0.92 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 210 }}
                className="relative mx-auto my-4 h-60 w-full overflow-hidden rounded-2xl border-2 border-amber-400/55 shadow-2xl"
              >
                <Image
                  src="/images/jessy-black-bucket-v2.jpg"
                  alt="Jessy Caterers Royal Christmas Biryani Bucket"
                  fill
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              </motion.div>

              <h3 className="font-serif text-2xl font-bold text-white">
                Royal Christmas Biryani Bucket
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-amber-100/80">
                Chicken or Mutton Biryani with{' '}
                <strong>Onion Raita, Brinjal Pachadi, Chicken 65 &amp; Bread Halwa</strong>.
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
