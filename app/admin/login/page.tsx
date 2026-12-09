'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { AuthShell } from '@/app/components/auth/AuthShell';
import { PasswordField, RateLimitBanner, useCooldown } from '@/app/components/auth/PasswordField';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Mail, ArrowRight, AlertCircle, ArrowLeft } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { secondsLeft, startCooldown } = useCooldown();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (secondsLeft > 0) return;
    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.retryAfterSeconds) {
          startCooldown(data.retryAfterSeconds);
        } else {
          setError(data.error || 'Invalid administrator credentials');
        }
        setIsSubmitting(false);
        return;
      }

      await refreshUser();
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Unable to connect. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Administration Console"
      headline="Manage citizens, complaints, and filings."
      subheadline="Sign in with your administrator account to review activity and oversee portal operations."
    >
      <Card className="border-[#E7E5E4] rounded-2xl shadow-none">
        <CardContent className="p-6 sm:p-8">
          <div className="mb-6">
            <Badge variant="secondary" className="mb-3 gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-[#064E3B] bg-emerald-50 border-emerald-200">
              <Shield size={12} />
              <span>Admin Console</span>
            </Badge>
            <h1 className="text-2xl font-bold text-[#141413] tracking-tight">Admin sign in</h1>
            <p className="text-sm text-[#57534E] mt-1">
              Authorized staff access for Consumer Nyay Mitra.
            </p>
          </div>

          <RateLimitBanner secondsRemaining={secondsLeft} />

          {error && secondsLeft === 0 && (
            <div
              role="alert"
              className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-800"
            >
              <AlertCircle size={16} className="text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="admin-email" className="block text-xs font-semibold text-[#141413] mb-1.5">
                Admin email
              </Label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none z-10"
                />
                <Input
                  id="admin-email"
                  noTransliterate
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@consumernyaymitra.in"
                  className="min-h-[44px] h-11 pl-10 pr-3.5 rounded-xl bg-[#FAFAF8] border-[#E7E5E4] text-base sm:text-sm text-[#141413] placeholder:text-[#A8A29E] focus-visible:bg-white focus-visible:border-[#064E3B] focus-visible:ring-[#064E3B]"
                />
              </div>
            </div>

            <PasswordField
              id="admin-password"
              label="Password"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
            />

            <Button
              type="submit"
              variant="brand"
              disabled={isSubmitting || secondsLeft > 0}
              className="w-full min-h-[46px] h-11 mt-2 text-sm font-semibold rounded-xl"
            >
              {isSubmitting ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to Console</span>
                  <ArrowRight size={16} />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E7E5E4] flex items-center justify-between text-xs text-[#57534E]">
            <span>Authorized staff only</span>
            <Link
              href="/login"
              className="inline-flex items-center gap-1 font-semibold text-[#065F46] hover:text-[#064E3B] transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Citizen Sign In</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
