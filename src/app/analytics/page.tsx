'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Eye,
  RefreshCw,
  LogOut,
  Package,
  IndianRupee,
  TrendingUp,
  Search,
  FileSpreadsheet,
  FileText,
  PieChart,
  MapPin,
  Calendar,
} from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { formatIndianPhone } from '@/lib/phone';
import { getOrderBreakdown, getOrderPaymentSplit } from '@/lib/pricing';
import { resolveOrderSource, type OrderSourceType } from '@/lib/attribution';
import { exportOrdersToExcel, exportOrdersToPdf } from '@/lib/exportOrders';

const HUB_NAMES: Record<string, string> = {
  A: 'Thirunindravur',
  B: 'Avadi',
  C: 'Padi',
};

const SOURCE_META: Record<
  OrderSourceType,
  {
    label: string;
    shortLabel: string;
    color: string;
    barClass: string;
    badgeClass: string;
    cardClass: string;
  }
> = {
  WEBSITE: {
    label: 'Website (Direct)',
    shortLabel: 'Website',
    color: '#F59E0B',
    barClass: 'from-amber-500 to-amber-300',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
    cardClass: 'border-amber-400/30 text-amber-300',
  },
  FACEBOOK: {
    label: 'Facebook / Meta',
    shortLabel: 'Facebook',
    color: '#3B82F6',
    barClass: 'from-blue-600 to-cyan-400',
    badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-400/35',
    cardClass: 'border-blue-400/30 text-blue-300',
  },
  GOOGLE: {
    label: 'Google',
    shortLabel: 'Google',
    color: '#10B981',
    barClass: 'from-emerald-600 to-emerald-400',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35',
    cardClass: 'border-emerald-400/30 text-emerald-300',
  },
  MANUAL: {
    label: 'Manual (WhatsApp / Phone)',
    shortLabel: 'Manual',
    color: '#A855F7',
    barClass: 'from-purple-600 to-fuchsia-400',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-400/35',
    cardClass: 'border-purple-400/30 text-purple-300',
  },
};

export default function AnalyticsDashboardPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [campaign, setCampaign] = useState<any>(null);
  const [areaAdmins, setAreaAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [areaFilter, setAreaFilter] = useState<'ALL' | 'A' | 'B' | 'C'>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | OrderSourceType>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | 'PAID' | 'PENDING'>('ALL');
  const [fulfillmentFilter, setFulfillmentFilter] = useState<
    'ALL' | 'CONFIRMED' | 'OUT_FOR_DELIVERY'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      const meData = await meRes.json();
      if (!meData.user) {
        router.push('/login');
        return;
      }
      if (meData.user.role === 'ADMIN') {
        router.push('/admin');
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
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const approvedOrders = useMemo(
    () =>
      orders.filter(
        (o) => !['REJECTED', 'PENDING_SUPER_ADMIN_APPROVAL'].includes(o.status)
      ),
    [orders]
  );

  const totalRevenue = useMemo(
    () => approvedOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0),
    [approvedOrders]
  );
  const paidTotal = useMemo(
    () =>
      approvedOrders.reduce(
        (s, o) => s + getOrderPaymentSplit(o).paidAmount,
        0
      ),
    [approvedOrders]
  );
  const unpaidTotal = useMemo(
    () =>
      approvedOrders.reduce(
        (s, o) => s + getOrderPaymentSplit(o).pendingAmount,
        0
      ),
    [approvedOrders]
  );
  const totalChickenBuckets = useMemo(
    () =>
      approvedOrders.reduce((s, o) => s + getOrderBreakdown(o).chickenQty, 0),
    [approvedOrders]
  );
  const totalMuttonBuckets = useMemo(
    () =>
      approvedOrders.reduce((s, o) => s + getOrderBreakdown(o).muttonQty, 0),
    [approvedOrders]
  );

  const sourceStats = useMemo(() => {
    const base: Record<
      OrderSourceType,
      { orders: number; buckets: number; revenue: number }
    > = {
      WEBSITE: { orders: 0, buckets: 0, revenue: 0 },
      FACEBOOK: { orders: 0, buckets: 0, revenue: 0 },
      GOOGLE: { orders: 0, buckets: 0, revenue: 0 },
      MANUAL: { orders: 0, buckets: 0, revenue: 0 },
    };
    for (const o of approvedOrders) {
      const src = resolveOrderSource(o);
      base[src].orders += 1;
      base[src].buckets += Number(o.quantity) || 0;
      base[src].revenue += Number(o.totalAmount) || 0;
    }
    return base;
  }, [approvedOrders]);

  const totalApprovedOrders = approvedOrders.length || 1;
  const maxSourceRevenue = Math.max(
    1,
    ...(['WEBSITE', 'FACEBOOK', 'GOOGLE', 'MANUAL'] as OrderSourceType[]).map(
      (k) => sourceStats[k].revenue
    )
  );

  // Donut Chart SVG segments (by Order Count)
  const donutSegments = useMemo(() => {
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;
    return (['WEBSITE', 'FACEBOOK', 'GOOGLE', 'MANUAL'] as OrderSourceType[]).map(
      (key) => {
        const count = sourceStats[key].orders;
        const pct = approvedOrders.length > 0 ? count / approvedOrders.length : 0;
        const dash = pct * circumference;
        const offset = -cumulative * circumference;
        cumulative += pct;
        return {
          key,
          count,
          pct: Math.round(pct * 100),
          dash,
          circumference,
          offset,
          color: SOURCE_META[key].color,
        };
      }
    );
  }, [sourceStats, approvedOrders.length]);

  // Daily trend (last 10 active days in IST)
  const dailyTrend = useMemo(() => {
    const map = new Map<
      string,
      { dateKey: string; label: string; orders: number; buckets: number; revenue: number }
    >();
    for (const o of approvedOrders) {
      if (!o.createdAt) continue;
      const dt = new Date(o.createdAt);
      const dateKey = dt.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const label = dt.toLocaleDateString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
      });
      const existing = map.get(dateKey) || {
        dateKey,
        label,
        orders: 0,
        buckets: 0,
        revenue: 0,
      };
      existing.orders += 1;
      existing.buckets += Number(o.quantity) || 0;
      existing.revenue += Number(o.totalAmount) || 0;
      map.set(dateKey, existing);
    }
    return Array.from(map.values())
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(-10);
  }, [approvedOrders]);

  const maxDailyBuckets = Math.max(1, ...dailyTrend.map((d) => d.buckets));

  // Hub breakdown
  const hubStats = useMemo(() => {
    return (['A', 'B', 'C'] as const).map((code) => {
      const hubOrders = approvedOrders.filter((o) => o.areaCode === code);
      const buckets = hubOrders.reduce((s, o) => s + (Number(o.quantity) || 0), 0);
      const revenue = hubOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
      return {
        code,
        name: HUB_NAMES[code],
        orders: hubOrders.length,
        buckets,
        revenue,
      };
    });
  }, [approvedOrders]);
  const maxHubBuckets = Math.max(1, ...hubStats.map((h) => h.buckets));

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (areaFilter !== 'ALL' && o.areaCode !== areaFilter) return false;
      if (paymentFilter !== 'ALL' && o.paymentStatus !== paymentFilter) return false;
      if (fulfillmentFilter !== 'ALL' && o.status !== fulfillmentFilter) return false;
      if (sourceFilter !== 'ALL' && resolveOrderSource(o) !== sourceFilter) return false;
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
  }, [orders, areaFilter, paymentFilter, fulfillmentFilter, sourceFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#110707]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
                <BarChart3 className="h-3.5 w-3.5" /> Executive Analytics Dashboard
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <Eye className="h-3.5 w-3.5" /> View-Only Access
              </span>
            </div>
            <h1 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">
              Jessy Caterers — Order Source &amp; Sales Analytics
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
              <span className="text-xs font-bold uppercase">Active Orders</span>
              <TrendingUp className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-2xl font-extrabold text-white">
              {approvedOrders.length.toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-amber-200/80">
              Avg Buckets / Order:{' '}
              <span className="text-white">
                {approvedOrders.length > 0
                  ? (
                      approvedOrders.reduce((s, o) => s + (Number(o.quantity) || 0), 0) /
                      approvedOrders.length
                    ).toFixed(1)
                  : '0'}
              </span>
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-emerald-300">
              <span className="text-xs font-bold uppercase">Remaining Buckets</span>
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-2 font-serif text-2xl font-extrabold text-amber-300">
              {(campaign?.remainingBuckets ?? 1000).toLocaleString()} Left
            </p>
            <p className="mt-1 text-[11px] font-semibold text-amber-200/80">
              {areaAdmins.length || 3} Active Pickup Hubs
            </p>
          </div>
        </div>

        {/* ORDER SOURCE ANALYSIS — CARDS + VISUAL GRAPHS */}
        <section className="mb-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-bold text-white">
                Order Source Analysis
              </h2>
              <p className="text-xs text-amber-100/70">
                Click any channel below to filter the live orders table
              </p>
            </div>
            {sourceFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setSourceFilter('ALL')}
                className="rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
              >
                Show All Sources
              </button>
            )}
          </div>

          {/* 4 Source KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(['WEBSITE', 'FACEBOOK', 'GOOGLE', 'MANUAL'] as OrderSourceType[]).map(
              (key) => {
                const meta = SOURCE_META[key];
                const stat = sourceStats[key];
                const pct = Math.round((stat.orders / totalApprovedOrders) * 100);
                const isSelected = sourceFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setSourceFilter((prev) => (prev === key ? 'ALL' : key))
                    }
                    className={`glass-card rounded-2xl border p-4 text-left transition hover:bg-white/10 ${meta.cardClass} ${
                      isSelected ? 'ring-2 ring-amber-400 bg-white/10' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        {meta.label}
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white">
                        {pct}%
                      </span>
                    </div>
                    <p className="mt-2 font-serif text-2xl font-extrabold text-white">
                      ₹{stat.revenue.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-amber-100/75">
                      {stat.orders} Orders • {stat.buckets} Buckets
                    </p>
                  </button>
                );
              }
            )}
          </div>

          {/* Charts Row: Source Donut + Revenue Bar Graph */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Donut Share Chart */}
            <div className="glass-card rounded-2xl p-6 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-300">
                  <PieChart className="h-4 w-4" />
                  <h3 className="font-serif text-base font-bold text-white">
                    Order Share by Source
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-amber-200/70">
                  {approvedOrders.length} Total
                </span>
              </div>

              <div className="flex flex-col items-center gap-6 sm:flex-row">
                <div className="relative h-40 w-40 shrink-0">
                  <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                    <circle
                      cx="70"
                      cy="70"
                      r="56"
                      fill="transparent"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="16"
                    />
                    {donutSegments.map(
                      (seg) =>
                        seg.count > 0 && (
                          <circle
                            key={seg.key}
                            cx="70"
                            cy="70"
                            r="56"
                            fill="transparent"
                            stroke={seg.color}
                            strokeWidth="16"
                            strokeDasharray={`${seg.dash} ${seg.circumference}`}
                            strokeDashoffset={seg.offset}
                            strokeLinecap="butt"
                          />
                        )
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-serif text-2xl font-extrabold text-white">
                      {approvedOrders.length}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200/70">
                      Orders
                    </span>
                  </div>
                </div>

                <div className="w-full space-y-2.5">
                  {donutSegments.map((seg) => (
                    <div
                      key={seg.key}
                      className="flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: seg.color }}
                        />
                        <span className="font-semibold text-amber-50">
                          {SOURCE_META[seg.key].shortLabel}
                        </span>
                      </div>
                      <span className="font-bold text-amber-200">
                        {seg.count} ({seg.pct}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Source Revenue Horizontal Bar Graph */}
            <div className="glass-card rounded-2xl p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-300">
                  <BarChart3 className="h-4 w-4" />
                  <h3 className="font-serif text-base font-bold text-white">
                    Revenue &amp; Bucket Volume by Source
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-amber-200/70">
                  INR (₹)
                </span>
              </div>

              <div className="space-y-4">
                {(['WEBSITE', 'FACEBOOK', 'GOOGLE', 'MANUAL'] as OrderSourceType[]).map(
                  (key) => {
                    const meta = SOURCE_META[key];
                    const stat = sourceStats[key];
                    const widthPct = Math.max(
                      stat.revenue > 0 ? 4 : 0,
                      Math.round((stat.revenue / maxSourceRevenue) * 100)
                    );
                    return (
                      <div key={key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-white">{meta.label}</span>
                          <span className="font-semibold text-amber-200">
                            ₹{stat.revenue.toLocaleString('en-IN')}{' '}
                            <span className="text-amber-200/60">
                              ({stat.buckets} buckets)
                            </span>
                          </span>
                        </div>
                        <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${meta.barClass}`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>

          {/* Second Charts Row: Daily Trend Bar Graph + Hub Distribution */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Daily Buckets Trend */}
            <div className="glass-card rounded-2xl p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-300">
                  <Calendar className="h-4 w-4" />
                  <h3 className="font-serif text-base font-bold text-white">
                    Daily Buckets Trend (IST)
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-amber-200/70">
                  Last {dailyTrend.length} active days
                </span>
              </div>

              {dailyTrend.length === 0 ? (
                <p className="py-10 text-center text-xs text-amber-200/60">
                  No order data yet.
                </p>
              ) : (
                <div className="flex h-48 items-end gap-2 pt-6">
                  {dailyTrend.map((d) => {
                    const hPct = Math.max(
                      8,
                      Math.round((d.buckets / maxDailyBuckets) * 100)
                    );
                    return (
                      <div
                        key={d.dateKey}
                        className="group flex flex-1 flex-col items-center gap-1.5"
                      >
                        <span className="text-[10px] font-bold text-amber-300">
                          {d.buckets}
                        </span>
                        <div className="flex h-32 w-full items-end justify-center">
                          <div
                            title={`${d.label}: ${d.buckets} buckets • ${d.orders} orders • ₹${d.revenue.toLocaleString('en-IN')}`}
                            className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-[#C80815] via-[#E11D48] to-amber-400 transition-all duration-300 group-hover:brightness-125"
                            style={{ height: `${hPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-semibold text-amber-100/75 whitespace-nowrap">
                          {d.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Hub Performance */}
            <div className="glass-card rounded-2xl p-6 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-300">
                  <MapPin className="h-4 w-4" />
                  <h3 className="font-serif text-base font-bold text-white">
                    Hub Distribution
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-amber-200/70">
                  Buckets &amp; Revenue
                </span>
              </div>

              <div className="space-y-4">
                {hubStats.map((hub) => {
                  const pct = Math.max(
                    hub.buckets > 0 ? 6 : 0,
                    Math.round((hub.buckets / maxHubBuckets) * 100)
                  );
                  return (
                    <div key={hub.code} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">{hub.name}</span>
                        <span className="font-semibold text-amber-200">
                          {hub.buckets} buckets • ₹{hub.revenue.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#C80815] to-amber-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* READ-ONLY ORDERS TABLE */}
        <section className="glass-card overflow-hidden rounded-2xl">
          <div className="space-y-3 border-b border-white/10 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-bold text-white">
                All Orders — View Only ({filteredOrders.length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'A', 'B', 'C'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setAreaFilter(f)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      areaFilter === f
                        ? 'bg-[#C80815] text-white'
                        : 'bg-white/5 text-amber-100 hover:bg-white/10'
                    }`}
                  >
                    {f === 'ALL' ? 'All Locations' : HUB_NAMES[f]}
                  </button>
                ))}
              </div>
            </div>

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
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(e.target.value as 'ALL' | OrderSourceType)
                }
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs font-semibold text-amber-100 outline-none focus:border-amber-400 sm:w-auto"
              >
                <option value="ALL">All Sources</option>
                <option value="WEBSITE">Website (Direct)</option>
                <option value="FACEBOOK">Facebook / Meta</option>
                <option value="GOOGLE">Google</option>
                <option value="MANUAL">Manual Entry</option>
              </select>

              <select
                value={paymentFilter}
                onChange={(e) =>
                  setPaymentFilter(e.target.value as 'ALL' | 'PAID' | 'PENDING')
                }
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

              <button
                type="button"
                onClick={() =>
                  exportOrdersToExcel(filteredOrders, 'jessy-caterers-analytics-orders')
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
              </button>

              <button
                type="button"
                onClick={() =>
                  exportOrdersToPdf(filteredOrders, 'Jessy Caterers Analytics Report')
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
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3">Date &amp; Time</th>
                  <th className="px-5 py-3">Hub</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Buckets</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-amber-50">
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-10 text-center text-amber-200/70"
                    >
                      Loading analytics...
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-10 text-center text-amber-200/70"
                    >
                      No orders match the current filters.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o) => {
                    const src = resolveOrderSource(o);
                    const meta = SOURCE_META[src];
                    const breakdown = getOrderBreakdown(o);
                    const fulfillmentLabel =
                      o.status === 'OUT_FOR_DELIVERY'
                        ? 'Ready to Pickup'
                        : o.status === 'CONFIRMED'
                          ? 'Confirmed'
                          : o.status.replaceAll('_', ' ');
                    return (
                      <tr key={o.id} className="hover:bg-white/5">
                        <td className="px-5 py-3.5 font-bold text-amber-300">
                          {o.orderCode}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${meta.badgeClass}`}
                          >
                            {meta.shortLabel}
                          </span>
                          {o.utmCampaign && (
                            <div
                              className="mt-1 max-w-[120px] truncate text-[10px] text-amber-200/60"
                              title={o.utmCampaign}
                            >
                              {o.utmCampaign}
                            </div>
                          )}
                        </td>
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
                            <div className="text-[11px] text-amber-200/60">
                              {o.customerEmail}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 font-extrabold">
                          <div className="whitespace-nowrap">{breakdown.formulaText}</div>
                          <div className="mt-0.5 text-[10px] font-normal text-amber-200/75">
                            {breakdown.label} • Total to Pay
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          {(() => {
                            const split = getOrderPaymentSplit(o);
                            return (
                              <>
                                <div className="font-bold">
                                  ₹{o.totalAmount.toLocaleString('en-IN')}
                                </div>
                                <div className="mt-1 flex flex-wrap gap-1">
                                  <span
                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                                      o.paymentStatus === 'PAID'
                                        ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                                        : 'border border-amber-400/50 bg-amber-500/20 text-amber-300'
                                    }`}
                                  >
                                    {o.paymentMethod} • {o.paymentStatus}
                                    {split.isPartialPending
                                      ? ` (₹${split.paidAmount.toLocaleString('en-IN')})`
                                      : ''}
                                  </span>
                                  {split.extra65Status === 'PENDING' && split.extra65Amount > 0 && (
                                    <span className="inline-flex items-center rounded-full border border-red-400/50 bg-red-500/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-red-200">
                                      +65 PENDING (₹{split.extra65Amount.toLocaleString('en-IN')})
                                    </span>
                                  )}
                                </div>
                              </>
                            );
                          })()}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                              o.status === 'OUT_FOR_DELIVERY'
                                ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                                : 'border border-amber-400/35 bg-amber-500/15 text-amber-200'
                            }`}
                          >
                            {fulfillmentLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
