'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Flame, CheckCircle2 } from 'lucide-react';

interface LiveInventoryGaugeProps {
  maxBuckets: number;
  totalSoldBuckets: number;
  remainingBuckets: number;
  requestedQty: number;
}

export function LiveInventoryGauge({
  maxBuckets,
  totalSoldBuckets,
  remainingBuckets,
  requestedQty,
}: LiveInventoryGaugeProps) {
  const pct = Math.min(100, Math.round((totalSoldBuckets / maxBuckets) * 100));
  const willCross = totalSoldBuckets + requestedQty > maxBuckets;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C80815]/25 text-amber-300 border border-amber-400/30">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300/85">
              Christmas Limited Edition Cap
            </p>
            <h3 className="font-serif text-lg font-bold text-white sm:text-xl">
              {remainingBuckets.toLocaleString()} / {maxBuckets.toLocaleString()} Buckets Remaining
            </h3>
          </div>
        </div>

        <div className="text-right">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {totalSoldBuckets.toLocaleString()} Sold
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-black/50 p-0.5 ring-1 ring-amber-400/20">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className={`h-full rounded-full ${
            pct >= 95
              ? 'bg-gradient-to-r from-amber-500 via-red-500 to-rose-500'
              : 'bg-gradient-to-r from-[#C80815] via-amber-500 to-amber-300'
          }`}
        />
      </div>

      {/* Hard 1,000-Bucket Cap Notice */}
      {willCross && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-start gap-3 rounded-xl border border-red-400/45 bg-red-500/15 p-3.5 text-xs text-red-100"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
          <div>
            <p className="font-bold text-red-200">
              {remainingBuckets === 0
                ? `Sold Out — All ${maxBuckets.toLocaleString()} Buckets Booked`
                : `Exceeds Remaining ${remainingBuckets} Bucket(s)`}
            </p>
            <p className="mt-0.5 text-red-100/80">
              {remainingBuckets === 0
                ? `Our limited ${maxBuckets.toLocaleString()}-bucket Christmas edition is completely sold out.`
                : `You selected ${requestedQty} buckets, but only ${remainingBuckets} bucket(s) remain out of ${maxBuckets.toLocaleString()}. Please reduce your quantity.`}
            </p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
