'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from './context/AuthContext';
import { Button } from '@/components/ui/button';
import { Scale, ArrowRight, FileText, Languages, Download } from 'lucide-react';

const CAPABILITIES = [
  {
    icon: FileText,
    title: 'Complete Filing Packet',
    detail: 'Proforma, Memo of Parties, Facts, Prayer, Affidavit, Index, and Vakalatnama.',
  },
  {
    icon: Languages,
    title: 'English & Hindi',
    detail: 'Draft in either language with built-in phonetic Hindi typing.',
  },
  {
    icon: Download,
    title: 'Word & PDF Export',
    detail: 'Download matching .docx and A4 PDFs formatted with standard court margins.',
  },
];

export default function LandingPage() {
  const { user, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#141413] flex flex-col selection:bg-emerald-100 selection:text-emerald-950">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#FAFAF8]/90 backdrop-blur-md border-b border-[#E7E5E4]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#064E3B] flex items-center justify-center text-white shrink-0 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
              <Scale size={17} />
            </div>
            <span className="font-bold text-base sm:text-lg tracking-tight text-[#141413] whitespace-nowrap">
              Consumer <span className="text-[#065F46]">Mitra</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {isLoading ? (
              <div className="w-24 h-9 bg-[#E7E5E4]/60 rounded-xl animate-pulse" />
            ) : user ? (
              <>
                {user.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="hidden sm:inline-flex min-h-[40px] items-center px-3.5 py-2 text-xs font-semibold text-[#141413] hover:bg-white rounded-xl border border-[#E7E5E4] transition-colors whitespace-nowrap"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  href="/court/dashboard"
                  className="min-h-[40px] px-3.5 sm:px-4 py-2 bg-[#064E3B] hover:bg-[#065F46] text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Dashboard</span>
                  <ArrowRight size={14} className="shrink-0" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="min-h-[40px] inline-flex items-center px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#44403C] hover:text-[#141413] hover:bg-white rounded-xl transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="min-h-[40px] px-3 sm:px-4 py-2 bg-[#064E3B] hover:bg-[#065F46] text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight size={14} className="shrink-0" />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col justify-center">
        <section className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-16 pb-14 sm:pt-24 sm:pb-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#065F46]">
              Consumer Protection Act, 2019
            </p>

            <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-medium tracking-[-0.025em] leading-[1.08] text-[#141413]">
              Draft your consumer court complaint, ready to file.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#57534E] leading-relaxed">
              Prepare District, State, and National Commission petitions in English or Hindi, and export matching Word and PDF documents.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link href={user ? '/court/dashboard' : '/register'}>
                <Button variant="brand" className="w-full sm:w-auto min-h-[48px] h-12 px-6 text-sm font-semibold rounded-xl">
                  <span>{user ? 'Open Dashboard' : 'Start a Complaint'}</span>
                  <ArrowRight size={16} />
                </Button>
              </Link>

              {!user && (
                <Link href="/login">
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto min-h-[48px] h-12 px-6 bg-white hover:bg-[#F5F5F4] text-[#141413] text-sm font-semibold rounded-xl border-[#E7E5E4]"
                  >
                    Sign In to Portal
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Concise 3-item summary strip */}
          <div className="mt-16 sm:mt-20 pt-10 border-t border-[#E7E5E4] grid grid-cols-1 md:grid-cols-3 gap-8">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-white border border-[#E7E5E4] flex items-center justify-center text-[#065F46] shrink-0 mt-0.5">
                    <Icon size={17} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#141413]">{item.title}</h2>
                    <p className="mt-1 text-xs text-[#57534E] leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7E5E4] bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#78716C]">
          <div className="flex items-center gap-2">
            <Scale size={15} className="text-[#065F46]" />
            <span className="font-semibold text-[#141413]">Consumer Mitra</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-[#141413] transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-[#141413] transition-colors">
              Register
            </Link>
            
          </div>
        </div>
      </footer>
    </div>
  );
}
