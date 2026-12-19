'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard,
  Banknote,
  X,
  Clock,
  Sparkles,
  Loader2,
  Home,
  Gift,
  TreePine,
  ShieldCheck,
  AlertCircle,
  MessageCircle,
  FileText,
} from 'lucide-react';
import { AREA_LABELS, type AreaAdminInfo, type LocationCode } from './AreaAdminSelector';
import { formatIndianPhone } from '@/lib/phone';
import { buildShareWhatsAppUrl } from '@/lib/whatsapp';
import { getOrderBreakdown } from '@/lib/pricing';
import { getAttribution } from '@/lib/attribution';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
    fbq?: (...args: unknown[]) => void;
  }
}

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
    chickenQuantity?: number;
    muttonQuantity?: number;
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

interface CustomerDetails {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
  pincode: string;
  areaCode: LocationCode;
  biryaniType: 'CHICKEN' | 'MUTTON' | 'BOTH';
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReturnHome: () => void;
  quantity: number;
  chickenQuantity?: number;
  muttonQuantity?: number;
  totalAmount?: number;
  unitPrice: number;
  isOverflow: boolean;
  isOtherLocation?: boolean;
  customer: CustomerDetails;
  onConfirmPayment: (method: 'UPI' | 'CARD' | 'COD') => Promise<OrderResult | null>;
  onRazorpaySuccess: (result: OrderResult) => void;
  orderResult: OrderResult | null;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function PaymentModal({
  isOpen,
  onClose,
  onReturnHome,
  quantity,
  chickenQuantity = 0,
  muttonQuantity = 0,
  totalAmount: totalAmountProp,
  unitPrice,
  isOverflow,
  isOtherLocation = false,
  customer,
  onConfirmPayment,
  onRazorpaySuccess,
  orderResult,
}: PaymentModalProps) {
  const [method, setMethod] = useState<'RAZORPAY' | 'COD'>('RAZORPAY');
  const [submitting, setSubmitting] = useState(false);
  const [payError, setPayError] = useState('');
  const trackedPurchaseRef = useRef<string | null>(null);
  const totalAmount = totalAmountProp ?? quantity * unitPrice;
  const requiresApproval = isOverflow || isOtherLocation;

  useEffect(() => {
    const order = orderResult?.order;
    if (!isOpen || !order?.orderCode) return;
    if (trackedPurchaseRef.current === order.orderCode) return;
    trackedPurchaseRef.current = order.orderCode;

    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq(
        'track',
        'Purchase',
        {
          value: order.totalAmount,
          currency: 'INR',
          content_type: 'product',
          num_items: order.quantity,
        },
        { eventID: order.orderCode }
      );
    }
  }, [isOpen, orderResult]);

  const handlePay = async () => {
    setPayError('');
    setSubmitting(true);
    try {
      // Overflow (>1,000), Other location, or Cash on Delivery goes directly to order/approval flow
      if (requiresApproval || method === 'COD') {
        await onConfirmPayment('COD');
        return;
      }

      // 1. Load Razorpay Checkout JS
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setPayError('Failed to load Razorpay Checkout. Please check your internet connection.');
        return;
      }

      // 2. Create Razorpay Order on server
      const createRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quantity,
          biryaniType: customer.biryaniType,
          chickenQuantity,
          muttonQuantity,
          customerName: customer.customerName,
          customerPhone: customer.customerPhone,
          customerEmail: customer.customerEmail,
          areaCode: customer.areaCode,
          attribution: getAttribution(),
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok) {
        setPayError(createData.error || 'Could not start Razorpay payment.');
        return;
      }

      // 3. Open Razorpay Checkout Popup (Test or Live based on Key ID)
      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency,
        name: 'Jessy Caterers',
        description: `${
          chickenQuantity > 0 && muttonQuantity > 0
            ? `${chickenQuantity} Chicken + ${muttonQuantity} Mutton`
            : `${quantity} × ${customer.biryaniType === 'MUTTON' ? 'Mutton' : 'Chicken'}`
        } Christmas Biryani Bucket`,
        image: '/images/jc-icon.png',
        order_id: createData.razorpayOrderId,
        prefill: {
          name: customer.customerName,
          email: customer.customerEmail,
          contact: customer.customerPhone,
        },
        theme: {
          color: '#C80815',
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setSubmitting(true);
          try {
            const verifyRes = await fetch('/api/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...response,
                ...customer,
                chickenQuantity,
                muttonQuantity,
                quantity,
                attribution: getAttribution(),
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              setPayError(verifyData.error || 'Payment verification failed.');
              return;
            }
            onRazorpaySuccess(verifyData);
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });

      rzp.open();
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

                {payError && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-400/50 bg-red-500/20 p-3 text-xs text-red-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{payError}</span>
                  </div>
                )}

                {isOtherLocation ? (
                  <div className="mt-4 rounded-xl border border-amber-400/40 bg-amber-500/15 p-3.5 text-xs leading-relaxed text-amber-100">
                    <strong>Other Location Request (Pickup Only):</strong> No payment is charged now. Your order will be sent to the <strong>Super Admin</strong> to review your request for <strong>{customer.address} ({customer.pincode})</strong>, and we will email you once accepted or declined.
                  </div>
                ) : isOverflow ? (
                  <div className="mt-4 rounded-xl border border-amber-400/40 bg-amber-500/15 p-3.5 text-xs text-amber-100">
                    This order crosses the <strong>1,000-bucket</strong> limit. Submit it to the <strong>Super Admin</strong> for Accept / Reject approval before payment.
                  </div>
                ) : (
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setMethod('RAZORPAY')}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-xs font-bold transition-all ${
                        method === 'RAZORPAY'
                          ? 'border-amber-400 bg-[#C80815]/40 text-white shadow-lg'
                          : 'border-white/15 bg-white/5 text-amber-100/75 hover:bg-white/10'
                      }`}
                    >
                      <CreditCard className="h-5 w-5 text-amber-300" />
                      <span>Razorpay Online</span>
                      <span className="text-[10px] font-normal text-amber-200/70">
                        UPI • Cards • NetBanking
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMethod('COD')}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-xs font-bold transition-all ${
                        method === 'COD'
                          ? 'border-amber-400 bg-[#C80815]/40 text-white shadow-lg'
                          : 'border-white/15 bg-white/5 text-amber-100/75 hover:bg-white/10'
                      }`}
                    >
                      <Banknote className="h-5 w-5 text-amber-300" />
                      <span>Cash / Pay at Hub</span>
                      <span className="text-[10px] font-normal text-amber-200/70">
                        Pay on Pickup (Pickup Only)
                      </span>
                    </button>
                  </div>
                )}

                {!requiresApproval && method === 'RAZORPAY' && (
                  <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-300" />
                    <span>
                      Secured by <strong>Razorpay</strong>. Supports GPay, PhonePe, Paytm UPI, Credit/Debit Cards &amp; NetBanking.
                    </span>
                  </div>
                )}

                {!requiresApproval && method === 'COD' && (
                  <div className="mt-4 rounded-2xl border border-white/10 bg-black/40 p-4 text-xs text-amber-100/80">
                    Pay <strong>₹{totalAmount.toLocaleString('en-IN')}</strong> directly at your{' '}
                    <strong>{AREA_LABELS[customer.areaCode]}</strong> hub upon pickup (Pickup Only).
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
                  ) : isOtherLocation ? (
                    `Send Order Request to Super Admin`
                  ) : isOverflow ? (
                    `Send ${quantity} Bucket Request to Super Admin`
                  ) : method === 'RAZORPAY' ? (
                    `Pay ₹${totalAmount.toLocaleString('en-IN')} via Razorpay`
                  ) : (
                    `Confirm COD Order • ₹${totalAmount.toLocaleString('en-IN')}`
                  )}
                </button>
              </div>
            ) : (
              /* CHRISTMAS-THEMED PAYMENT CONFIRMATION SCREEN */
              <div className="relative text-center">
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
                      {getOrderBreakdown(orderResult.order).label} (Feeds ~
                      {orderResult.order.quantity * 7}–{orderResult.order.quantity * 8})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-200/60">Pickup Window</span>
                    <span className="font-semibold text-emerald-300">
                      After 25.12.2026 (11:30 AM) • Pickup Only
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
                      {orderResult.order.areaCode === 'OTHER'
                        ? 'Other Location (Super Admin Review)'
                        : `${
                            AREA_LABELS[orderResult.order.areaCode as LocationCode] ||
                            orderResult.order.areaCode
                          } — ${formatIndianPhone(orderResult.areaAdmin?.phone)}`}
                    </span>
                  </div>
                  {orderResult.areaAdmin?.phone && (
                    <div className="flex justify-between">
                      <span className="text-amber-200/60">Admin Contact</span>
                      <span className="font-semibold">{formatIndianPhone(orderResult.areaAdmin.phone)}</span>
                    </div>
                  )}
                </motion.div>

                {/* TODO: Uncomment Paid Invoice download button when ready
                {orderResult.order.paymentStatus === 'PAID' && (
                  <a
                    href={`/api/orders/${encodeURIComponent(orderResult.order.orderCode)}/invoice`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-400/45 bg-amber-500/20 py-3 text-xs font-extrabold text-amber-200 transition hover:bg-amber-500/35"
                  >
                    <FileText className="h-4 w-4" />
                    Download Paid Invoice (PDF)
                  </a>
                )}
                */}

                <a
                  href={buildShareWhatsAppUrl(orderResult.order, orderResult.areaAdmin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-600/25 py-3 text-xs font-extrabold text-emerald-200 transition hover:bg-emerald-600/40"
                >
                  <MessageCircle className="h-4 w-4" />
                  Save / Share Order Details on WhatsApp
                </a>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onReturnHome}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#15803d] via-[#C80815] to-amber-600 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-red-950/60 transition hover:brightness-110"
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
