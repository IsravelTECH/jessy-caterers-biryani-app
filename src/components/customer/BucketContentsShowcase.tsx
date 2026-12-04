'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Soup, Sparkles, UtensilsCrossed, Cookie } from 'lucide-react';

const BUCKET_ITEMS = [
  {
    title: 'Signature Christmas Biryani',
    subtitle: 'Chicken or Mutton Dum Biryani',
    description:
      'Long-grain aged basmati layered with aromatic whole spices, caramelized shallots & tender marinated cuts.',
    badge: 'Main Feast',
    icon: Flame,
    gradient: 'from-amber-500/25 via-red-700/20 to-transparent',
    accent: 'text-amber-300 border-amber-400/40 bg-amber-500/15',
  },
  {
    title: 'Onion Raita',
    subtitle: 'Cool Spiced Yogurt',
    description:
      'Velvety farm-fresh curd whisked with crisp red onions, green chilies, coriander & roasted cumin.',
    badge: 'Cooling Side',
    icon: Sparkles,
    gradient: 'from-sky-400/20 via-amber-500/10 to-transparent',
    accent: 'text-sky-200 border-sky-300/40 bg-sky-400/15',
  },
  {
    title: 'Brinjal Pachadi',
    subtitle: 'Traditional Kathirikai Pachadi',
    description:
      'Slow-simmered roasted brinjals blended with tangy tamarind, sesame, and aromatic festive spices.',
    badge: 'Heritage Side',
    icon: Soup,
    gradient: 'from-purple-500/20 via-red-800/20 to-transparent',
    accent: 'text-purple-200 border-purple-400/40 bg-purple-500/15',
  },
  {
    title: 'Chicken 65 (16 Pieces)',
    subtitle: '16 Pieces per Bucket (Chicken & Mutton)',
    description:
      '16 juicy boneless Chicken 65 pieces tossed in curry leaves, garlic & fiery crimson Christmas spices — included with both Chicken & Mutton buckets.',
    badge: '16 Pieces',
    icon: UtensilsCrossed,
    gradient: 'from-red-600/30 via-orange-600/20 to-transparent',
    accent: 'text-red-200 border-red-400/40 bg-red-500/20',
  },
  {
    title: 'Bread Halwa',
    subtitle: 'Royal Ghee & Cashew Sweet',
    description:
      'Rich golden caramelized bread halwa simmered in pure ghee, condensed milk, cardamom & roasted cashews.',
    badge: 'Festive Dessert',
    icon: Cookie,
    gradient: 'from-amber-400/30 via-yellow-600/20 to-transparent',
    accent: 'text-amber-200 border-amber-300/40 bg-amber-400/20',
  },
];

export function BucketContentsShowcase() {
  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
            Inside Every Single Bucket
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
            5 Royal Delicacies in <span className="gold-shimmer">1 Festive Bucket</span>
          </h2>
          <p className="mt-2 inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-200">
            🎄 Generous Family Feast • 1 Bucket Serves 7–8 Members
          </p>
        </div>
        <p className="max-w-md text-sm text-amber-100/70">
          Crafted fresh for Christmas by Jessy Caterers. Order as many buckets as your celebration needs — zero per-user limit.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {BUCKET_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{
                y: -8,
                rotateX: 4,
                rotateY: -4,
                scale: 1.02,
              }}
              style={{ transformPerspective: 900 }}
              className="glass-card group relative overflow-hidden rounded-2xl p-6 transition-shadow duration-300 hover:border-amber-400/50 hover:shadow-2xl hover:shadow-red-950/60"
            >
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-60 transition-opacity group-hover:opacity-100`}
              />
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/30 bg-[#C80815]/30 text-amber-300 shadow-inner">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${item.accent}`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-amber-300/80">
                    {item.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-amber-100/75">
                    {item.description}
                  </p>
                </div>

                {item.title !== 'Signature Christmas Biryani' && (
                  <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-3 text-xs font-medium text-amber-200/80">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Included in every bucket
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
