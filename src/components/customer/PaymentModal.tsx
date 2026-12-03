'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard,
  QrCode,
  Banknote,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
  Loader2,
  Home,
  Gift,
  TreePine,
} from 'lucide-react';
import { AREA_LABELS, type AreaAdminInfo } from './AreaAdminSelector';

interface OrderResult {
  order: {
    id: string;
    orderCode: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string | null;
    address: string;
    pincode: string;
    areaCode: string;
    biryaniType?: string;
    quantity: number;
    totalAmount: number;
    paymentMethod: string;
    paymentStatus: string;
    status: string;
    isOverflowRequest: boolean;
  };
  areaAdmin: AreaAdminInfo | null;
  requiresSuperAdminApproval: boolean;
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReturnHome: () => void;
  quantity: number;
  unitPrice: number;
  isOverflow: boolean;
  onConfirmPayment: (method: 'UPI' | 'CARD' | 'COD') => Promise<OrderResult | null>;
  orderResult: OrderResult | null;
}

export function PaymentModal({
  isOpen,
  onClose,
  onReturnHome,
  quantity,
  unitPrice,
  isOverflow,
  onConfirmPayment,
  orderResult,
}: PaymentModalProps) {
  const [method, setMethod] = useState<'UPI' | 'CARD' | 'COD'>('UPI');
  const [submitting, setSubmitting] = useState(false);
  const totalAmount = quantity * unitPrice;

  const handlePay = async () => {
    setSubmitting(true);
    try {
      await onConfirmPayment(method);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.9, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="glass-card relative w-full max-w-lg overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            <button
              onClick={orderResult ? onReturnHome : onClose}
              aria-label="Close payment modal"
              className="absolute right-4 top-4 z-20 rounded-full bg-white/10 p-2 text-amber-100 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>

            {!orderResult ? (
              <div>
                <div className="flex items-center gap-2 text-amber-300">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-widest">
                    Jessy Caterers Checkout
                  </span>
                </div>
                <h3 className="mt-1 font-serif text-2xl font-bold text-white">
                  {isOverflow
                    ? 'Submit Overflow Request'
                    : 'Complete Your Payment'}
                </h3>
                <p className="mt-1 text-sm text-amber-100/75">
                  {quantity} × Christmas Biryani Bucket ={' '}
                  <span className="font-bold text-amber-300">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </p>

                {isOverflow && (
                  <div className="mt-3 rounded-xl border border-amber-400/40 bg-amber-500/15 p-3 text-xs text-amber-100">
                    This order crosses the <strong>1,000-bucket</strong> limit. Choose your preferred payment method — it will be routed to the <strong>Super Admin</strong> for instant Accept / Reject approval.
                  </div>
                )}

                <div className="mt-5 grid grid-cols-3 gap-3">
                  {[
                    { id: 'UPI', label: 'UPI / QR', icon: QrCode },
                    { id: 'CARD', label: 'Card', icon: CreditCard },
                    { id: 'COD', label: 'Cash / COD', icon: Banknote },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = method === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setMethod(item.id as 'UPI' | 'CARD' | 'COD')}
                        className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-xs font-bold transition-all ${
                          active
                            ? 'border-amber-400 bg-[#C80815]/40 text-white shadow-lg'
                            : 'border-white/15 bg-white/5 text-amber-100/75 hover:bg-white/10'
                        }`}
                      >
                        <Icon className="h-5 w-5 text-amber-300" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {method === 'UPI' && (
                  <div className="mt-4 rounded-2xl border border-white/10 bg-black/40 p-4 text-center">
                    <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-xl bg-white p-2 text-black shadow-inner">
                      <QrCode className="h-24 w-24 text-[#110707]" />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-amber-200">
                      UPI ID: jessycaterers.xmas@okicici
                    </p>
                    <p className="text-[11px] text-amber-100/60">
                      Scan or click Confirm below to complete instant payment
                    </p>
                  </div>
                )}

                {method === 'CARD' && (
                  <div className="mt-4 space-y-2.5 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs">
                    <input
                      type="text"
                      defaultValue="4532 •••• •••• 8891"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-amber-400"
                      placeholder="Card Number"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        defaultValue="12/28"
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-amber-400"
                        placeholder="MM/YY"
                      />
                      <input
                        type="password"
                        defaultValue="123"
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-amber-400"
                        placeholder="CVV"
                      />
                    </div>
                  </div>
                )}

                {method === 'COD' && (
                  <div className="mt-4 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs text-amber-100/80">
                    Pay <strong>₹{totalAmount.toLocaleString('en-IN')}</strong> directly to your Area Admin delivery partner upon receiving your hot Christmas Biryani Buckets.
                  </div>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePay}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#C80815] via-[#E11D48] to-amber-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-red-950/60 transition hover:brightness-110 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : isOverflow ? (
                    `Send ${quantity} Bucket Request to Super Admin`
                  ) : (
                    `Pay ₹${totalAmount.toLocaleString('en-IN')} & Confirm Order`
                  )}
                </button>
              </div>
            ) : (
              /* CHRISTMAS-THEMED PAYMENT CONFIRMATION SCREEN */
              <div className="relative text-center">
                {/* Twinkling Christmas Fairy Lights Strip */}
                <div className="mb-4 flex items-center justify-center gap-3">
                  {['#ef4444', '#fbbf24', '#22c55e', '#ffffff', '#ef4444', '#fbbf24', '#22c55e'].map(
                    (c, i) => (
                      <motion.span
                        key={i}
                        animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.2, 0.85] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.18 }}
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: c, boxShadow: `0 0 10px ${c}` }}
                      />
                    )
                  )}
                </div>

                {/* Animated Christmas Starburst & Gift Icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 14 }}
                  className="relative mx-auto mb-4 flex h-20 w-20 items-center justify-center"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 rounded-full border-2 border-dashed border-amber-400/60"
                  />
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-full shadow-2xl ${
                      orderResult.requiresSuperAdminApproval
                        ? 'border border-amber-400/60 bg-gradient-to-br from-amber-500/30 to-red-700/40 text-amber-300'
                        : 'border border-emerald-400/60 bg-gradient-to-br from-emerald-500/30 to-[#C80815]/40 text-emerald-300'
                    }`}
                  >
                    {orderResult.requiresSuperAdminApproval ? (
                      <Clock className="h-8 w-8" />
                    ) : (
                      <Gift className="h-8 w-8 text-amber-300" />
                    )}
                  </div>
                </motion.div>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                  <TreePine className="h-3.5 w-3.5" />
                  Merry Christmas from Jessy Caterers
                </div>

                <h3 className="mt-2 font-serif text-2xl font-extrabold text-white sm:text-3xl">
                  {orderResult.requiresSuperAdminApproval
                    ? 'Sent to Super Admin!'
                    : 'Payment Confirmed!'}
                </h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-widest text-amber-300">
                  Ticket ID: {orderResult.order.orderCode}
                </p>

                {/* Festive Boarding-Pass Style Receipt */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="mt-5 space-y-2.5 rounded-2xl border border-amber-400/35 bg-gradient-to-br from-[#2b0b0e]/85 to-black/70 p-4 text-left text-xs text-amber-100/90 shadow-inner"
                >
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Customer</span>
                    <span className="font-semibold text-white">
                      {orderResult.order.customerName}
                    </span>
                  </div>
                  {orderResult.order.customerEmail && (
                    <div className="flex justify-between">
                      <span className="text-amber-200/60">Email ID</span>
                      <span className="font-medium text-amber-100">
                        {orderResult.order.customerEmail}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Christmas Buckets</span>
                    <span className="font-bold text-amber-300">
                      {orderResult.order.quantity} × {orderResult.order.biryaniType === 'MUTTON' ? 'Mutton' : 'Chicken'} (Feeds ~
                      {orderResult.order.quantity * 7}–{orderResult.order.quantity * 8})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Pickup / Delivery</span>
                    <span className="font-semibold text-emerald-300">
                      After 25.12.2026 (11:30 AM)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Amount &amp; Mode</span>
                    <span className="font-bold text-emerald-300">
                      ₹{orderResult.order.totalAmount.toLocaleString('en-IN')} •{' '}
                      {orderResult.order.paymentMethod} ({orderResult.order.paymentStatus})
                    </span>
                  </div>
                  <div className="border-t border-dashed border-amber-400/25 pt-2 flex justify-between">
                    <span className="text-amber-200/60">Assigned Hub</span>
                    <span className="font-semibold text-white">
                      {AREA_LABELS[orderResult.order.areaCode as 'A' | 'B' | 'C'] || orderResult.order.areaCode} — {orderResult.areaAdmin?.phone}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Admin Contact</span>
                    <span className="font-semibold">{orderResult.areaAdmin?.phone}</span>
                  </div>
                </motion.div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onReturnHome}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#15803d] via-[#C80815] to-amber-600 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-red-950/60 transition hover:brightness-110"
                >
                  <Home className="h-4 w-4" />
                  Return to Home Page
                </motion.button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
