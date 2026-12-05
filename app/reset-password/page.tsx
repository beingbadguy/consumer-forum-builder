'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthShell } from '@/app/components/auth/AuthShell';
import { PasswordField, RateLimitBanner, useCooldown } from '@/app/components/auth/PasswordField';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const router = useRouter();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { secondsLeft, startCooldown } = useCooldown();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (secondsLeft > 0) return;
    setError('');

    if (!token) {
      setError('This password reset link is incomplete or invalid. Please request a new one.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.retryAfterSeconds) {
          startCooldown(data.retryAfterSeconds);
        } else {
          setError(data.error || 'Failed to update password.');
        }
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      }
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-[#E7E5E4] rounded-2xl shadow-none">
      <CardContent className="p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#141413] tracking-tight">Create new password</h1>
          <p className="text-sm text-[#57534E] mt-1">
            Choose a password of at least 8 characters.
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

        {success && (
          <div
            role="status"
            className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-900"
          >
            <CheckCircle size={16} className="text-[#065F46] shrink-0 mt-0.5" />
            <span>Password updated. Redirecting you to sign in...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordField
            id="reset-new-password"
            label="New password"
            value={newPassword}
            onChange={setNewPassword}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            showStrength
          />

          <PasswordField
            id="reset-confirm-password"
            label="Confirm new password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Re-enter new password"
            autoComplete="new-password"
          />

          <Button
            type="submit"
            variant="brand"
            disabled={isSubmitting || success || secondsLeft > 0}
            className="w-full min-h-[46px] h-11 mt-2 text-sm font-semibold rounded-xl"
          >
            {isSubmitting ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Save New Password</span>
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
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      headline="Set a strong new password."
      subheadline="Once updated, you can sign back in and continue preparing your consumer complaint."
    >
      <Suspense
        fallback={
          <Card className="border-[#E7E5E4] rounded-2xl shadow-none">
            <CardContent className="p-8 text-center text-sm text-[#57534E]">
              Loading reset form...
            </CardContent>
          </Card>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
