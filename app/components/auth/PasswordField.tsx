'use client';

import React, { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, Clock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export function useCooldown() {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  return {
    secondsLeft,
    startCooldown: (seconds?: number) => {
      if (seconds && seconds > 0) {
        setSecondsLeft(Math.ceil(seconds));
      }
    },
  };
}

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  showStrength?: boolean;
  rightLabel?: React.ReactNode;
}

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-neutral-200' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-emerald-600' };
  return { score: 4, label: 'Strong', color: 'bg-[#064E3B]' };
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder = '••••••••',
  autoComplete,
  required = true,
  showStrength = false,
  rightLabel,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? getPasswordStrength(value) : null;

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <Label htmlFor={id} className="text-xs font-semibold text-[#141413]">
          {label}
        </Label>
        {rightLabel}
      </div>

      <div className="relative">
        <Lock
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none z-10"
        />
        <Input
          id={id}
          noTransliterate
          type={visible ? 'text' : 'password'}
          required={required}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-[44px] h-11 pl-10 pr-11 rounded-xl bg-[#FAFAF8] border-[#E7E5E4] text-base sm:text-sm text-[#141413] placeholder:text-[#A8A29E] focus-visible:bg-white focus-visible:border-[#064E3B] focus-visible:ring-[#064E3B]"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-[#78716C] hover:text-[#141413] hover:bg-[#F5F5F4]"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </Button>
      </div>

      {showStrength && value.length > 0 && strength && (
        <div className="mt-2 space-y-1">
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`h-1 rounded-full transition-colors ${
                  strength.score >= step ? strength.color : 'bg-[#E7E5E4]'
                }`}
              />
            ))}
          </div>
          <p className="text-[11px] text-[#57534E]">
            Strength: <span className="font-semibold text-[#141413]">{strength.label}</span>
          </p>
        </div>
      )}
    </div>
  );
}

interface RateLimitBannerProps {
  secondsRemaining: number;
}

export function RateLimitBanner({ secondsRemaining }: RateLimitBannerProps) {
  if (secondsRemaining <= 0) return null;

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const formatted = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-5 p-3.5 rounded-xl border bg-amber-50 border-amber-200 text-amber-900 flex items-start gap-2.5 text-xs"
    >
      <Clock size={16} className="shrink-0 mt-0.5 text-amber-600" />
      <span>
        Too many attempts. Please wait{' '}
        <strong className="font-semibold tabular-nums">{formatted}</strong> before trying again.
      </span>
    </div>
  );
}
