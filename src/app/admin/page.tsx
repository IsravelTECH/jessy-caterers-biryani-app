'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LogOut,
  Package,
  IndianRupee,
  Truck,
  CheckCircle2,
  MapPin,
  Phone,
  RefreshCw,
  MessageCircle,
  Search,
  Pencil,
  FileSpreadsheet,
  FileText,
  PlusCircle,
} from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { buildCustomerWhatsAppUrl } from '@/lib/whatsapp';
import { formatIndianPhone } from '@/lib/phone';
import { getOrderBreakdown, getOrderPaymentSplit } from '@/lib/pricing';
import { sortOrdersList, type OrderSortOption } from '@/lib/sortOrders';
import { exportOrdersToExcel, exportOrdersToPdf } from '@/lib/exportOrders';
import { EditOrderModal } from '@/components/admin/EditOrderModal';
import { AddManualOrderModal } from '@/components/admin/AddManualOrderModal';

const HUB_NAMES: Record<string, string> = {
  A: 'Thirunindravur',
  B: 'Avadi',
  C: 'Padi',
};

export default function AreaAdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [areaProfile, setAreaProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [isAddOrderOpen, setIsAddOrderOpen] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | 'PAID' | 'PENDING'>('ALL');
  const [fulfillmentFilter, setFulfillmentFilter] = useState<
    'ALL' | 'CONFIRMED' | 'OUT_FOR_DELIVERY'
  >('ALL');
  const [onlyExtra65, setOnlyExtra65] = useState(false);
  const [sortBy, setSortBy] = useState<OrderSortOption>('DATE_DESC');

  // Track WhatsApp clicks -> Send -> Resent
  const [sentWhatsAppIds, setSentWhatsAppIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem('jc_whatsapp_sent_ids');
      if (saved) setSentWhatsAppIds(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const markWhatsAppSent = (orderId: string) => {
    setSentWhatsAppIds((prev) => {
      const next = { ...prev, [orderId]: true };
      try {
        localStorage.setItem('jc_whatsapp_sent_ids', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await fetch('/api/auth/me');
      const meData = await meRes.json();
      if (!meData.user) {
        router.push('/login');
        return;
      }
      if (meData.user.role === 'SUPER_ADMIN') {
        router.push('/super-admin');
        return;
      }
      setUser(meData.user);

      const [ordersRes, cfgRes] = await Promise.all([
        fetch('/api/orders', { cache: 'no-store' }),
        fetch('/api/config', { cache: 'no-store' }),
      ]);
      const ordersData = await ordersRes.json();
      const cfgData = await cfgRes.json();

      setOrders(ordersData.orders || []);
      const found = (cfgData.areaAdmins || []).find(
        (a: any) => a.areaCode === meData.user.areaCode
      );
      setAreaProfile(found || null);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateOrderStatus = async (id: string, status: string) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    loadData();
  };

  const togglePayment = async (id: string, current: string) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentStatus: current === 'PAID' ? 'PENDING' : 'PAID' }),
    });
    loadData();
  };

  const toggleExtra65Payment = async (orderId: string, current: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        extra65PaymentStatus: current === 'PAID' ? 'PENDING' : 'PAID',
      }),
    });
    loadData();
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const hubName = HUB_NAMES[user?.areaCode] || 'Hub';

  const activeOrders = orders.filter(
    (o) => o.status !== 'REJECTED' && o.status !== 'PENDING_SUPER_ADMIN_APPROVAL'
  );
  const totalBuckets = activeOrders.reduce((sum, o) => sum + o.quantity, 0);
  const totalChickenBuckets = activeOrders.reduce(
    (sum, o) => sum + getOrderBreakdown(o).chickenQty,
    0
  );
  const totalMuttonBuckets = activeOrders.reduce(
    (sum, o) => sum + getOrderBreakdown(o).muttonQty,
    0
  );
  const totalExtra65Kg = activeOrders.reduce(
    (sum, o) => sum + getOrderBreakdown(o).extraChicken65Kg,
    0
  );
  const extra65OrderCount = activeOrders.filter(
    (o) => getOrderBreakdown(o).extraChicken65Kg > 0
  ).length;
  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const paidTotal = activeOrders.reduce(
    (sum, o) => sum + getOrderPaymentSplit(o).paidAmount,
    0
  );
  const unpaidTotal = activeOrders.reduce(
    (sum, o) => sum + getOrderPaymentSplit(o).pendingAmount,
    0
  );
  const readyCount = activeOrders.filter((o) => o.status === 'OUT_FOR_DELIVERY').length;

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = orders.filter((o) => {
      const split = getOrderPaymentSplit(o);
      if (paymentFilter === 'PAID' && (o.paymentStatus !== 'PAID' || split.pendingAmount > 0)) return false;
      if (paymentFilter === 'PENDING' && split.pendingAmount <= 0 && o.paymentStatus !== 'PENDING') return false;
      if (fulfillmentFilter !== 'ALL' && o.status !== fulfillmentFilter) return false;
      if (onlyExtra65 && getOrderBreakdown(o).extraChicken65Kg <= 0) return false;
      if (!q) return true;
      const dt = o.createdAt ? new Date(o.createdAt) : null;
      const dateTokens = dt
        ? [
            dt.toLocaleString('en-IN', {
              timeZone: 'Asia/Kolkata',
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            }),
            dt.toLocaleDateString('en-IN', {
              timeZone: 'Asia/Kolkata',
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            }),
            dt.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }),
          ]
            .join(' ')
            .toLowerCase()
        : '';
      return (
        String(o.orderCode || '').toLowerCase().includes(q) ||
        String(o.customerName || '').toLowerCase().includes(q) ||
        String(o.customerPhone || '').toLowerCase().includes(q) ||
        String(o.customerEmail || '').toLowerCase().includes(q) ||
        dateTokens.includes(q)
      );
    });
    return sortOrdersList(filtered, sortBy);
  }, [orders, searchQuery, paymentFilter, fulfillmentFilter, onlyExtra65, sortBy]);

  return (
    <div className="min-h-screen bg-[#110707]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full border border-amber-400/40 bg-[#C80815]/30 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
              {hubName} Hub Admin Dashboard
            </span>
            <h1 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">
              {hubName} Hub
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsAddOrderOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#C80815] to-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg hover:brightness-110"
            >
              <PlusCircle className="h-3.5 w-3.5" /> Add Manual Order
            </button>
            <button
              onClick={loadData}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-amber-100 hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-2.5 text-xs font-bold text-red-200 hover:bg-red-500/25"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Hub Details */}
        {areaProfile && (
          <div className="glass-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-xs text-amber-100/90">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-amber-400" />
              <span>
                <strong>{hubName} Hub:</strong> {areaProfile.address}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-amber-400" />
              <span>
                <strong>Contact:</strong> {formatIndianPhone(areaProfile.phone)}
              </span>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <motion.div whileHover={{ y: -3 }} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">{hubName} Total Buckets</span>
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-3xl font-extrabold text-white">
              {totalBuckets.toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-amber-200/80">
              Chicken: <span className="text-white">{totalChickenBuckets}</span> • Mutton:{' '}
              <span className="text-white">{totalMuttonBuckets}</span>
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-orange-200/90">
              65: <span className="text-white">{totalBuckets * 16} Pcs</span> • Extra 65:{' '}
              <span className="text-white">{totalExtra65Kg} kg</span> ({extra65OrderCount})
            </p>
          </motion.div>

          <motion.div whileHover={{ y: -3 }} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">Chicken / Mutton</span>
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-2xl font-extrabold text-white">
              {totalChickenBuckets} <span className="text-sm font-normal text-amber-200/75">Chicken</span>
            </p>
            <p className="font-serif text-2xl font-extrabold text-amber-300">
              {totalMuttonBuckets} <span className="text-sm font-normal text-amber-200/75">Mutton</span>
            </p>
          </motion.div>

          <motion.div whileHover={{ y: -3 }} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">{hubName} Revenue</span>
              <IndianRupee className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-3xl font-extrabold text-white">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-[11px] font-semibold">
              <span className="text-emerald-300">
                Paid: ₹{paidTotal.toLocaleString('en-IN')}
              </span>{' '}
              •{' '}
              <span className="text-amber-300">
                Unpaid: ₹{unpaidTotal.toLocaleString('en-IN')}
              </span>
            </p>
          </motion.div>

          <motion.div whileHover={{ y: -3 }} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-emerald-300">
              <span className="text-xs font-bold uppercase">Ready to Pickup</span>
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-3xl font-extrabold text-white">
              {readyCount} / {activeOrders.length}
            </p>
          </motion.div>
        </div>

        {/* Orders Table */}
        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="flex flex-col gap-4 border-b border-white/10 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="font-serif text-xl font-bold text-white">
              {hubName} Orders ({filteredOrders.length})
            </h2>

            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-amber-300/70" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Order ID, Name, Phone, Date..."
                  className="w-full rounded-xl border border-white/15 bg-black/50 py-2 pl-8 pr-3 text-xs text-white placeholder-white/40 outline-none focus:border-amber-400"
                />
              </div>

              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value as 'ALL' | 'PAID' | 'PENDING')}
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs font-semibold text-amber-100 outline-none focus:border-amber-400 sm:w-auto"
              >
                <option value="ALL">All Payments</option>
                <option value="PAID">Paid Only</option>
                <option value="PENDING">Pending Only</option>
              </select>

              <select
                value={fulfillmentFilter}
                onChange={(e) =>
                  setFulfillmentFilter(
                    e.target.value as 'ALL' | 'CONFIRMED' | 'OUT_FOR_DELIVERY'
                  )
                }
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs font-semibold text-amber-100 outline-none focus:border-amber-400 sm:w-auto"
              >
                <option value="ALL">All Fulfillment</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="OUT_FOR_DELIVERY">Ready to Pickup</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as OrderSortOption)}
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs font-semibold text-amber-100 outline-none focus:border-amber-400 sm:w-auto"
              >
                <option value="DATE_DESC">Date: Newest First (Desc)</option>
                <option value="DATE_ASC">Date: Oldest First (Asc)</option>
                <option value="ORDER_ASC">Order No: Ascending</option>
                <option value="ORDER_DESC">Order No: Descending</option>
                <option value="NAME_ASC">Name: A to Z (Asc)</option>
                <option value="NAME_DESC">Name: Z to A (Desc)</option>
                <option value="AMOUNT_DESC">Amount: High to Low (Desc)</option>
                <option value="AMOUNT_ASC">Amount: Low to High (Asc)</option>
              </select>

              <button
                type="button"
                onClick={() => setOnlyExtra65((v) => !v)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  onlyExtra65
                    ? 'border-orange-400 bg-orange-500/25 text-orange-200'
                    : 'border-white/15 bg-black/50 text-amber-100/80 hover:bg-white/10'
                }`}
              >
                {onlyExtra65 ? '✓ Extra 65 Only' : 'Extra 65 Only'}
              </button>

              <button
                type="button"
                onClick={() =>
                  exportOrdersToExcel(
                    filteredOrders,
                    `jessy-caterers-${hubName.toLowerCase()}-orders`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
              </button>

              <button
                type="button"
                onClick={() =>
                  exportOrdersToPdf(filteredOrders, `${hubName} Hub Orders Report`)
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25"
              >
                <FileText className="h-3.5 w-3.5" /> PDF
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/40 uppercase tracking-wider text-amber-300/80">
                <tr>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Date &amp; Time</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Buckets</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">Fulfillment</th>
                  <th className="px-5 py-3.5">WhatsApp</th>
                  <th className="px-5 py-3.5">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-amber-50">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-amber-200/60">
                      Loading {hubName} orders...
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-amber-200/60">
                      No matching orders in {hubName}.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const isSent = !!sentWhatsAppIds[order.id];
                    const breakdown = getOrderBreakdown(order);
                    return (
                      <tr key={order.id} className="hover:bg-white/5">
                        <td className="px-5 py-4 font-bold text-amber-300">
                          {order.orderCode}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-amber-100/80">
                          {order.createdAt ? (
                            <>
                              <div className="font-semibold text-white">
                                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                  timeZone: 'Asia/Kolkata',
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </div>
                              <div className="text-[11px] text-amber-200/70">
                                {new Date(order.createdAt).toLocaleTimeString('en-IN', {
                                  timeZone: 'Asia/Kolkata',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  hour12: true,
                                })}
                              </div>
                            </>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-semibold text-white">{order.customerName}</div>
                          <div className="text-[11px] text-amber-200/70">
                            {formatIndianPhone(order.customerPhone)}
                          </div>
                          {order.customerEmail && (
                            <div className="text-[11px] text-amber-100/60">
                              {order.customerEmail}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 font-extrabold text-white">
                          <div className="whitespace-nowrap">{breakdown.formulaText}</div>
                          <div className="text-[10px] font-semibold text-amber-200/75">
                            {breakdown.label} • Total to Pay
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] font-bold">
                            {breakdown.totalQty > 0 && (
                              <span className="rounded-md border border-amber-400/30 bg-amber-500/10 px-1.5 py-0.5 text-amber-200">
                                65: {breakdown.totalQty * 16} Pcs
                              </span>
                            )}
                            {breakdown.extraChicken65Kg > 0 && (
                              <span className="rounded-md border border-orange-400/45 bg-orange-500/20 px-1.5 py-0.5 text-orange-200">
                                +{breakdown.extraChicken65Kg} kg Extra 65 (₹{breakdown.extraChicken65Amount.toLocaleString('en-IN')})
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {(() => {
                            const split = getOrderPaymentSplit(order);
                            return (
                              <div className="flex flex-col items-start gap-1">
                                <button
                                  onClick={() => togglePayment(order.id, order.paymentStatus)}
                                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                    order.paymentStatus === 'PAID'
                                      ? 'border border-emerald-400/30 bg-emerald-500/20 text-emerald-300'
                                      : 'border border-amber-400/30 bg-amber-500/20 text-amber-300'
                                  }`}
                                >
                                  {order.paymentMethod} • {order.paymentStatus}
                                  {split.isPartialPending
                                    ? ` (₹${split.paidAmount.toLocaleString('en-IN')})`
                                    : ''}
                                </button>
                                {split.extra65Amount > 0 && split.extra65Status !== 'NONE' && (
                                  <button
                                    onClick={() =>
                                      toggleExtra65Payment(order.id, split.extra65Status)
                                    }
                                    title="Click to toggle Extra Chicken 65 payment status"
                                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                                      split.extra65Status === 'PAID'
                                        ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                                        : 'border-red-400/50 bg-red-500/20 text-red-200'
                                    }`}
                                  >
                                    +65 {split.extra65Status} (₹
                                    {split.extra65Amount.toLocaleString('en-IN')})
                                  </button>
                                )}
                              </div>
                            );
                          })()}
                        </td>
                        <td className="px-5 py-4">
                          {order.status === 'PENDING_SUPER_ADMIN_APPROVAL' ||
                          order.status === 'REJECTED' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                              <Truck className="h-3 w-3" /> {order.status.replaceAll('_', ' ')}
                            </span>
                          ) : (
                            <select
                              value={
                                order.status === 'OUT_FOR_DELIVERY'
                                  ? 'OUT_FOR_DELIVERY'
                                  : 'CONFIRMED'
                              }
                              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                              className="rounded-xl border border-amber-400/30 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white outline-none"
                            >
                              <option value="CONFIRMED">Confirmed</option>
                              <option value="OUT_FOR_DELIVERY">Ready to Pickup</option>
                            </select>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <a
                            href={buildCustomerWhatsAppUrl(order, areaProfile)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => markWhatsAppSent(order.id)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                              isSent
                                ? 'border-amber-400/40 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                                : 'border-emerald-400/40 bg-emerald-600/25 text-emerald-200 hover:bg-emerald-600/40'
                            }`}
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            {isSent ? 'Resent' : 'Send'}
                          </a>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            {/* TODO: Uncomment Paid Invoice PDF button when ready
                            {order.paymentStatus === 'PAID' && (
                              <a
                                href={`/api/orders/${encodeURIComponent(order.orderCode)}/invoice`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Download Paid Invoice PDF"
                                className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 p-2 text-emerald-300 transition hover:bg-emerald-500/30"
                              >
                                <FileText className="h-3.5 w-3.5" />
                              </a>
                            )}
                            */}
                            <button
                              type="button"
                              title="Edit Order"
                              onClick={() => setEditingOrder(order)}
                              className="rounded-lg border border-amber-400/30 bg-amber-500/15 p-2 text-amber-200 transition hover:bg-amber-500/30"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {editingOrder && (
        <EditOrderModal
          order={editingOrder}
          isSuperAdmin={false}
          onClose={() => setEditingOrder(null)}
          onSaved={loadData}
        />
      )}

      {isAddOrderOpen && (
        <AddManualOrderModal
          isSuperAdmin={false}
          defaultAreaCode={user?.areaCode || 'A'}
          onClose={() => setIsAddOrderOpen(false)}
          onCreated={loadData}
        />
      )}
    </div>
  );
}
