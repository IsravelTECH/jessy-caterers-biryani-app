'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Crown,
  LogOut,
  Check,
  X,
  AlertTriangle,
  Package,
  IndianRupee,
  Users,
  RefreshCw,
  Save,
  MessageCircle,
  Search,
  Pencil,
  Trash2,
  FileSpreadsheet,
  FileText,
  PlusCircle,
} from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { formatIndianPhone } from '@/lib/phone';
import { getOrderBreakdown, getOrderPaymentSplit } from '@/lib/pricing';
import { sortOrdersList, type OrderSortOption } from '@/lib/sortOrders';
import { exportOrdersToExcel, exportOrdersToPdf } from '@/lib/exportOrders';
import { buildCustomerWhatsAppUrl } from '@/lib/whatsapp';
import { EditOrderModal } from '@/components/admin/EditOrderModal';
import { AddManualOrderModal } from '@/components/admin/AddManualOrderModal';

const HUB_NAMES: Record<string, string> = {
  A: 'Thirunindravur',
  B: 'Avadi',
  C: 'Padi',
};

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [campaign, setCampaign] = useState<any>(null);
  const [areaAdmins, setAreaAdmins] = useState<any[]>([]);
  const [areaFilter, setAreaFilter] = useState<'ALL' | 'A' | 'B' | 'C' | 'OTHER'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | 'PAID' | 'PENDING'>('ALL');
  const [fulfillmentFilter, setFulfillmentFilter] = useState<
    'ALL' | 'CONFIRMED' | 'OUT_FOR_DELIVERY'
  >('ALL');
  const [onlyExtra65, setOnlyExtra65] = useState(false);
  const [sortBy, setSortBy] = useState<OrderSortOption>('DATE_DESC');
  const [sentWhatsAppIds, setSentWhatsAppIds] = useState<Record<string, boolean>>({});
  const [editingAdmin, setEditingAdmin] = useState<any>(null);
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [isAddOrderOpen, setIsAddOrderOpen] = useState(false);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const [notesByOrder, setNotesByOrder] = useState<Record<string, string>>({});
  const [decisionBusyId, setDecisionBusyId] = useState<string | null>(null);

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

  const loadAll = useCallback(async () => {
    const meRes = await fetch('/api/auth/me');
    const meData = await meRes.json();
    if (!meData.user || meData.user.role !== 'SUPER_ADMIN') {
      router.push('/login');
      return;
    }

    const [ordersRes, cfgRes] = await Promise.all([
      fetch('/api/orders', { cache: 'no-store' }),
      fetch('/api/config', { cache: 'no-store' }),
    ]);
    const ordersData = await ordersRes.json();
    const cfgData = await cfgRes.json();
    setOrders(ordersData.orders || []);
    setCampaign(cfgData.campaign || null);
    setAreaAdmins(cfgData.areaAdmins || []);
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleApproval = async (orderId: string, decision: 'ACCEPT' | 'REJECT') => {
    setDecisionBusyId(orderId);
    try {
      await fetch('/api/super-admin/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          decision,
          note: notesByOrder[orderId]?.trim() || undefined,
        }),
      });
      await loadAll();
    } finally {
      setDecisionBusyId(null);
    }
  };

  const handleSaveAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;
    setSavingAdmin(true);
    try {
      await fetch('/api/super-admin/admins', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingAdmin),
      });
      setEditingAdmin(null);
      loadAll();
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const handleDeleteOrder = async (order: any) => {
    if (
      !window.confirm(
        `Remove order ${order.orderCode} (${order.customerName}) from dashboard? (Data will remain saved in the database.)`
      )
    ) {
      return;
    }
    setDeletingOrderId(order.id);
    try {
      await fetch(`/api/orders/${order.id}`, { method: 'DELETE' });
      await loadAll();
    } finally {
      setDeletingOrderId(null);
    }
  };

  const overflowQueue = orders.filter(
    (o) => o.status === 'PENDING_SUPER_ADMIN_APPROVAL'
  );
  const approvedOrders = orders.filter(
    (o) => o.status !== 'REJECTED' && o.status !== 'PENDING_SUPER_ADMIN_APPROVAL'
  );
  const totalRevenue = approvedOrders.reduce((s, o) => s + o.totalAmount, 0);
  const paidTotal = approvedOrders.reduce(
    (s, o) => s + getOrderPaymentSplit(o).paidAmount,
    0
  );
  const unpaidTotal = approvedOrders.reduce(
    (s, o) => s + getOrderPaymentSplit(o).pendingAmount,
    0
  );
  const totalChickenBuckets = approvedOrders.reduce(
    (s, o) => s + getOrderBreakdown(o).chickenQty,
    0
  );
  const totalMuttonBuckets = approvedOrders.reduce(
    (s, o) => s + getOrderBreakdown(o).muttonQty,
    0
  );
  const totalExtra65Kg = approvedOrders.reduce(
    (s, o) => s + getOrderBreakdown(o).extraChicken65Kg,
    0
  );
  const extra65OrderCount = approvedOrders.filter(
    (o) => getOrderBreakdown(o).extraChicken65Kg > 0
  ).length;

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = orders.filter((o) => {
      if (areaFilter !== 'ALL' && o.areaCode !== areaFilter) return false;
      const split = getOrderPaymentSplit(o);
      if (paymentFilter === 'PAID' && split.pendingAmount > 0) return false;
      if (paymentFilter === 'PAID' && o.paymentStatus !== 'PAID') return false;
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
  }, [orders, areaFilter, paymentFilter, fulfillmentFilter, onlyExtra65, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-[#110707]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Crown className="h-3.5 w-3.5" /> Super Admin Command Center
            </span>
            <h1 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">
              Jessy Caterers — Christmas Biryani Control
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
              onClick={loadAll}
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

        {/* Global KPIs */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">Buckets Sold / Cap</span>
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-2xl font-extrabold text-white">
              {campaign?.totalSoldBuckets ?? 0} / {campaign?.maxBuckets ?? 1000}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-amber-200/80">
              Chicken: <span className="text-white">{totalChickenBuckets}</span> • Mutton:{' '}
              <span className="text-white">{totalMuttonBuckets}</span>
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-orange-200/90">
              65: <span className="text-white">{(totalChickenBuckets + totalMuttonBuckets) * 16} Pcs</span> • Extra 65:{' '}
              <span className="text-white">{totalExtra65Kg} kg</span> ({extra65OrderCount})
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">Total Revenue</span>
              <IndianRupee className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-2xl font-extrabold text-white">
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
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">Remaining Buckets</span>
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-2xl font-extrabold text-amber-300">
              {(campaign?.remainingBuckets ?? 1000).toLocaleString()} Left
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-emerald-300">
              <span className="text-xs font-bold uppercase">Active Hubs</span>
              <Users className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-lg font-extrabold text-white">
              Thirunindravur • Avadi • Padi
            </p>
          </div>
        </div>

        {/* HUB MANAGEMENT */}
        <section className="mb-8">
          <h2 className="mb-4 font-serif text-xl font-bold text-white">
            Hubs (Thirunindravur, Avadi, Padi) — Live Contact Details
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {areaAdmins.map((adm) => {
              const hubOrders = approvedOrders.filter((o) => o.areaCode === adm.areaCode);
              const areaBuckets = hubOrders.reduce((s, o) => s + o.quantity, 0);
              const areaChicken = hubOrders.reduce((s, o) => s + getOrderBreakdown(o).chickenQty, 0);
              const areaMutton = hubOrders.reduce((s, o) => s + getOrderBreakdown(o).muttonQty, 0);
              const areaExtra65Kg = hubOrders.reduce((s, o) => s + getOrderBreakdown(o).extraChicken65Kg, 0);
              const areaExtra65Orders = hubOrders.filter((o) => getOrderBreakdown(o).extraChicken65Kg > 0).length;
              const hubLabel = HUB_NAMES[adm.areaCode] || adm.zoneName;
              return (
                <div key={adm.areaCode} className="glass-card rounded-2xl p-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-serif text-lg font-bold text-amber-300">
                      {hubLabel}
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-white">
                      {areaBuckets} Buckets
                    </span>
                  </div>
                  <div className="mt-2.5 rounded-xl border border-amber-400/20 bg-black/35 px-3 py-2 text-[11px]">
                    <div className="flex items-center justify-between font-semibold text-amber-100/90">
                      <span>Chicken: {areaChicken} • Mutton: {areaMutton}</span>
                      <span className="text-amber-300">65: {areaBuckets * 16} Pcs</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between font-semibold text-orange-200">
                      <span>Extra Chicken 65</span>
                      <span>{areaExtra65Kg} kg ({areaExtra65Orders} orders)</span>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs text-amber-100/85">
                    <p className="font-bold text-white">{hubLabel} Hub</p>
                    <p>{formatIndianPhone(adm.phone)}</p>
                    <p className="text-amber-100/70">{adm.address}</p>
                  </div>
                  <button
                    onClick={() => setEditingAdmin({ ...adm })}
                    className="mt-4 w-full rounded-xl border border-amber-400/30 bg-white/5 py-2 text-xs font-bold text-amber-200 hover:bg-white/15"
                  >
                    Edit {hubLabel} Details
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Edit Hub Modal */}
        {editingAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <form
              onSubmit={handleSaveAdmin}
              className="glass-card w-full max-w-md space-y-3 rounded-3xl p-6"
            >
              <h3 className="font-serif text-xl font-bold text-white">
                Edit {HUB_NAMES[editingAdmin.areaCode] || 'Hub'} Details
              </h3>
              <input
                type="text"
                value={editingAdmin.adminName}
                onChange={(e) =>
                  setEditingAdmin({ ...editingAdmin, adminName: e.target.value })
                }
                placeholder="Admin Name"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs text-white"
              />
              <input
                type="text"
                value={editingAdmin.phone}
                onChange={(e) =>
                  setEditingAdmin({ ...editingAdmin, phone: e.target.value })
                }
                placeholder="Phone"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs text-white"
              />
              <textarea
                rows={2}
                value={editingAdmin.address}
                onChange={(e) =>
                  setEditingAdmin({ ...editingAdmin, address: e.target.value })
                }
                placeholder="Address"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-xs text-white"
              />
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={savingAdmin}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#C80815] py-2.5 text-xs font-bold text-white"
                >
                  <Save className="h-3.5 w-3.5" /> Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingAdmin(null)}
                  className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-bold text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Master Orders Table */}
        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="flex flex-col gap-4 border-b border-white/10 px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-bold text-white">
                All Orders ({filteredOrders.length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {/* TODO: Uncomment 'OTHER' when Other location option is enabled */}
                {(['ALL', 'A', 'B', 'C' /* , 'OTHER' */] as ('ALL' | 'A' | 'B' | 'C' | 'OTHER')[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setAreaFilter(f)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      areaFilter === f
                        ? 'bg-[#C80815] text-white'
                        : 'bg-white/5 text-amber-100 hover:bg-white/10'
                    }`}
                  >
                    {f === 'ALL' ? 'All Locations' : HUB_NAMES[f] || 'Other'}
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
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
                  exportOrdersToExcel(filteredOrders, 'jessy-caterers-all-orders')
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
              </button>

              <button
                type="button"
                onClick={() =>
                  exportOrdersToPdf(filteredOrders, 'All Hubs Christmas Biryani Orders')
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
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Date &amp; Time</th>
                  <th className="px-5 py-3">Hub</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Buckets</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Fulfillment</th>
                  <th className="px-5 py-3">WhatsApp</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-amber-50">
                {filteredOrders.map((o) => {
                  const isSent = !!sentWhatsAppIds[o.id];
                  const hubObj = areaAdmins.find((a) => a.areaCode === o.areaCode);
                  const breakdown = getOrderBreakdown(o);
                  const fulfillmentLabel =
                    o.status === 'OUT_FOR_DELIVERY'
                      ? 'Ready to Pickup'
                      : o.status === 'CONFIRMED'
                        ? 'Confirmed'
                        : o.status.replaceAll('_', ' ');
                  return (
                    <tr key={o.id} className="hover:bg-white/5">
                      <td className="px-5 py-3.5 font-bold text-amber-300">{o.orderCode}</td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-amber-100/80">
                        {o.createdAt ? (
                          <>
                            <div className="font-semibold text-white">
                              {new Date(o.createdAt).toLocaleDateString('en-IN', {
                                timeZone: 'Asia/Kolkata',
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </div>
                            <div className="text-[11px] text-amber-200/70">
                              {new Date(o.createdAt).toLocaleTimeString('en-IN', {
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
                      <td className="px-5 py-3.5 font-bold">
                        {HUB_NAMES[o.areaCode] || 'Other'}
                      </td>
                      <td className="px-5 py-3.5">
                        <div>
                          {o.customerName} ({formatIndianPhone(o.customerPhone)})
                        </div>
                        {o.customerEmail && (
                          <div className="text-[11px] text-amber-200/60">{o.customerEmail}</div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-extrabold">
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
                      <td className="px-5 py-3.5">
                        {(() => {
                          const split = getOrderPaymentSplit(o);
                          return (
                            <>
                              <div className="mb-1 font-bold text-white">
                                ₹{o.totalAmount.toLocaleString('en-IN')}
                              </div>
                              <div className="flex flex-wrap gap-1">
                                <span
                                  className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                    o.paymentStatus === 'PAID'
                                      ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                                      : o.paymentStatus === 'REFUNDED'
                                        ? 'border-red-400/40 bg-red-500/20 text-red-300'
                                        : 'border-amber-400/40 bg-amber-500/20 text-amber-300'
                                  }`}
                                >
                                  {o.paymentMethod} • {o.paymentStatus}
                                  {split.isPartialPending
                                    ? ` (₹${split.paidAmount.toLocaleString('en-IN')})`
                                    : ''}
                                </span>
                                {split.extra65Status === 'PENDING' && split.extra65Amount > 0 && (
                                  <span className="inline-block rounded-full border border-red-400/50 bg-red-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-red-200">
                                    +65 PENDING (₹{split.extra65Amount.toLocaleString('en-IN')})
                                  </span>
                                )}
                              </div>
                            </>
                          );
                        })()}
                      </td>
                      <td className="px-5 py-3.5 font-semibold">{fulfillmentLabel}</td>
                      <td className="px-5 py-3.5">
                        <a
                          href={buildCustomerWhatsAppUrl(o, hubObj)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => markWhatsAppSent(o.id)}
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
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          {/* TODO: Uncomment Paid Invoice PDF button when ready
                          {o.paymentStatus === 'PAID' && (
                            <a
                              href={`/api/orders/${encodeURIComponent(o.orderCode)}/invoice`}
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
                            onClick={() => setEditingOrder(o)}
                            className="rounded-lg border border-amber-400/30 bg-amber-500/15 p-2 text-amber-200 transition hover:bg-amber-500/30"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete Order"
                            disabled={deletingOrderId === o.id}
                            onClick={() => handleDeleteOrder(o)}
                            className="rounded-lg border border-red-400/30 bg-red-500/15 p-2 text-red-300 transition hover:bg-red-500/30 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {editingOrder && (
        <EditOrderModal
          order={editingOrder}
          isSuperAdmin
          onClose={() => setEditingOrder(null)}
          onSaved={loadAll}
        />
      )}

      {isAddOrderOpen && (
        <AddManualOrderModal
          isSuperAdmin
          onClose={() => setIsAddOrderOpen(false)}
          onCreated={loadAll}
        />
      )}
    </div>
  );
}
