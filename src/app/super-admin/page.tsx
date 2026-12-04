'use client';

import React, { useEffect, useState, useCallback } from 'react';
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
} from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { formatIndianPhone } from '@/lib/phone';
import { buildCustomerWhatsAppUrl } from '@/lib/whatsapp';

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [campaign, setCampaign] = useState<any>(null);
  const [areaAdmins, setAreaAdmins] = useState<any[]>([]);
  const [areaFilter, setAreaFilter] = useState<'ALL' | 'A' | 'B' | 'C' | 'OTHER'>('ALL');
  const [editingAdmin, setEditingAdmin] = useState<any>(null);
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [notesByOrder, setNotesByOrder] = useState<Record<string, string>>({});
  const [decisionBusyId, setDecisionBusyId] = useState<string | null>(null);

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

  const overflowQueue = orders.filter(
    (o) => o.status === 'PENDING_SUPER_ADMIN_APPROVAL'
  );
  const approvedOrders = orders.filter(
    (o) => o.status !== 'REJECTED' && o.status !== 'PENDING_SUPER_ADMIN_APPROVAL'
  );
  const totalRevenue = approvedOrders.reduce((s, o) => s + o.totalAmount, 0);

  const filteredOrders =
    areaFilter === 'ALL'
      ? orders
      : orders.filter((o) => o.areaCode === areaFilter);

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
            <h1 className="mt-2 font-serif text-3xl font-bold text-white">
              Jessy Caterers — Christmas Biryani Control
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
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
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">Buckets Sold / Cap</span>
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-2xl font-extrabold text-white">
              {campaign?.totalSoldBuckets ?? 0} / {campaign?.maxBuckets ?? 1000}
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
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">Overflow Requests</span>
              <AlertTriangle className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-2xl font-extrabold text-amber-300">
              {overflowQueue.length} Pending
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-emerald-300">
              <span className="text-xs font-bold uppercase">Area Hubs</span>
              <Users className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-2xl font-extrabold text-white">
              A • B • C Active
            </p>
          </div>
        </div>

        {/* > 2,000 BUCKET OVERFLOW APPROVAL QUEUE */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-3xl border border-amber-400/45 bg-gradient-to-br from-[#2d1208]/90 to-[#160808]/95 p-6 shadow-2xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-amber-300" />
              <h2 className="font-serif text-xl font-bold text-white">
                {/* TODO: Uncomment 'Other Locations &' when OTHER option is enabled */}
                &gt; 1,000 Bucket Overflow Approval Queue ({overflowQueue.length})
              </h2>
            </div>
          </div>

          {overflowQueue.length === 0 ? (
            <p className="text-xs text-amber-100/70">
              No pending overflow requests right now. Whenever an order crosses the 1,000-bucket cap, it will appear here for your Accept / Reject decision (and automatically email the customer).
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {overflowQueue.map((reqOrder) => {
                const isOther = reqOrder.areaCode === 'OTHER';
                const isBusy = decisionBusyId === reqOrder.id;
                return (
                  <div
                    key={reqOrder.id}
                    className="rounded-2xl border border-amber-400/30 bg-black/45 p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-amber-300">
                          {reqOrder.orderCode} •{' '}
                          {isOther ? 'Other Location' : `Area ${reqOrder.areaCode}`}
                        </span>
                        <h3 className="font-serif text-lg font-bold text-white">
                          {reqOrder.customerName} ({reqOrder.quantity} Bucket
                          {reqOrder.quantity > 1 ? 's' : ''})
                        </h3>
                        <p className="text-xs text-amber-100/75">
                          {reqOrder.customerPhone}
                          {reqOrder.customerEmail ? ` • ${reqOrder.customerEmail}` : ''}
                        </p>
                        <p className="mt-1 text-xs font-medium text-amber-200/90">
                          {reqOrder.address} ({reqOrder.pincode})
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          isOther
                            ? 'bg-sky-500/20 text-sky-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {isOther
                          ? 'Other Location'
                          : `+${reqOrder.overflowBuckets} Over Cap`}
                      </span>
                    </div>

                    <input
                      type="text"
                      value={notesByOrder[reqOrder.id] || ''}
                      onChange={(e) =>
                        setNotesByOrder((prev) => ({
                          ...prev,
                          [reqOrder.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional note / reason to include in customer email..."
                      className="mt-3 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-amber-100/40"
                    />

                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-xs font-bold text-white">
                        ₹{reqOrder.totalAmount.toLocaleString('en-IN')} ({reqOrder.paymentMethod})
                      </span>
                      <div className="flex gap-2">
                        <button
                          disabled={isBusy}
                          onClick={() => handleApproval(reqOrder.id, 'ACCEPT')}
                          className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" /> Accept &amp; Email
                        </button>
                        <button
                          disabled={isBusy}
                          onClick={() => handleApproval(reqOrder.id, 'REJECT')}
                          className="flex items-center gap-1 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" /> Reject &amp; Email
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.section>

        {/* AREA ADMINS A / B / C MANAGEMENT */}
        <section className="mb-8">
          <h2 className="mb-4 font-serif text-xl font-bold text-white">
            Area Admins (A, B, C) — Live Customer Details
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {areaAdmins.map((adm) => {
              const areaBuckets = approvedOrders
                .filter((o) => o.areaCode === adm.areaCode)
                .reduce((s, o) => s + o.quantity, 0);
              return (
                <div key={adm.areaCode} className="glass-card rounded-2xl p-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-serif text-lg font-bold text-amber-300">
                      Area {adm.areaCode}
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-white">
                      {areaBuckets} Buckets
                    </span>
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs text-amber-100/85">
                    <p className="font-bold text-white">{adm.adminName}</p>
                    <p>{formatIndianPhone(adm.phone)}</p>
                    <p className="text-amber-100/70">{adm.address}</p>
                  </div>
                  <button
                    onClick={() => setEditingAdmin({ ...adm })}
                    className="mt-4 w-full rounded-xl border border-amber-400/30 bg-white/5 py-2 text-xs font-bold text-amber-200 hover:bg-white/15"
                  >
                    Edit Area {adm.areaCode} Details
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Edit Area Admin Modal */}
        {editingAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <form
              onSubmit={handleSaveAdmin}
              className="glass-card w-full max-w-md space-y-3 rounded-3xl p-6"
            >
              <h3 className="font-serif text-xl font-bold text-white">
                Edit Area {editingAdmin.areaCode} Admin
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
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
                  {f === 'ALL'
                    ? 'All Locations'
                    : f === 'A'
                      ? 'Thirunindravur'
                      : f === 'B'
                        ? 'Avadi'
                        : f === 'C'
                          ? 'Padi'
                          : 'Other'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/40 uppercase tracking-wider text-amber-300/80">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Area</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Buckets</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-amber-50">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-white/5">
                    <td className="px-5 py-3.5 font-bold text-amber-300">{o.orderCode}</td>
                    <td className="px-5 py-3.5 font-bold">
                      {o.areaCode === 'A'
                        ? 'Thirunindravur'
                        : o.areaCode === 'B'
                          ? 'Avadi'
                          : o.areaCode === 'C'
                            ? 'Padi'
                            : 'Other'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div>{o.customerName} ({o.customerPhone})</div>
                      {o.customerEmail && (
                        <div className="text-[11px] text-amber-200/60">{o.customerEmail}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-extrabold">
                      {o.quantity} ({o.biryaniType || 'CHICKEN'})
                    </td>
                    <td className="px-5 py-3.5">
                      ₹{o.totalAmount.toLocaleString('en-IN')} ({o.paymentMethod})
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      {o.status.replaceAll('_', ' ')}
                    </td>
                    <td className="px-5 py-3.5">
                      <a
                        href={buildCustomerWhatsAppUrl(o)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-600/25 px-3 py-1.5 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-600/40"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Send
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
