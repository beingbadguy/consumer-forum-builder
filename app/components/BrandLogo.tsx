import React from 'react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  size?: number;
}

/**
 * Consumer Nyay Mitra shield-and-scales emblem matching the brand mark.
 */
export function BrandLogo({ className, size = 36 }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      {/* Outer Navy Shield */}
      <path
        d="M32 4L10 11.5V28.5C10 43.2 19.4 55.4 32 60C44.6 55.4 54 43.2 54 28.5V11.5L32 4Z"
        fill="#1E3A6E"
      />
      {/* Inner Gold Border */}
      <path
        d="M32 7.2L13 13.7V28.4C13 41.4 21.1 52.1 32 56.4C42.9 52.1 51 41.4 51 28.4V13.7L32 7.2Z"
        stroke="#F59E0B"
        strokeWidth="1.4"
      />
      {/* White Scales Stem & Base */}
      <path
        d="M32 18V43M24.5 43H39.5M20 22.5H44"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Left Scale Strings & Pan */}
      <path
        d="M21 22.5L16.5 33H25.5L21 22.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M15.8 33C15.8 36.2 18.1 38.2 21 38.2C23.9 38.2 26.2 36.2 26.2 33H15.8Z" fill="#F59E0B" />
      {/* Right Scale Strings & Pan */}
      <path
        d="M43 22.5L38.5 33H47.5L43 22.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M37.8 33C37.8 36.2 40.1 38.2 43 38.2C45.9 38.2 48.2 36.2 48.2 33H37.8Z" fill="#F59E0B" />
      {/* Gold Top Finial */}
      <circle cx="32" cy="15.5" r="2.6" fill="#F59E0B" />
      {/* Green Verified Checkmark Badge */}
      <circle cx="49" cy="48" r="10.5" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2" />
      <path
        d="M44.5 48.2L47.5 51.2L53.8 44.8"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
