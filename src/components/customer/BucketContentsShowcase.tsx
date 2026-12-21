'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Soup,
  Sparkles,
  UtensilsCrossed,
  Cookie,
  Users,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import { BIRYANI_PRICES } from '@/lib/pricing';

interface BucketContentsShowcaseProps {
  previewType?: 'CHICKEN' | 'MUTTON';
  onSelectPreview?: (type: 'CHICKEN' | 'MUTTON') => void;
  onQuickOrder?: (type: 'CHICKEN' | 'MUTTON') => void;
}

export function BucketContentsShowcase({
  previewType = 'CHICKEN',
  onSelectPreview,
  onQuickOrder,
}: BucketContentsShowcaseProps) {
  const [localType, setLocalType] = useState<'CHICKEN' | 'MUTTON'>(previewType);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const activeType = onSelectPreview ? previewType : localType;
  const setActiveType = (type: 'CHICKEN' | 'MUTTON') => {
    setLocalType(type);
    onSelectPreview?.(type);
  };

  const items = [
    {
      num: '01',
      title:
        activeType === 'MUTTON'
          ? 'Royal Mutton Dum Biryani'
          : 'Signature Chicken Dum Biryani',
      subtitle:
        activeType === 'MUTTON'
          ? 'Tender Goat Cuts • Aged Basmati'
          : 'Succulent Chicken • Aged Basmati',
      description:
        activeType === 'MUTTON'
          ? 'Slow-cooked tender mutton marinated in heritage Christmas spices, layered with saffron-kissed aged basmati.'
          : 'Long-grain aged basmati layered with aromatic whole spices, caramelized shallots & juicy marinated chicken.',
      badge: 'Main Feast',
      icon: Flame,
      accent: 'text-amber-300 border-amber-400/45 bg-amber-500/15',
    },
    {
      num: '02',
      title: 'Chicken 65 (16 Pieces)',
      subtitle: '2 Foil Packs • Chicken & Mutton',
      description:
        '16 juicy Chicken 65 mixed pieces tossed in curry leaves, garlic & fiery crimson Christmas spices — included in every bucket.',
      badge: '16 Pieces',
      icon: UtensilsCrossed,
      accent: 'text-red-200 border-red-400/45 bg-red-500/20',
    },
    {
      num: '03',
      title: 'Brinjal Pachadi',
      subtitle: 'Traditional Kathirikai Pachadi',
      description:
        'Slow-simmered roasted brinjals blended with tangy tamarind, sesame, and aromatic festive spices.',
      badge: 'Heritage Side',
      icon: Soup,
      accent: 'text-purple-200 border-purple-400/45 bg-purple-500/15',
    },
    {
      num: '04',
      title: 'Onion Raita',
      subtitle: 'Cool Spiced Yogurt',
      description:
        'Velvety farm-fresh curd whisked with crisp red onions, green chilies, coriander & roasted cumin.',
      badge: 'Cooling Side',
      icon: Sparkles,
      accent: 'text-sky-200 border-sky-300/45 bg-sky-400/15',
    },
    {
      num: '05',
      title: 'Bread Halwa',
      subtitle: 'Royal Ghee & Cashew Sweet',
      description:
        'Rich golden caramelized bread halwa simmered in pure ghee, condensed milk, cardamom & roasted cashews.',
      badge: 'Festive Dessert',
      icon: Cookie,
      accent: 'text-amber-200 border-amber-300/45 bg-amber-400/20',
    },
  ];

  const activeItem = items[activeIndex] ?? items[0];
  const price =
    activeType === 'MUTTON' ? BIRYANI_PRICES.MUTTON : BIRYANI_PRICES.CHICKEN;

  return (
    <section
      id="bucket-contents"
      className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8"
    >
      {/* Header + Chicken/Mutton Switcher */}
      <div className="mb-8 flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
            Inside Every Single Bucket
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
            5 Royal Delicacies in{' '}
            <span className="gold-shimmer">1 Festive Bucket</span>
          </h2>
          <p className="mt-2 inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-200">
            🎄 Generous Family Feast • 1 Bucket Serves 7–8 Members
          </p>
        </div>

        <div className="w-full sm:w-auto">
          <div className="grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-amber-400/30 bg-black/60 p-1.5 shadow-lg sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveType('CHICKEN')}
              className={`rounded-xl px-3 py-2 text-center text-[11px] font-extrabold transition sm:px-4 sm:text-xs ${
                activeType === 'CHICKEN'
                  ? 'bg-gradient-to-r from-[#C80815] to-amber-600 text-white shadow-md'
                  : 'text-amber-100/75 hover:text-white'
              }`}
            >
              Chicken • ₹{BIRYANI_PRICES.CHICKEN.toLocaleString('en-IN')}
            </button>
            <button
              type="button"
              onClick={() => setActiveType('MUTTON')}
              className={`rounded-xl px-3 py-2 text-center text-[11px] font-extrabold transition sm:px-4 sm:text-xs ${
                activeType === 'MUTTON'
                  ? 'bg-gradient-to-r from-[#C80815] to-amber-600 text-white shadow-md'
                  : 'text-amber-100/75 hover:text-white'
              }`}
            >
              Mutton • ₹{BIRYANI_PRICES.MUTTON.toLocaleString('en-IN')}
            </button>
          </div>
        </div>
      </div>

      {/* Unified WOW Showcase: Left Combo Photo Stage + Right 5 Royal Delicacy Selector */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left: Combo Visual Stage */}
        <div className="glass-card flex flex-col justify-between overflow-hidden rounded-3xl border border-amber-400/35 p-4 sm:p-5 lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeType}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.985 }}
              transition={{ duration: 0.35 }}
              className="group relative overflow-hidden rounded-2xl border border-amber-400/35 bg-black/70"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={
                    activeType === 'MUTTON'
                      ? '/images/mutton-biryani-combo.jpg'
                      : '/images/chicken-biryani-combo.jpg'
                  }
                  alt={
                    activeType === 'MUTTON'
                      ? 'Jessy Caterers Mutton Biryani Combo'
                      : 'Jessy Caterers Chicken Biryani Combo'
                  }
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/35 sm:from-black/90 sm:via-black/15 sm:to-black/25" />

                <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-2 sm:left-3 sm:right-auto sm:top-3 sm:justify-start">
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-black/75 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 backdrop-blur-md sm:px-3">
                    <Sparkles className="h-3 w-3" />
                    {activeType === 'MUTTON'
                      ? 'Royal Mutton Feast'
                      : 'Classic Chicken'}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md sm:px-3">
                    <Users className="h-3 w-3" />
                    Serves 7–8
                  </span>
                </div>

                {/* Desktop/Tablet Overlay */}
                <div className="absolute bottom-3 left-3 right-3 hidden items-end justify-between gap-3 sm:flex">
                  <div className="max-w-md">
                    <span className="inline-block rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                      Item {activeItem.num} • {activeItem.badge}
                    </span>
                    <h3 className="mt-1 font-serif text-xl font-extrabold text-white sm:text-2xl">
                      {activeItem.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-amber-100/85">
                      {activeItem.description}
                    </p>
                  </div>

                  <div className="shrink-0 rounded-2xl border border-amber-400/45 bg-black/80 px-4 py-2 text-right backdrop-blur-md">
                    <span className="block text-[10px] uppercase tracking-wider text-amber-200/70">
                      Full 5-Item Bucket
                    </span>
                    <span className="font-serif text-xl font-extrabold text-amber-300">
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Mobile Clean Info Card Below Photo (unobstructed photo!) */}
              <div className="space-y-2 border-t border-white/10 bg-black/75 p-3.5 sm:hidden">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                    Item {activeItem.num} • {activeItem.badge}
                  </span>
                  <span className="font-serif text-lg font-extrabold text-amber-300">
                    ₹{price.toLocaleString('en-IN')}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-extrabold text-white">
                  {activeItem.title}
                </h3>
                <p className="text-xs leading-relaxed text-amber-100/85">
                  {activeItem.description}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Highlight & Quick Order Bar */}
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/45 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-amber-100/85">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Crafted fresh for Christmas — zero per-user limit across Thirunindravur, Avadi &amp; Padi.
              </span>
            </div>
            {onQuickOrder && (
              <button
                type="button"
                onClick={() => onQuickOrder(activeType)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#C80815] via-[#E11D48] to-amber-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-red-950/60 transition hover:brightness-110 sm:w-auto"
              >
                <span>
                  Order {activeType === 'MUTTON' ? 'Mutton' : 'Chicken'} Bucket (₹
                  {price.toLocaleString('en-IN')})
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right: 5 Interactive Royal Delicacy Cards */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          {items.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activeIndex;
            return (
              <motion.button
                key={item.num}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={`glass-card group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                  isActive
                    ? 'border-amber-400 bg-gradient-to-r from-[#C80815]/30 via-[#2a0b0e]/85 to-black/70 shadow-lg shadow-red-950/50 ring-1 ring-amber-400/50'
                    : 'border-white/10 hover:border-amber-400/40 hover:bg-white/5'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300/90">
                      {item.num} • {item.subtitle}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${item.accent}`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif text-base font-bold text-white sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-amber-100/70">
                    {item.description}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
