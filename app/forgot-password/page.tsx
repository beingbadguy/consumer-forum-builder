'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/app/components/auth/AuthShell';
import { RateLimitBanner, useCooldown } from '@/app/components/auth/PasswordField';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Mail, ArrowLeft, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const { secondsLeft, startCooldown } = useCooldown();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (secondsLeft > 0) return;
    setError('');
    setStatusMessage('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.retryAfterSeconds) {
          startCooldown(data.retryAfterSeconds);
        } else {
          setError(data.error || 'Failed to send reset instructions.');
        }
      } else {
        setStatusMessage(
          data.message || 'If an account exists with this email, a password reset link has been sent.'
        );
      }
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      headline="Recover access to your account."
      subheadline="Enter the email address associated with your Consumer Nyay Mitra account."
    >
      <Card className="border-[#E7E5E4] rounded-2xl shadow-none">
        <CardContent className="p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#141413] tracking-tight">Reset password</h1>
            <p className="text-sm text-[#57534E] mt-1">
              Enter your registered email to receive a reset link.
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

          {statusMessage && (
            <div
              role="status"
              className="mb-5 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-900"
            >
              <CheckCircle size={16} className="text-[#065F46] shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="forgot-email" className="block text-xs font-semibold text-[#141413] mb-1.5">
                Email address
              </Label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none z-10"
                />
                <Input
                  id="forgot-email"
                  noTransliterate
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="min-h-[44px] h-11 pl-10 pr-3.5 rounded-xl bg-[#FAFAF8] border-[#E7E5E4] text-base sm:text-sm text-[#141413] placeholder:text-[#A8A29E] focus-visible:bg-white focus-visible:border-[#064E3B] focus-visible:ring-[#064E3B]"
                />
              </div>
            </div>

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
                  <span>Send Reset Link</span>
                  <ArrowRight size={16} />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E7E5E4] text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-[#141413] transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
