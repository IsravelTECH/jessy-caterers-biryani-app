'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Package, Phone, MapPin, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { formatIndianPhone } from '@/lib/phone';
import { FestiveParticles } from '@/components/three/FestiveParticles';

export default function TrackOrderPage() {
  const [query, setQuery] = useState('');
  const [orders, setOrders] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const q = query.trim();
      const param = q.toUpperCase().startsWith('JC-')
        ? `orderCode=${encodeURIComponent(q)}`
        : `phone=${encodeURIComponent(q)}`;
      const res = await fetch(`/api/orders?${param}`);
      const data = await res.json();
      setOrders(data.orders || []);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING_SUPER_ADMIN_APPROVAL':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
            <Clock className="h-3.5 w-3.5" /> Awaiting Super Admin Approval (&gt;1,000 Cap)
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-red-400/40 bg-red-500/20 px-3 py-1 text-xs font-bold text-red-300">
            <XCircle className="h-3.5 w-3.5" /> Rejected by Super Admin
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> {status.replaceAll('_', ' ')}
          </span>
        );
    }
  };

  return (
    <div className="relative min-h-screen">
      <FestiveParticles />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="font-serif text-3xl font-bold text-white sm:text-4xl">
            Track Your <span className="gold-shimmer">Christmas Order</span>
          </h1>
          <p className="mt-2 text-sm text-amber-100/75">
            Enter your Phone Number or Order Code (e.g. JC-XMAS-1001) to check live status & Super Admin overflow decisions.
          </p>
        </motion.div>

        <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300/70" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Phone number or Order Code..."
              className="w-full rounded-2xl border border-amber-400/30 bg-black/50 py-3.5 pl-11 pr-4 text-sm text-white placeholder-white/40 outline-none focus:border-amber-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-gradient-to-r from-[#C80815] to-amber-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:brightness-110"
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        <div className="mt-8 space-y-4">
          {searched && orders.length === 0 && (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-amber-100/70">
              No orders found for &ldquo;{query}&rdquo;.
            </div>
          )}

          {orders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                    {order.orderCode}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-white">
                    {order.customerName} • {order.quantity} Buckets
                  </h3>
                </div>
                {getStatusBadge(order.status)}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 text-xs text-amber-100/85 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-amber-400" />
                  <span>
                    Total: <strong>₹{order.totalAmount.toLocaleString('en-IN')}</strong> ({order.paymentMethod} • {order.paymentStatus})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-amber-400" />
                  <span>
                    {order.areaCode === 'A' ? 'Thirunindravur' : order.areaCode === 'B' ? 'Avadi' : 'Padi'} • Pincode {order.pincode}
                  </span>
                </div>
                {order.areaAdmin && (
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <Phone className="h-4 w-4 text-amber-400" />
                    <span>
                      {order.areaCode === 'A'
                        ? 'Thirunindravur'
                        : order.areaCode === 'B'
                          ? 'Avadi'
                          : order.areaCode === 'C'
                            ? 'Padi'
                            : 'Other'}{' '}
                      Hub: <strong>{order.areaAdmin.adminName}</strong> ({formatIndianPhone(order.areaAdmin.phone)})
                    </span>
                  </div>
                )}
                {order.superAdminNote && (
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 sm:col-span-2">
                    <strong>Super Admin Note:</strong> {order.superAdminNote}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
