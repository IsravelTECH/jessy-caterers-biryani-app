'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Phone, UserCheck, Compass, CalendarClock, Truck } from 'lucide-react';
import { formatIndianPhone } from '@/lib/phone';

export type LocationCode = 'A' | 'B' | 'C' | 'OTHER';

export interface AreaAdminInfo {
  id: string;
  areaCode: 'A' | 'B' | 'C';
  zoneName: string;
  adminName: string;
  phone: string;
  address: string;
  pincodeRange: string;
}

export const AREA_LABELS: Record<LocationCode, string> = {
  A: 'Thirunindravur',
  B: 'Avadi',
  C: 'Padi',
  OTHER: 'Other',
};

const FALLBACK_AREA_ADMINS: AreaAdminInfo[] = [
  {
    id: 'fallback-a',
    areaCode: 'A',
    zoneName: 'Zone A — Thirunindravur',
    adminName: 'Admin A — Thirunindravur Hub',
    phone: '+91 9629231504',
    address:
      'Jessy Caterers, 528, Ponnamal Nagar, Nadukuthagai, Thirunindravur, Tamil Nadu 602024',
    pincodeRange: '602024',
  },
  {
    id: 'fallback-b',
    areaCode: 'B',
    zoneName: 'Zone B — Avadi',
    adminName: 'Admin B — Avadi Hub',
    phone: '+91 8148272300',
    address:
      'APR Party Hall, 3, Jothi Ramalingam St, near Avadi Bus Depot, Bhaktavatsala Puram, Vasantham Nagar, Bakthavachalapuram, Avadi, Tamil Nadu 600054',
    pincodeRange: '600054',
  },
  {
    id: 'fallback-c',
    areaCode: 'C',
    zoneName: 'Zone C — Padi (TVS Lucas)',
    adminName: 'Admin C — Padi Pickup Hub',
    phone: '+91 9962970100',
    address: 'Padi — TVS Lucas (Under the Bridge), Padi, Chennai',
    pincodeRange: '600050',
  },
];

interface AreaAdminSelectorProps {
  areaAdmins: AreaAdminInfo[];
  selectedArea: LocationCode;
  onSelect: (area: LocationCode) => void;
}

export function AreaAdminSelector({
  areaAdmins,
  selectedArea,
  onSelect,
}: AreaAdminSelectorProps) {
  const effectiveAdmins =
    areaAdmins && areaAdmins.length > 0 ? areaAdmins : FALLBACK_AREA_ADMINS;
  const activeAdmin =
    selectedArea === 'OTHER'
      ? null
      : effectiveAdmins.find((a) => a.areaCode === selectedArea) ||
        FALLBACK_AREA_ADMINS.find((a) => a.areaCode === selectedArea);

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-amber-300">
          Select Location (Thirunindravur, Avadi, or Padi) *
        </label>
        {/* TODO: Uncomment 'OTHER' in the array below and change sm:grid-cols-3 back to sm:grid-cols-4 when ready */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {(['A', 'B', 'C' /* , 'OTHER' */] as LocationCode[]).map((code) => {
            const admin =
              code === 'OTHER'
                ? null
                : effectiveAdmins.find((a) => a.areaCode === code);
            const isSelected = selectedArea === code;
            const cityLabel = AREA_LABELS[code];
            return (
              <motion.button
                key={code}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelect(code)}
                className={`relative overflow-hidden rounded-2xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? 'border-amber-400 bg-gradient-to-br from-[#C80815]/55 to-[#78040C]/75 shadow-lg shadow-red-950/60'
                    : 'border-white/15 bg-white/5 hover:border-amber-400/40 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-sm font-extrabold text-white sm:text-base">
                    {cityLabel}
                  </span>
                  {isSelected && (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]" />
                  )}
                </div>
                <p className="mt-0.5 text-[11px] font-medium text-amber-100/75">
                  {code === 'OTHER'
                    ? 'Custom Area'
                    : `Pincode: ${admin?.pincodeRange || 'Hub'}`}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Location Hub Details Card */}
      <AnimatePresence mode="wait">
        {selectedArea === 'OTHER' ? (
          <motion.div
            key="OTHER"
            initial={{ opacity: 0, y: 12, rotateX: -8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: -10, rotateX: 8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative overflow-hidden rounded-2xl border border-amber-400/45 bg-gradient-to-br from-[#2b0b0e]/90 via-[#1a090a]/95 to-[#120607] p-4 shadow-xl"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/20 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 items-center justify-center rounded-lg bg-amber-500 px-2.5 text-xs font-extrabold text-black">
                  Other
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                    Super Admin Review • Pickup Only
                  </p>
                  <p className="text-sm font-bold text-white">
                    Other Location Order Request
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-amber-400/40 bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                Approval Needed
              </span>
            </div>

            <p className="mb-3 text-xs leading-relaxed text-amber-100/85">
              Ordering from outside Thirunindravur, Avadi, or Padi? All orders are <strong className="text-amber-300">Pickup Only</strong>. Submit your request with your address &amp; pincode — our Super Admin will review it and send you a response via email.
            </p>

            <div className="grid grid-cols-1 gap-2 rounded-xl border border-amber-400/30 bg-black/40 p-3 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div>
                  <span className="block text-[10px] font-bold uppercase text-rose-300">
                    Order Deadline
                  </span>
                  <span className="font-semibold text-white">
                    Before 24.12.2026 (9:30 AM)
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <span className="block text-[10px] font-bold uppercase text-emerald-300">
                    Pickup Window (Pickup Only)
                  </span>
                  <span className="font-semibold text-white">
                    After 25.12.2026 (11:30 AM)
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ) : activeAdmin && (
          <motion.div
            key={activeAdmin.areaCode}
            initial={{ opacity: 0, y: 12, rotateX: -8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: -10, rotateX: 8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-br from-[#2b0b0e]/90 via-[#1a090a]/95 to-[#120607] p-4 shadow-xl"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/20 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 items-center justify-center rounded-lg bg-[#C80815] px-2.5 text-xs font-extrabold text-white">
                  {AREA_LABELS[activeAdmin.areaCode]}
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                    Assigned {AREA_LABELS[activeAdmin.areaCode]} Hub
                  </p>
                  <p className="text-sm font-bold text-white">
                    {AREA_LABELS[activeAdmin.areaCode]} Hub (Pickup Only)
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                Active Hub
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-2 text-amber-50">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <span className="block text-[10px] uppercase text-amber-200/60">
                    Hub Coordinator
                  </span>
                  <span className="font-semibold">
                    {AREA_LABELS[activeAdmin.areaCode]} Hub ({activeAdmin.adminName.split('—')[0].trim()})
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2 text-amber-50">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <span className="block text-[10px] uppercase text-amber-200/60">
                    Phone Number
                  </span>
                  <span className="font-semibold">{formatIndianPhone(activeAdmin.phone)}</span>
                </div>
              </div>

              <div className="flex items-start gap-2 text-amber-50 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <span className="block text-[10px] uppercase text-amber-200/60">
                    Hub Address
                  </span>
                  <span className="font-medium leading-relaxed text-amber-100/90">
                    {activeAdmin.address}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2 text-amber-50 sm:col-span-2">
                <Compass className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <span className="block text-[10px] uppercase text-amber-200/60">
                    Pincode
                  </span>
                  <span className="font-medium text-amber-200/90">
                    {activeAdmin.pincodeRange}
                  </span>
                </div>
              </div>

              {/* Order Deadline & Pickup/Delivery Window (For All Locations) */}
              <div className="mt-1 grid grid-cols-1 gap-2 rounded-xl border border-amber-400/30 bg-black/40 p-3 sm:col-span-2 sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-rose-300">
                      Order Deadline
                    </span>
                    <span className="font-semibold text-white">
                      Before 24.12.2026 (9:30 AM)
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-emerald-300">
                      Pickup Window (Pickup Only)
                    </span>
                    <span className="font-semibold text-white">
                      After 25.12.2026 (11:30 AM)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
