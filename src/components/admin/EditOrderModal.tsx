'use client';

import React, { useState } from 'react';
import { Save, X, Loader2 } from 'lucide-react';
import {
  BIRYANI_PRICES,
  EXTRA_CHICKEN_65_PRICE_PER_KG,
  getOrderBreakdown,
} from '@/lib/pricing';

interface EditOrderModalProps {
  order: any;
  isSuperAdmin?: boolean;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

export function EditOrderModal({
  order,
  isSuperAdmin = false,
  onClose,
  onSaved,
}: EditOrderModalProps) {
  const initial = getOrderBreakdown(order);
  const [customerName, setCustomerName] = useState(order.customerName || '');
  const [customerPhone, setCustomerPhone] = useState(
    String(order.customerPhone || '').replace(/\D/g, '').slice(-10)
  );
  const [customerEmail, setCustomerEmail] = useState(order.customerEmail || '');
  const [chickenQuantity, setChickenQuantity] = useState<number>(initial.chickenQty);
  const [muttonQuantity, setMuttonQuantity] = useState<number>(initial.muttonQty);
  const [extraChicken65Kg, setExtraChicken65Kg] = useState<number>(
    initial.extraChicken65Kg
  );
  const [areaCode, setAreaCode] = useState<string>(order.areaCode || 'A');
  const [paymentMethod, setPaymentMethod] = useState<string>(order.paymentMethod || 'COD');
  const [paymentStatus, setPaymentStatus] = useState<string>(order.paymentStatus || 'PENDING');
  const [extra65PaymentStatus, setExtra65PaymentStatus] = useState<'PENDING' | 'PAID'>(
    order.extra65PaymentStatus === 'PAID' ||
      (initial.extraChicken65Kg > 0 &&
        order.extra65PaymentStatus !== 'PENDING' &&
        order.paymentStatus === 'PAID')
      ? 'PAID'
      : 'PENDING'
  );
  const [status, setStatus] = useState<string>(
    order.status === 'OUT_FOR_DELIVERY' ? 'OUT_FOR_DELIVERY' : 'CONFIRMED'
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const totalQty = chickenQuantity + muttonQuantity;
  const previewTotal =
    chickenQuantity * BIRYANI_PRICES.CHICKEN +
    muttonQuantity * BIRYANI_PRICES.MUTTON +
    Math.round(extraChicken65Kg * EXTRA_CHICKEN_65_PRICE_PER_KG);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim()) {
      setError('Customer name is required.');
      return;
    }
    if (!/^\d{10}$/.test(customerPhone)) {
      setError('Phone number must be exactly 10 digits.');
      return;
    }
    if (totalQty < 1 && extraChicken65Kg <= 0) {
      setError('Please enter at least 1 bucket or additional Chicken 65 kg.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          chickenQuantity,
          muttonQuantity,
          extraChicken65Kg,
          ...(isSuperAdmin ? { areaCode } : {}),
          paymentMethod,
          paymentStatus,
          extra65PaymentStatus: extraChicken65Kg > 0 ? extra65PaymentStatus : 'NONE',
          ...(order.status !== 'PENDING_SUPER_ADMIN_APPROVAL' && order.status !== 'REJECTED'
            ? { status }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to update order.');
        return;
      }
      await onSaved();
      onClose();
    } catch {
      setError('Network error while saving order.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="glass-card max-h-[90vh] w-full max-w-lg space-y-3.5 overflow-y-auto rounded-3xl border border-amber-400/35 p-6"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
              Edit Order
            </span>
            <h3 className="font-serif text-xl font-bold text-white">{order.orderCode}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/5 p-2 text-amber-100 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-400/40 bg-red-500/20 px-3 py-2 text-xs text-red-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold uppercase text-amber-200/80">
              Customer Name
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-amber-200/80">
              Phone (10 digits)
            </label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              required
              value={customerPhone}
              onChange={(e) =>
                setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-amber-200/80">
              Email ID
            </label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-amber-200/80">
              Chicken Qty (₹{BIRYANI_PRICES.CHICKEN.toLocaleString('en-IN')})
            </label>
            <input
              type="number"
              min={0}
              required
              value={chickenQuantity}
              onChange={(e) => setChickenQuantity(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-amber-200/80">
              Mutton Qty (₹{BIRYANI_PRICES.MUTTON.toLocaleString('en-IN')})
            </label>
            <input
              type="number"
              min={0}
              required
              value={muttonQuantity}
              onChange={(e) => setMuttonQuantity(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold uppercase text-amber-300">
              Additional Chicken 65 (kg only • ₹{EXTRA_CHICKEN_65_PRICE_PER_KG}/kg)
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={extraChicken65Kg}
              onChange={(e) => {
                const nextKg = Math.max(0, Number(e.target.value) || 0);
                if (extraChicken65Kg <= 0 && nextKg > 0 && paymentStatus === 'PAID') {
                  setExtra65PaymentStatus('PENDING');
                }
                setExtraChicken65Kg(nextKg);
              }}
              className="w-full rounded-xl border border-amber-400/35 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          {isSuperAdmin && (
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-amber-200/80">
                Assigned Hub
              </label>
              <select
                value={areaCode}
                onChange={(e) => setAreaCode(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
              >
                <option value="A">Thirunindravur</option>
                <option value="B">Avadi</option>
                <option value="C">Padi</option>
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-amber-200/80">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            >
              <option value="COD">COD</option>
              <option value="RAZORPAY">RAZORPAY</option>
              <option value="UPI">UPI</option>
              <option value="CARD">CARD</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-amber-200/80">
              Biryani Payment Status
            </label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            >
              <option value="PAID">PAID</option>
              <option value="PENDING">PENDING</option>
              <option value="REFUNDED">REFUNDED</option>
            </select>
          </div>

          {extraChicken65Kg > 0 && (
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-amber-300">
                Extra Chicken 65 Payment (₹
                {Math.round(extraChicken65Kg * EXTRA_CHICKEN_65_PRICE_PER_KG).toLocaleString('en-IN')}
                )
              </label>
              <select
                value={extra65PaymentStatus}
                onChange={(e) =>
                  setExtra65PaymentStatus(e.target.value as 'PENDING' | 'PAID')
                }
                className="w-full rounded-xl border border-amber-400/40 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
              >
                <option value="PENDING">PENDING</option>
                <option value="PAID">PAID</option>
              </select>
            </div>
          )}

          {order.status !== 'PENDING_SUPER_ADMIN_APPROVAL' &&
            order.status !== 'REJECTED' && (
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-amber-200/80">
                  Fulfillment
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
                >
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="OUT_FOR_DELIVERY">Ready to Pickup</option>
                </select>
              </div>
            )}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-amber-400/25 bg-black/40 px-4 py-2.5 text-xs">
          <span className="text-amber-200/75">Updated Total Amount</span>
          <span className="font-serif text-lg font-extrabold text-amber-300">
            ₹{previewTotal.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#C80815] to-amber-600 py-2.5 text-xs font-bold text-white hover:brightness-110 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" /> Save Changes
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
