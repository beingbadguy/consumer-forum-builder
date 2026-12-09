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
import { Mail, User, ArrowRight, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { secondsLeft, startCooldown } = useCooldown();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (secondsLeft > 0) return;
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!agreedTerms) {
      setError('Please accept the terms to create your account.');
      return;
    }

    setIsSubmitting(true);
    const result = await register(name, email, password);

    if (result.success) {
      router.push('/court/dashboard');
    } else {
      if (result.retryAfterSeconds) {
        startCooldown(result.retryAfterSeconds);
      } else {
        setError(result.error || 'Could not complete registration');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      headline="Create your citizen account."
      subheadline="Start drafting your consumer complaint with guided formatting in English or Hindi."
    >
      <Card className="border-[#E7E5E4] rounded-2xl shadow-none">
        <CardContent className="p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[#141413] tracking-tight">Create an account</h1>
            <p className="text-sm text-[#57534E] mt-1">
              Set up your workspace to draft and export legal filings.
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
              <Label htmlFor="register-name" className="block text-xs font-semibold text-[#141413] mb-1.5">
                Full name
              </Label>
              <div className="relative">
                <User
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none z-10"
                />
                <Input
                  id="register-name"
                  noTransliterate
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rajesh Kumar Sharma"
                  className="min-h-[44px] h-11 pl-10 pr-3.5 rounded-xl bg-[#FAFAF8] border-[#E7E5E4] text-base sm:text-sm text-[#141413] placeholder:text-[#A8A29E] focus-visible:bg-white focus-visible:border-[#064E3B] focus-visible:ring-[#064E3B]"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="register-email" className="block text-xs font-semibold text-[#141413] mb-1.5">
                Email address
              </Label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none z-10"
                />
                <Input
                  id="register-email"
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
              id="register-password"
              label="Password"
              value={password}
              onChange={setPassword}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              showStrength
            />

            <PasswordField
              id="register-confirm"
              label="Confirm password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />

            <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[#D6D3D1] accent-[#064E3B] cursor-pointer"
              />
              <span className="text-xs text-[#57534E] leading-relaxed">
                I agree to use Consumer Nyay Mitra for lawful complaint preparation under the Consumer Protection Act, 2019.
              </span>
            </label>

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
                  <span>Create Account</span>
                  <ArrowRight size={16} />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E7E5E4] text-center">
            <p className="text-xs sm:text-sm text-[#57534E]">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-semibold text-[#065F46] hover:text-[#064E3B] transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
