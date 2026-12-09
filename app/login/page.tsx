'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { AuthShell } from '@/app/components/auth/AuthShell';
import { PasswordField, RateLimitBanner, useCooldown } from '@/app/components/auth/PasswordField';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Mail, ArrowRight, AlertCircle } from 'lucide-react';

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/court/dashboard';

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

    const result = await login(email, password);
    if (result.success) {
      router.push(redirectUrl);
    } else {
      if (result.retryAfterSeconds) {
        startCooldown(result.retryAfterSeconds);
      } else {
        setError(result.error || 'Invalid email or password');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-[#E7E5E4] rounded-2xl shadow-none">
      <CardContent className="p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#141413] tracking-tight">Sign in</h1>
          <p className="text-sm text-[#57534E] mt-1">
            Continue working on your saved consumer complaints.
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
            <Label htmlFor="login-email" className="block text-xs font-semibold text-[#141413] mb-1.5">
              Email address
            </Label>
            <div className="relative">
              <Mail
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none z-10"
              />
              <Input
                id="login-email"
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

          <PasswordField
            id="login-password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            rightLabel={
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#065F46] hover:text-[#064E3B] transition-colors"
              >
                Forgot password?
              </Link>
            }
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
                <span>Sign In</span>
                <ArrowRight size={16} />
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E7E5E4] text-center">
          <p className="text-xs sm:text-sm text-[#57534E]">
            New to Consumer Nyay Mitra?{' '}
            <Link
              href="/register"
              className="font-semibold text-[#065F46] hover:text-[#064E3B] transition-colors"
            >
              Create an account
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      headline="Pick up right where you left off."
      subheadline="Review your drafted complaints, manage supporting evidence, and export court-ready packets."
    >
      <Suspense
        fallback={
          <Card className="border-[#E7E5E4] rounded-2xl shadow-none">
            <CardContent className="p-8 text-center text-sm text-[#57534E]">
              Loading sign in...
            </CardContent>
          </Card>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
