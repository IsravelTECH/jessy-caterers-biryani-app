'use client';

import React, { useEffect, useState, useCallback } from 'react';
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
} from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { buildCustomerWhatsAppUrl } from '@/lib/whatsapp';

export default function AreaAdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [areaProfile, setAreaProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const activeOrders = orders.filter(
    (o) => o.status !== 'REJECTED' && o.status !== 'PENDING_SUPER_ADMIN_APPROVAL'
  );
  const totalBuckets = activeOrders.reduce((sum, o) => sum + o.quantity, 0);
  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const deliveredCount = activeOrders.filter((o) => o.status === 'DELIVERED').length;

  return (
    <div className="min-h-screen bg-[#110707]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full border border-amber-400/40 bg-[#C80815]/30 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
              Area {user?.areaCode} Admin Dashboard
            </span>
            <h1 className="mt-2 font-serif text-3xl font-bold text-white">
              {user?.displayName || 'Area Hub'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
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

        {/* Area Hub Details */}
        {areaProfile && (
          <div className="glass-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-xs text-amber-100/90">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-amber-400" />
              <span>
                <strong>Hub:</strong> {areaProfile.address}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-amber-400" />
              <span>
                <strong>Contact:</strong> {areaProfile.phone}
              </span>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <motion.div whileHover={{ y: -3 }} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">Area {user?.areaCode} Buckets</span>
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-3xl font-extrabold text-white">
              {totalBuckets.toLocaleString()}
            </p>
          </motion.div>

          <motion.div whileHover={{ y: -3 }} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-xs font-bold uppercase">Area Revenue</span>
              <IndianRupee className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-3xl font-extrabold text-white">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </p>
          </motion.div>

          <motion.div whileHover={{ y: -3 }} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-emerald-300">
              <span className="text-xs font-bold uppercase">Delivered Orders</span>
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-3xl font-extrabold text-white">
              {deliveredCount} / {activeOrders.length}
            </p>
          </motion.div>
        </div>

        {/* Orders Table */}
        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="border-b border-white/10 px-6 py-4">
            <h2 className="font-serif text-xl font-bold text-white">
              Area {user?.areaCode} Orders ({orders.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/40 uppercase tracking-wider text-amber-300/80">
                <tr>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Address</th>
                  <th className="px-5 py-3.5">Buckets</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">Fulfillment</th>
                  <th className="px-5 py-3.5">WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-amber-50">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-amber-200/60">
                      Loading Area {user?.areaCode} orders...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-amber-200/60">
                      No orders in Area {user?.areaCode} yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-white/5">
                      <td className="px-5 py-4 font-bold text-amber-300">
                        {order.orderCode}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-white">{order.customerName}</div>
                        <div className="text-[11px] text-amber-200/70">{order.customerPhone}</div>
                        {order.customerEmail && (
                          <div className="text-[11px] text-amber-100/60">{order.customerEmail}</div>
                        )}
                      </td>
                      <td className="max-w-xs px-5 py-4 text-amber-100/80">
                        {order.address} ({order.pincode})
                      </td>
                      <td className="px-5 py-4 font-extrabold text-white">
                        <div>{order.quantity}</div>
                        <div className="text-[10px] font-semibold text-amber-300">
                          {order.biryaniType || 'CHICKEN'}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => togglePayment(order.id, order.paymentStatus)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            order.paymentStatus === 'PAID'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                          }`}
                        >
                          {order.paymentMethod} • {order.paymentStatus}
                        </button>
                      </td>
                      <td className="px-5 py-4">
                        {order.status === 'PENDING_SUPER_ADMIN_APPROVAL' ||
                        order.status === 'REJECTED' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                            <Truck className="h-3 w-3" /> {order.status.replaceAll('_', ' ')}
                          </span>
                        ) : (
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                            className="rounded-xl border border-amber-400/30 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white outline-none"
                          >
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="PREPARING">PREPARING</option>
                            <option value="OUT_FOR_DELIVERY">READY FOR PICKUP</option>
                            <option value="DELIVERED">PICKED UP</option>
                          </select>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <a
                          href={buildCustomerWhatsAppUrl(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-600/25 px-3 py-1.5 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-600/40"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Send
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
