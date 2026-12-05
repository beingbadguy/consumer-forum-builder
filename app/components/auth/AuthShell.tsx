'use client';

import React from 'react';
import Link from 'next/link';
import { Scale, ArrowLeft } from 'lucide-react';

interface AuthShellProps {
  children: React.ReactNode;
  variant?: 'citizen' | 'admin';
  eyebrow?: string;
  headline?: string;
  subheadline?: string;
}

export function AuthShell({
  children,
  variant = 'citizen',
  eyebrow = 'Consumer Protection Act, 2019',
  headline = 'Draft your consumer court complaint, ready to file.',
  subheadline = 'Prepare District, State, and National Commission petitions in English or Hindi.',
}: AuthShellProps) {
  if (variant === 'admin') {
    return (
      <div className="min-h-screen bg-[#0B0F14] text-white flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(6,78,59,0.28),transparent_55%)]"
        />
        <div className="relative w-full max-w-md">{children}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#141413] flex flex-col lg:grid lg:grid-cols-12 selection:bg-emerald-100 selection:text-emerald-950">
      {/* Desktop Editorial Rail */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#064E3B] text-white p-10 xl:p-14 flex-col justify-between">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
              <Scale size={18} />
            </div>
            <span className="font-bold text-lg tracking-tight">
              Consumer <span className="text-emerald-200">Mitra</span>
            </span>
          </Link>

          <div className="mt-16 max-w-md space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-200/90">
              {eyebrow}
            </p>
            <h2 className="font-display text-3xl xl:text-4xl font-medium tracking-[-0.02em] leading-[1.12]">
              {headline}
            </h2>
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              {subheadline}
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-white/15 flex items-center justify-between text-xs text-emerald-100/70">
          <span>Citizen Filing Portal</span>
          <span>Section 35 · CPA 2019</span>
        </div>
      </aside>

      {/* Main Form Column */}
      <div className="flex-1 lg:col-span-7 flex flex-col">
        {/* Mobile Top Bar */}
        <header className="lg:hidden border-b border-[#E7E5E4] bg-[#FAFAF8]/95 backdrop-blur-sm px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-[#064E3B] flex items-center justify-center text-white shrink-0">
              <Scale size={16} />
            </div>
            <span className="font-bold text-base tracking-tight text-[#141413] whitespace-nowrap">
              Consumer <span className="text-[#065F46]">Mitra</span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-[#141413] py-2 px-2.5 rounded-lg whitespace-nowrap"
          >
            <ArrowLeft size={14} />
            <span>Home</span>
          </Link>
        </header>

        <main className="flex-1 flex flex-col justify-start sm:justify-center items-center px-4 py-7 sm:px-6 sm:py-12">
          <div className="w-full max-w-[420px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
