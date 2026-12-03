'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles, Search, Flame } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Order Bucket', mobileLabel: 'Order', icon: Flame },
    { href: '/track', label: 'Track Order', mobileLabel: 'Track', icon: Search },
  ];

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="sticky top-0 z-50 border-b border-amber-500/20 bg-[#110707]/85 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl border-2 border-amber-400/60 bg-[#C80815] shadow-lg shadow-red-900/40 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 sm:h-11 sm:w-11">
            <Image
              src="/images/jc-icon.png"
              alt="Jessy Caterers Logo"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-serif text-base font-bold tracking-wide text-white sm:text-xl">
                Jessy Caterers
              </span>
              <span className="hidden items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300 md:inline-flex">
                <Sparkles className="h-2.5 w-2.5" /> Christmas 2026
              </span>
            </div>
            <p className="truncate text-[10px] text-amber-200/70 sm:text-[11px]">
              Royal Christmas Biryani Bucket • 1,000 Exclusive
            </p>
          </div>
        </Link>

        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-[#C80815] to-[#99050F] text-white shadow-lg shadow-red-900/50'
                    : 'text-amber-100/80 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="sm:hidden">{item.mobileLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </motion.header>
  );
}
