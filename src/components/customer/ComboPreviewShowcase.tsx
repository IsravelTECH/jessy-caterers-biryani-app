'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Users, Flame, ArrowDown } from 'lucide-react';
import { BIRYANI_PRICES } from '@/lib/pricing';

interface ComboPreviewShowcaseProps {
  chickenQuantity: number;
  muttonQuantity: number;
  previewType: 'CHICKEN' | 'MUTTON';
  onSelectPreview: (type: 'CHICKEN' | 'MUTTON') => void;
}

export function ComboPreviewShowcase({
  chickenQuantity,
  muttonQuantity,
  previewType,
  onSelectPreview,
}: ComboPreviewShowcaseProps) {
  const hasChicken = chickenQuantity > 0;
  const hasMutton = muttonQuantity > 0;
  const isBoth = hasChicken && hasMutton;

  const activeSingle: 'CHICKEN' | 'MUTTON' = isBoth
    ? previewType
    : hasMutton
      ? 'MUTTON'
      : hasChicken
        ? 'CHICKEN'
        : previewType;

  const totalBuckets = chickenQuantity + muttonQuantity;
  const totalAmount =
    chickenQuantity * BIRYANI_PRICES.CHICKEN +
    muttonQuantity * BIRYANI_PRICES.MUTTON;

  return (
    <div className="mb-6 overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-br from-[#23090b]/95 via-[#160607]/95 to-black/90 p-4 shadow-2xl shadow-red-950/40 sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-amber-100/85">
              {totalBuckets > 0
                ? `${totalBuckets} Bucket${totalBuckets > 1 ? 's' : ''} selected • Feeds ~${totalBuckets * 7}–${totalBuckets * 8} people • ₹${totalAmount.toLocaleString('en-IN')}`
                : 'Select Chicken or Mutton below to preview your festive bucket'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isBoth && (
            <div className="inline-flex rounded-xl border border-white/15 bg-black/50 p-1">
              <button
                type="button"
                onClick={() => onSelectPreview('CHICKEN')}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  activeSingle === 'CHICKEN'
                    ? 'bg-gradient-to-r from-[#C80815] to-amber-600 text-white shadow'
                    : 'text-amber-100/70 hover:text-white'
                }`}
              >
                Chicken (₹2,200)
              </button>
              <button
                type="button"
                onClick={() => onSelectPreview('MUTTON')}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  activeSingle === 'MUTTON'
                    ? 'bg-gradient-to-r from-[#C80815] to-amber-600 text-white shadow'
                    : 'text-amber-100/70 hover:text-white'
                }`}
              >
                Mutton (₹3,400)
              </button>
            </div>
          )}

          <a
            href="#bucket-contents"
            className="inline-flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] font-bold text-amber-200 transition hover:bg-amber-500/20"
          >
            <span>5 Delicacies Inside</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isBoth ? (
          <motion.div
            key="both-combo"
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {[
              {
                key: 'chicken',
                title: 'Chicken Biryani Combo',
                qty: chickenQuantity,
                price: BIRYANI_PRICES.CHICKEN,
                img: '/images/chicken-biryani-combo.jpg',
                badge: 'Classic Festive',
              },
              {
                key: 'mutton',
                title: 'Mutton Biryani Combo',
                qty: muttonQuantity,
                price: BIRYANI_PRICES.MUTTON,
                img: '/images/mutton-biryani-combo.jpg',
                badge: 'Royal Feast',
              },
            ].map((item) => (
              <div
                key={item.key}
                className="group relative overflow-hidden rounded-2xl border border-amber-400/35 bg-black/50"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full border border-amber-400/50 bg-black/75 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 backdrop-blur-md">
                    {item.badge}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-[#C80815] to-amber-600 px-3 py-1 text-xs font-extrabold text-white shadow-lg">
                    {item.qty} × ₹{item.price.toLocaleString('en-IN')}
                  </span>
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="font-serif text-lg font-extrabold text-white">
                      {item.title}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key={activeSingle}
            initial={{ opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.3 }}
            className="group relative overflow-hidden rounded-2xl border border-amber-400/40 bg-black/60 shadow-xl"
          >
            <div className="relative aspect-[16/9] max-h-[320px] w-full overflow-hidden">
              <img
                src={
                  activeSingle === 'MUTTON'
                    ? '/images/mutton-biryani-combo.jpg'
                    : '/images/chicken-biryani-combo.jpg'
                }
                alt={
                  activeSingle === 'MUTTON'
                    ? 'Jessy Caterers Mutton Biryani Combo Bucket'
                    : 'Jessy Caterers Chicken Biryani Combo Bucket'
                }
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/25" />

              <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-black/75 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 backdrop-blur-md">
                  <Flame className="h-3 w-3 text-[#ff4d5a]" />
                  {activeSingle === 'MUTTON'
                    ? 'Royal Mutton Feast'
                    : 'Classic Chicken Festive'}
                </span>
              </div>

              <div className="absolute right-3 top-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-3 py-1 text-[11px] font-extrabold text-white shadow-lg backdrop-blur-md">
                  <Users className="h-3 w-3" />
                  Feeds 7–8
                </span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                <div>
                  <p className="font-serif text-xl font-extrabold text-white sm:text-2xl">
                    {activeSingle === 'MUTTON'
                      ? 'Mutton Biryani Bucket Combo'
                      : 'Chicken Biryani Bucket Combo'}
                  </p>
                  <p className="text-xs text-amber-200/85">
                    Includes Biryani Bucket + 16 Pcs Chicken 65 + Pachadi + Raita + Bread Halwa
                  </p>
                </div>
                <div className="shrink-0 rounded-xl border border-amber-400/45 bg-black/80 px-3 py-1.5 text-right backdrop-blur-md">
                  <span className="block text-[10px] uppercase tracking-wider text-amber-200/70">
                    Per Bucket
                  </span>
                  <span className="font-serif text-lg font-extrabold text-amber-300">
                    ₹
                    {(activeSingle === 'MUTTON'
                      ? BIRYANI_PRICES.MUTTON
                      : BIRYANI_PRICES.CHICKEN
                    ).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
