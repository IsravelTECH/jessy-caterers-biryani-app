'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Plus,
  Minus,
  ShoppingBag,
  ArrowDown,
  AlertCircle,
  Flame,
} from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { FestiveParticles } from '@/components/three/FestiveParticles';
import { ChristmasLights } from '@/components/customer/ChristmasLights';
import { ChristmasBannerBackdrop } from '@/components/customer/ChristmasBannerBackdrop';
import { FullPageChristmasDecor } from '@/components/customer/FullPageChristmasDecor';
import { ChristmasGiftBoxSurprise } from '@/components/customer/ChristmasGiftBoxSurprise';
import { BucketContentsShowcase } from '@/components/customer/BucketContentsShowcase';
// TODO: Uncomment LiveInventoryGauge import when ready to show Christmas Limited Edition Cap
// import { LiveInventoryGauge } from '@/components/customer/LiveInventoryGauge';
import {
  AreaAdminSelector,
  type AreaAdminInfo,
} from '@/components/customer/AreaAdminSelector';
import { PaymentModal } from '@/components/customer/PaymentModal';
import { BIRYANI_PRICES } from '@/lib/pricing';
import { ORDER_DEADLINE_LABEL } from '@/lib/campaign';
import { captureAttribution, getAttribution } from '@/lib/attribution';

import { BiryaniBucket3D } from '@/components/three/BiryaniBucket3D';

interface CampaignData {
  title: string;
  maxBuckets: number;
  bucketPrice: number;
  totalSoldBuckets: number;
  remainingBuckets: number;
  isCapReached: boolean;
  isDeadlinePassed?: boolean;
}

export default function HomePage() {
  const [campaign, setCampaign] = useState<CampaignData>({
    title: 'Jessy Caterers Christmas Biryani Bucket',
    maxBuckets: 1000,
    bucketPrice: 2200,
    totalSoldBuckets: 0,
    remainingBuckets: 1000,
    isCapReached: false,
    isDeadlinePassed: false,
  });
  const [areaAdmins, setAreaAdmins] = useState<AreaAdminInfo[]>([]);
  const [selectedArea, setSelectedArea] = useState<'A' | 'B' | 'C' | 'OTHER'>('A');

  // Form fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [chickenQuantity, setChickenQuantity] = useState<number>(0);
  const [muttonQuantity, setMuttonQuantity] = useState<number>(0);
  const [previewType, setPreviewType] = useState<'CHICKEN' | 'MUTTON'>('CHICKEN');
  const [formError, setFormError] = useState('');

  const quantity = chickenQuantity + muttonQuantity;
  const totalAmount =
    chickenQuantity * BIRYANI_PRICES.CHICKEN + muttonQuantity * BIRYANI_PRICES.MUTTON;
  const biryaniType: 'CHICKEN' | 'MUTTON' | 'BOTH' =
    chickenQuantity > 0 && muttonQuantity > 0
      ? 'BOTH'
      : muttonQuantity > 0
        ? 'MUTTON'
        : 'CHICKEN';

  // Payment modal & result
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [orderResult, setOrderResult] = useState<any>(null);

  const fetchConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/config', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setCampaign(data.campaign);
        setAreaAdmins(data.areaAdmins);
      }
    } catch (err) {
      console.error('Failed to load config', err);
    }
  }, []);

  useEffect(() => {
    captureAttribution();
    fetchConfig();
  }, [fetchConfig]);

  const isSoldOut = campaign.remainingBuckets <= 0 || campaign.isCapReached;
  const isDeadlinePassed = Boolean(campaign.isDeadlinePassed);
  const isPortalClosed = isSoldOut || isDeadlinePassed;
  const exceedsRemaining = !isSoldOut && quantity > campaign.remainingBuckets;

  const handleOpenPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (isDeadlinePassed) {
      setFormError(
        `Sorry, bookings closed on ${ORDER_DEADLINE_LABEL}. Thank you for your support!`
      );
      return;
    }
    if (isSoldOut) {
      setFormError('Sorry, all 1,000 Christmas Biryani Buckets are sold out!');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
      setFormError('Please complete your Name, Phone Number, and Email ID.');
      return;
    }
    if (!/^\d{10}$/.test(customerPhone.trim())) {
      setFormError('Phone number must be exactly 10 digits.');
      return;
    }
    if (quantity < 1) {
      setFormError('Please select at least 1 Chicken or Mutton bucket.');
      return;
    }
    if (exceedsRemaining) {
      setFormError(
        `Only ${campaign.remainingBuckets} bucket(s) remaining out of ${campaign.maxBuckets}.`
      );
      return;
    }
    setOrderResult(null);
    setIsPaymentOpen(true);
  };

  const handleReturnHome = () => {
    setIsPaymentOpen(false);
    setOrderResult(null);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setChickenQuantity(0);
    setMuttonQuantity(0);
    setSelectedArea('A');
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmPayment = async (paymentMethod: 'UPI' | 'CARD' | 'COD') => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName,
        customerPhone,
        customerEmail,
        areaCode: selectedArea,
        biryaniType,
        chickenQuantity,
        muttonQuantity,
        quantity,
        paymentMethod,
        attribution: getAttribution(),
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setFormError(data.error || 'Could not place order.');
      setIsPaymentOpen(false);
      return null;
    }

    setOrderResult(data);
    await fetchConfig();

    confetti({
      particleCount: data.requiresSuperAdminApproval ? 50 : 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#C80815', '#D4AF37', '#FFFFFF', '#16A34A'],
    });

    return data;
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <FestiveParticles />
      <FullPageChristmasDecor />
      <Navbar />
      <ChristmasLights />

      {/* HERO BANNER SECTION (16:9 Video + Clean Text on Mobile, Full-Bleed on Desktop) */}
      <section className="relative z-10 overflow-hidden border-b border-amber-500/20 bg-gradient-to-b from-[#110707] via-[#180809] to-transparent md:min-h-[580px] md:bg-none lg:min-h-[640px]">
        {/* Looping Video (Full 16:9 on mobile, Full-bleed background on md+) */}
        <div className="relative aspect-video w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto md:h-full">
          <video
            src="/images/gemini_generated_video_8a56f98a.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full scale-[1.06] object-cover object-center brightness-110 contrast-105 md:scale-[1.08]"
          />

          {/* Subtle Bottom-Right Corner Vignette to Ensure Zero Watermark */}
          <div className="pointer-events-none absolute bottom-0 right-0 h-14 w-28 bg-gradient-to-tl from-[#110707]/90 via-[#110707]/35 to-transparent md:h-24 md:w-44" />

          {/* Left-Edge Scrim (Mobile left-corner readability + Desktop full hero) */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#110707]/85 via-[#110707]/35 to-transparent md:from-[#110707]/60 md:via-[#110707]/15" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#110707] to-transparent md:h-16 md:from-[#110707]/80" />

          {/* Mobile-Only Left-Corner Banner Words */}
          <div className="absolute inset-y-0 left-0 z-10 flex max-w-[58%] flex-col justify-center pl-4 pr-2 md:hidden">
            <span className="mb-1.5 inline-block w-fit rounded-full border border-amber-400/45 bg-[#C80815]/55 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-200">
              Christmas 2026
            </span>
            <h1 className="font-serif text-[20px] font-extrabold leading-[1.15] text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)] xs:text-[22px]">
              The Royal{' '}
              <span className="gold-shimmer">Christmas Biryani</span>{' '}
              Bucket
            </h1>
            <p className="mt-1.5 text-[11px] font-semibold text-amber-200/95 drop-shadow">
              Serves 7–8 • Pickup Only
            </p>
          </div>
        </div>

        <div className="hidden md:block">
          <ChristmasBannerBackdrop />
        </div>

        <div className="relative z-20 mx-auto max-w-7xl px-4 pb-7 pt-4 md:flex md:min-h-[580px] md:items-center md:px-6 md:py-14 lg:min-h-[640px] lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="max-w-xl"
          >
            <h1 className="hidden font-serif text-3xl font-extrabold leading-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] md:block sm:text-5xl lg:text-6xl">
              The Royal{' '}
              <span className="gold-shimmer">Christmas Biryani</span>{' '}
              Bucket
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-amber-50/90 drop-shadow md:mt-4 sm:text-lg">
              Celebrate Christmas with{' '}
              <strong className="text-white">Jessy Caterers</strong>. Every
              signature bucket serves{' '}
              <strong className="text-emerald-300">7 to 8 members</strong> and is packed hot with{' '}
              <span className="text-amber-300 font-semibold">
                Biryani, Onion Raita, Brinjal Pachadi, Chicken 65 (16 Pcs) &amp; Bread Halwa
              </span>
              . Order as many buckets as you wish!
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              {isPortalClosed ? (
                <a
                  href="#order-section"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-red-400/50 bg-red-950/70 px-5 py-3.5 text-xs font-extrabold text-red-200 shadow-xl sm:w-auto sm:px-7 sm:py-4 sm:text-sm"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    {isSoldOut
                      ? 'Sold Out — All 1,000 Buckets Booked'
                      : `Bookings Closed (${ORDER_DEADLINE_LABEL})`}
                  </span>
                </a>
              ) : (
                <a
                  href="#order-section"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#C80815] via-[#E11D48] to-amber-600 px-5 py-3.5 text-xs font-extrabold text-white shadow-2xl shadow-red-950/70 transition-all hover:scale-[1.03] hover:brightness-110 sm:w-auto sm:gap-2.5 sm:px-7 sm:py-4 sm:text-sm"
                >
                  <ShoppingBag className="h-4 w-4 shrink-0" />
                  <span>
                    Order Now • Chicken ₹{BIRYANI_PRICES.CHICKEN.toLocaleString('en-IN')} | Mutton ₹{BIRYANI_PRICES.MUTTON.toLocaleString('en-IN')}
                  </span>
                  <ArrowDown className="h-4 w-4 shrink-0 transition-transform group-hover:translate-y-1" />
                </a>
              )}

              <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/45 bg-black/55 px-4 py-3 text-xs font-extrabold text-amber-300 backdrop-blur-md sm:px-5 sm:text-sm">
                <Flame className="h-4 w-4 shrink-0 text-[#ff4d5a]" />
                <span>Limited to 1,000 Buckets Only — Order Quickly!</span>
              </div>

              {/* TODO: Uncomment Live Remaining box when ready
              <div className="flex items-center justify-between rounded-2xl border border-amber-400/35 bg-black/55 px-5 py-3 backdrop-blur-md sm:block">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-amber-300/90">
                  Live Remaining
                </span>
                <span className="font-serif text-lg font-bold text-white sm:text-xl">
                  {campaign.remainingBuckets.toLocaleString()} /{' '}
                  {campaign.maxBuckets.toLocaleString()}
                </span>
              </div>
              */}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ORDER SECTION (2nd Section) */}
      <section
        id="order-section"
        className="relative z-10 mx-auto max-w-5xl px-4 pb-10 pt-10 sm:px-6 lg:px-8"
      >
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
            Instant Booking • Thirunindravur, Avadi &amp; Padi
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
            Reserve Your Christmas Buckets
          </h2>
          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-amber-300 sm:text-sm">
            1,000 Buckets Only — Order Quickly Before They Sell Out!
          </p>
        </div>

        <div className="space-y-6">
          {/* TODO: Uncomment Christmas Limited Edition Cap gauge when ready
          <LiveInventoryGauge
            maxBuckets={campaign.maxBuckets}
            totalSoldBuckets={campaign.totalSoldBuckets}
            remainingBuckets={campaign.remainingBuckets}
            requestedQty={quantity}
          />
          */}

          {isPortalClosed ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl border border-amber-400/40 bg-gradient-to-br from-[#2a0a0d]/95 via-[#180708]/95 to-black p-8 text-center shadow-2xl sm:p-10"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/40 bg-[#C80815]/30 text-amber-300">
                <AlertCircle className="h-7 w-7" />
              </div>
              <span className="inline-block rounded-full border border-red-400/40 bg-red-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-red-200">
                {isSoldOut ? 'Sold Out • 1,000 / 1,000' : 'Booking Window Closed'}
              </span>
              <h3 className="mt-3 font-serif text-2xl font-extrabold text-white sm:text-3xl">
                {isSoldOut
                  ? 'All 1,000 Christmas Buckets Are Sold Out!'
                  : 'Sorry, Online Bookings Are Now Closed'}
              </h3>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-amber-100/85 sm:text-base">
                {isSoldOut
                  ? 'We sincerely apologize — all 1,000 limited-edition Christmas Biryani Buckets have been sold out and our booking portal is now closed. Thank you so much for your overwhelming love and support!'
                  : `We sincerely apologize — our booking deadline (${ORDER_DEADLINE_LABEL}) has passed, and the Christmas Biryani Bucket order portal is now closed. Thank you for your overwhelming support!`}
              </p>
              <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-amber-400/25 bg-black/45 p-4 text-xs text-amber-200/85">
                <p className="font-bold text-amber-300">
                  Already placed an order? Pickup starts After 25.12.2026 (11:30 AM)
                </p>
                <p className="mt-1.5 text-amber-100/75">
                  Thirunindravur: +91 9629231504 • Avadi: +91 8148272300 • Padi: +91 9962970100
                </p>
              </div>
              <p className="mt-5 font-serif text-sm font-bold text-amber-300">
                Wishing you and your family a Merry Christmas &amp; Happy New Year — Jessy Caterers
              </p>
            </motion.div>
          ) : (
            <motion.form
              onSubmit={handleOpenPayment}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl p-6 sm:p-8"
            >
            {formError && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-400/50 bg-red-500/20 px-4 py-3 text-xs font-semibold text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Column: Customer Info & Unlimited Qty */}
              <div className="space-y-4 lg:col-span-6">
                <h3 className="font-serif text-xl font-bold text-white">
                  1. Customer Details
                </h3>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/80">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Johnathan Fernandes"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/80">
                    Email ID *
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="e.g. john@example.com"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/80">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    pattern="\d{10}"
                    title="Please enter a 10-digit mobile number"
                    required
                    value={customerPhone}
                    onChange={(e) =>
                      setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    placeholder="10-digit mobile"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-amber-400"
                  />
                </div>

                {/* Dual Chicken + Mutton Bucket Picker */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-amber-200/80">
                      Choose Your Buckets (Chicken &amp;/or Mutton) *
                    </label>
                    <span className="text-[11px] text-amber-100/70">
                      1 Bucket serves 7–8 •{' '}
                      <strong className="text-emerald-300">
                        Feeds ~{quantity * 7}–{quantity * 8} people
                      </strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Chicken Biryani Counter */}
                    <div
                      onClick={() => setPreviewType('CHICKEN')}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition-all ${
                        chickenQuantity > 0
                          ? 'border-amber-400 bg-gradient-to-br from-[#C80815]/35 to-black/50 shadow-md'
                          : 'border-white/15 bg-black/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="block text-xs font-extrabold text-white">
                            Chicken Biryani
                          </span>
                          <span className="text-[10px] text-amber-200/75">
                            Classic Festive • 16 Pcs Chicken 65
                          </span>
                        </div>
                        <span className="text-sm font-extrabold text-amber-300">
                          ₹{BIRYANI_PRICES.CHICKEN.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setChickenQuantity((q) => Math.max(0, q - 1))}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={chickenQuantity}
                          onChange={(e) =>
                            setChickenQuantity(Math.max(0, parseInt(e.target.value || '0', 10)))
                          }
                          className="w-16 rounded-lg border border-amber-400/40 bg-black/60 py-1 text-center text-sm font-extrabold text-amber-300 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setChickenQuantity((q) => q + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Mutton Biryani Counter */}
                    <div
                      onClick={() => setPreviewType('MUTTON')}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition-all ${
                        muttonQuantity > 0
                          ? 'border-amber-400 bg-gradient-to-br from-[#C80815]/35 to-black/50 shadow-md'
                          : 'border-white/15 bg-black/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="block text-xs font-extrabold text-white">
                            Mutton Biryani
                          </span>
                          <span className="text-[10px] text-amber-200/75">
                            Royal Feast • 16 Pcs Chicken 65
                          </span>
                        </div>
                        <span className="text-sm font-extrabold text-amber-300">
                          ₹{BIRYANI_PRICES.MUTTON.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setMuttonQuantity((q) => Math.max(0, q - 1))}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={muttonQuantity}
                          onChange={(e) =>
                            setMuttonQuantity(Math.max(0, parseInt(e.target.value || '0', 10)))
                          }
                          className="w-16 rounded-lg border border-amber-400/40 bg-black/60 py-1 text-center text-sm font-extrabold text-amber-300 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setMuttonQuantity((q) => q + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Area A/B/C Selector & Live Admin Details */}
              <div className="flex flex-col justify-between space-y-5 lg:col-span-6">
                <div>
                  <h3 className="mb-4 font-serif text-xl font-bold text-white">
                    2. Location &amp; Assigned Hub
                  </h3>
                  <AreaAdminSelector
                    areaAdmins={areaAdmins}
                    selectedArea={selectedArea}
                    onSelect={setSelectedArea}
                  />
                </div>

                {/* Order Total & Submit */}
                <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-r from-[#2b0b0e] to-[#1a0809] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-amber-100/80">
                      {[
                        chickenQuantity > 0
                          ? `${chickenQuantity} × ₹${BIRYANI_PRICES.CHICKEN.toLocaleString('en-IN')} (Chicken)`
                          : null,
                        muttonQuantity > 0
                          ? `${muttonQuantity} × ₹${BIRYANI_PRICES.MUTTON.toLocaleString('en-IN')} (Mutton)`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' + ') || '0 Buckets'}
                    </span>
                    <span className="font-serif text-2xl font-extrabold text-amber-300">
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isPortalClosed}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#C80815] via-[#E11D48] to-amber-600 px-6 py-4 text-sm font-extrabold text-white shadow-xl shadow-red-950/60 transition hover:scale-[1.01] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {isSoldOut
                      ? 'Sold Out — 1,000 / 1,000 Buckets Booked'
                      : 'Proceed to Payment'}
                  </button>
                </div>
              </div>
            </div>
            </motion.form>
          )}
        </div>
      </section>

      {/* INSIDE EVERY SINGLE BUCKET (3rd Section) */}
      <BucketContentsShowcase
        previewType={previewType}
        onSelectPreview={setPreviewType}
        onQuickOrder={(type) => {
          setPreviewType(type);
          if (type === 'CHICKEN' && chickenQuantity === 0) {
            setChickenQuantity(1);
          } else if (type === 'MUTTON' && muttonQuantity === 0) {
            setMuttonQuantity(1);
          }
          document
            .getElementById('order-section')
            ?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        onReturnHome={handleReturnHome}
        quantity={quantity}
        chickenQuantity={chickenQuantity}
        muttonQuantity={muttonQuantity}
        totalAmount={totalAmount}
        unitPrice={quantity > 0 ? Math.round(totalAmount / quantity) : BIRYANI_PRICES.CHICKEN}
        isOverflow={false}
        isOtherLocation={selectedArea === 'OTHER'}
        customer={{
          customerName,
          customerPhone,
          customerEmail,
          address: '',
          pincode: '',
          areaCode: selectedArea,
          biryaniType,
        }}
        onConfirmPayment={handleConfirmPayment}
        onRazorpaySuccess={async (data) => {
          setOrderResult(data);
          await fetchConfig();
          confetti({
            particleCount: data.requiresSuperAdminApproval ? 50 : 130,
            spread: 85,
            origin: { y: 0.6 },
            colors: ['#C80815', '#D4AF37', '#FFFFFF', '#16A34A'],
          });
        }}
        orderResult={orderResult}
      />
      <ChristmasGiftBoxSurprise />
    </div>
  );
}
