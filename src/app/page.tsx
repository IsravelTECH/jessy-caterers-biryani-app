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
} from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { FestiveParticles } from '@/components/three/FestiveParticles';
import { ChristmasLights } from '@/components/customer/ChristmasLights';
import { ChristmasBannerBackdrop } from '@/components/customer/ChristmasBannerBackdrop';
import { FullPageChristmasDecor } from '@/components/customer/FullPageChristmasDecor';
import { ChristmasGiftBoxSurprise } from '@/components/customer/ChristmasGiftBoxSurprise';
import { BucketContentsShowcase } from '@/components/customer/BucketContentsShowcase';
import { LiveInventoryGauge } from '@/components/customer/LiveInventoryGauge';
import {
  AreaAdminSelector,
  type AreaAdminInfo,
} from '@/components/customer/AreaAdminSelector';
import { PaymentModal } from '@/components/customer/PaymentModal';
import { BIRYANI_PRICES, getBucketPrice } from '@/lib/pricing';

import { BiryaniBucket3D } from '@/components/three/BiryaniBucket3D';

interface CampaignData {
  title: string;
  maxBuckets: number;
  bucketPrice: number;
  totalSoldBuckets: number;
  remainingBuckets: number;
  isCapReached: boolean;
}

export default function HomePage() {
  const [campaign, setCampaign] = useState<CampaignData>({
    title: 'Jessy Caterers Christmas Biryani Bucket',
    maxBuckets: 1000,
    bucketPrice: 2999,
    totalSoldBuckets: 0,
    remainingBuckets: 1000,
    isCapReached: false,
  });
  const [areaAdmins, setAreaAdmins] = useState<AreaAdminInfo[]>([]);
  const [selectedArea, setSelectedArea] = useState<'A' | 'B' | 'C' | 'OTHER'>('A');
  const [biryaniType, setBiryaniType] = useState<'CHICKEN' | 'MUTTON'>('CHICKEN');

  // Form fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [formError, setFormError] = useState('');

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
    fetchConfig();
  }, [fetchConfig]);

  const isOverflow = campaign.totalSoldBuckets + quantity > campaign.maxBuckets;

  const handleOpenPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !customerEmail.trim() ||
      !address.trim() ||
      !pincode.trim()
    ) {
      setFormError('Please complete your Name, Phone Number, Email ID, Address, and Pincode.');
      return;
    }
    if (!/^\d{10}$/.test(customerPhone.trim())) {
      setFormError('Phone number must be exactly 10 digits.');
      return;
    }
    if (quantity < 1) {
      setFormError('Please select at least 1 bucket.');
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
    setAddress('');
    setPincode('');
    setQuantity(1);
    setSelectedArea('A');
    setBiryaniType('CHICKEN');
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
        address,
        pincode,
        areaCode: selectedArea,
        biryaniType,
        quantity,
        paymentMethod,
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

      {/* HERO BANNER SECTION (FULL-BLEED VIDEO) */}
      <section className="relative z-10 min-h-[460px] overflow-hidden border-b border-amber-500/20 sm:min-h-[580px] lg:min-h-[640px]">
        {/* Full-Banner Background Video (Bright & Crystal Clear, Slight Zoom Crops Corner Watermark) */}
        <video
          src="/images/gemini_generated_video_8a56f98a.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full scale-[1.08] object-cover object-center brightness-110 contrast-105"
        />

        {/* Subtle Bottom-Right Corner Vignette to Ensure Zero Watermark */}
        <div className="pointer-events-none absolute bottom-0 right-0 h-24 w-44 bg-gradient-to-tl from-[#110707]/90 via-[#110707]/35 to-transparent" />

        {/* Light Left-Edge Scrim Only (Keeps Video Bright & Vivid) */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#110707]/60 via-[#110707]/15 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#110707]/80 to-transparent" />

        <ChristmasBannerBackdrop />

        <div className="relative z-20 mx-auto flex min-h-[460px] max-w-7xl items-center px-4 py-10 sm:min-h-[580px] sm:px-6 sm:py-14 lg:min-h-[640px] lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="max-w-xl"
          >
            <h1 className="font-serif text-3xl font-extrabold leading-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] sm:text-5xl lg:text-6xl">
              The Royal{' '}
              <span className="gold-shimmer">Christmas Biryani</span>{' '}
              Bucket
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-amber-50/90 drop-shadow sm:text-lg">
              Celebrate Christmas with{' '}
              <strong className="text-white">Jessy Caterers</strong>. Every
              signature bucket serves{' '}
              <strong className="text-emerald-300">7 to 8 members</strong> and is packed hot with{' '}
              <span className="text-amber-300 font-semibold">
                Biryani, Onion Raita, Brinjal Pachadi, Chicken 65 (16 Pcs) &amp; Bread Halwa
              </span>
              . Order as many buckets as you wish!
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href="#order-section"
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#C80815] via-[#E11D48] to-amber-600 px-7 py-4 text-sm font-extrabold text-white shadow-2xl shadow-red-950/70 transition-all hover:scale-[1.03] hover:brightness-110"
              >
                <ShoppingBag className="h-4 w-4" />
                Order Now • Chicken ₹{BIRYANI_PRICES.CHICKEN.toLocaleString('en-IN')} | Mutton ₹{BIRYANI_PRICES.MUTTON.toLocaleString('en-IN')}
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-1" />
              </a>

              <div className="rounded-2xl border border-amber-400/35 bg-black/55 px-5 py-3 backdrop-blur-md">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-amber-300/90">
                  Live Remaining
                </span>
                <span className="font-serif text-xl font-bold text-white">
                  {campaign.remainingBuckets.toLocaleString()} /{' '}
                  {campaign.maxBuckets.toLocaleString()}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4 ITEMS INSIDE 1 BUCKET */}
      <BucketContentsShowcase />

      {/* ORDER SECTION */}
      <section
        id="order-section"
        className="relative z-10 mx-auto max-w-5xl px-4 pb-28 pt-8 sm:px-6 lg:px-8"
      >
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
            Instant Booking • Thirunindravur, Avadi &amp; Padi
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
            Reserve Your Christmas Buckets
          </h2>
        </div>

        <div className="space-y-6">
          <LiveInventoryGauge
            maxBuckets={campaign.maxBuckets}
            totalSoldBuckets={campaign.totalSoldBuckets}
            remainingBuckets={campaign.remainingBuckets}
            requestedQty={quantity}
          />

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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/80">
                      Pincode *
                    </label>
                    <input
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="e.g. 600102"
                      className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/80">
                    Customer Address *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Door No, Street, Landmark..."
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-amber-400"
                  />
                </div>

                {/* Biryani Type: Chicken or Mutton */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/80">
                    Biryani Preference (Chicken / Mutton) *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        {
                          id: 'CHICKEN',
                          label: 'Chicken Biryani',
                          tag: 'Classic Festive',
                          price: BIRYANI_PRICES.CHICKEN,
                        },
                        {
                          id: 'MUTTON',
                          label: 'Mutton Biryani',
                          tag: 'Royal Feast',
                          price: BIRYANI_PRICES.MUTTON,
                        },
                      ] as const
                    ).map((opt) => {
                      const active = biryaniType === opt.id;
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setBiryaniType(opt.id)}
                          className={`rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                            active
                              ? 'border-amber-400 bg-gradient-to-r from-[#C80815]/55 to-amber-600/30 text-white shadow-md'
                              : 'border-white/15 bg-black/40 text-amber-100/75 hover:border-amber-400/40'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="block text-xs font-extrabold">{opt.label}</span>
                            <span className="text-xs font-extrabold text-amber-300">
                              ₹{opt.price.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <span className="block text-[10px] text-amber-300/80">{opt.tag}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Unlimited Quantity Picker */}
                <div className="rounded-2xl border border-amber-400/30 bg-black/35 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                        Number of Buckets
                      </span>
                      <span className="text-[11px] text-amber-100/65">
                        1 Bucket serves 7–8 members •{' '}
                        <strong className="text-emerald-300">
                          Feeds ~{quantity * 7}–{quantity * 8} people
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(Math.max(1, parseInt(e.target.value || '1', 10)))
                        }
                        className="w-20 rounded-xl border border-amber-400/40 bg-black/60 py-1.5 text-center text-base font-extrabold text-amber-300 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => q + 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {[1, 5, 10, 25, 50].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setQuantity(preset)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          quantity === preset
                            ? 'bg-amber-400 text-black'
                            : 'bg-white/10 text-amber-100 hover:bg-white/20'
                        }`}
                      >
                        {preset} {preset === 1 ? 'Bucket' : 'Buckets'}
                      </button>
                    ))}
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
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-amber-100/75">
                      {quantity} × ₹{getBucketPrice(biryaniType).toLocaleString('en-IN')} ({biryaniType === 'MUTTON' ? 'Mutton' : 'Chicken'})
                    </span>
                    <span className="font-serif text-2xl font-extrabold text-amber-300">
                      ₹{(quantity * getBucketPrice(biryaniType)).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#C80815] via-[#E11D48] to-amber-600 px-6 py-4 text-sm font-extrabold text-white shadow-xl shadow-red-950/60 transition hover:scale-[1.01] hover:brightness-110"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {selectedArea === 'OTHER'
                      ? 'Request Super Admin Approval'
                      : isOverflow
                        ? 'Proceed & Request Super Admin Approval'
                        : 'Proceed to Payment'}
                  </button>
                </div>
              </div>
            </div>
          </motion.form>
        </div>
      </section>

      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        onReturnHome={handleReturnHome}
        quantity={quantity}
        unitPrice={getBucketPrice(biryaniType)}
        isOverflow={isOverflow}
        isOtherLocation={selectedArea === 'OTHER'}
        customer={{
          customerName,
          customerPhone,
          customerEmail,
          address,
          pincode,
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
