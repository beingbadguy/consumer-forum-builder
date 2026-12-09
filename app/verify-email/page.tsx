'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/app/components/auth/AuthShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, ArrowRight } from 'lucide-react';

function VerifyEmailContent() {
  return (
    <Card className="border-[#E7E5E4] rounded-2xl shadow-none text-center">
      <CardContent className="p-6 sm:p-8">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 text-[#065F46] flex items-center justify-center mb-4">
          <CheckCircle size={24} />
        </div>

        <h1 className="text-2xl font-bold text-[#141413] tracking-tight">Email verified</h1>
        <p className="text-sm text-[#57534E] mt-2 mb-6 leading-relaxed">
          Your Consumer Nyay Mitra account is active and ready for drafting complaints.
        </p>

        <Link href="/court/dashboard" className="block">
          <Button variant="brand" className="w-full min-h-[46px] h-11 text-sm font-semibold rounded-xl">
            <span>Continue to Dashboard</span>
            <ArrowRight size={16} />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      headline="Your account is verified."
      subheadline="You can now create, save, and export consumer court complaints anytime."
    >
      <Suspense
        fallback={
          <Card className="border-[#E7E5E4] rounded-2xl shadow-none">
            <CardContent className="p-8 text-center text-sm text-[#57534E]">
              Checking verification...
            </CardContent>
          </Card>
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </AuthShell>
  );
}
