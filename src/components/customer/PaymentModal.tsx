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
} from 'lucide-react';
import type { AreaAdminInfo } from './AreaAdminSelector';

interface OrderResult {
  order: {
    id: string;
    orderCode: string;
    customerName: string;
    customerPhone: string;
    address: string;
    pincode: string;
    areaCode: string;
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
  quantity: number;
  unitPrice: number;
  isOverflow: boolean;
  onConfirmPayment: (method: 'UPI' | 'CARD' | 'COD') => Promise<OrderResult | null>;
  orderResult: OrderResult | null;
}

export function PaymentModal({
  isOpen,
  onClose,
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.9, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="glass-card relative w-full max-w-lg overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            <button
              onClick={onClose}
              aria-label="Close payment modal"
              className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-amber-100 hover:bg-white/20"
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
                    This order crosses the <strong>2,000-bucket</strong> limit. Choose your preferred payment method — it will be routed to the <strong>Super Admin</strong> for instant Accept / Reject approval.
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
              <div className="text-center">
                {orderResult.requiresSuperAdminApproval ? (
                  <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-amber-400/50 bg-amber-500/20 text-amber-300">
                    <Clock className="h-8 w-8" />
                  </div>
                ) : (
                  <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/20 text-emerald-300">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                )}

                <h3 className="font-serif text-2xl font-bold text-white">
                  {orderResult.requiresSuperAdminApproval
                    ? 'Sent to Super Admin!'
                    : 'Christmas Order Confirmed!'}
                </h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-widest text-amber-300">
                  Order Code: {orderResult.order.orderCode}
                </p>

                <div className="mt-5 space-y-2 rounded-2xl border border-white/10 bg-black/40 p-4 text-left text-xs text-amber-100/90">
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Customer</span>
                    <span className="font-semibold">{orderResult.order.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Buckets Ordered</span>
                    <span className="font-bold text-amber-300">
                      {orderResult.order.quantity} Buckets
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Total Amount</span>
                    <span className="font-bold">
                      ₹{orderResult.order.totalAmount.toLocaleString('en-IN')} ({orderResult.order.paymentMethod})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Assigned Area</span>
                    <span className="font-semibold">
                      Area {orderResult.order.areaCode} — {orderResult.areaAdmin?.adminName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Admin Contact</span>
                    <span className="font-semibold">{orderResult.areaAdmin?.phone}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 w-full rounded-2xl border border-amber-400/40 bg-white/10 py-3 text-sm font-bold text-white hover:bg-white/20"
                >
                  Done
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
