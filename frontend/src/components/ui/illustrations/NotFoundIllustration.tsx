import React from 'react';
import { cn } from '@/lib/utils';

/** Fallbacks keep each illustration self-contained; the tokens win once they're loaded. */
const SOFT = 'var(--ink-300, #B4AC9C)';
const GOLD = 'var(--gold-500, #C9A227)';

export type IllustrationProps = React.SVGProps<SVGSVGElement> & {
  /** Accessible name. Omit to render the illustration as decorative (aria-hidden). */
  label?: string;
};

/**
 * NotFoundIllustration — a large question mark rising off an open book.
 * The mark is the single accent (gold); the book stays in the inherited ink
 * tone so the illustration sits inside either theme without recolouring.
 */
export const NotFoundIllustration: React.FC<IllustrationProps> = ({
  label,
  className,
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 240 180"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn('h-auto w-full', className)}
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    {...props}
  >
    {/* the question mark — the hero */}
    <g stroke={GOLD} strokeWidth={6}>
      <path d="M96 44a24 24 0 0 1 48 0c0 16-24 16-24 32" />
      <path d="M120 90h.01" strokeWidth={7} />
    </g>

    {/* open book */}
    <path d="M120 116c-16-9-36-11-56-8v38c20-3 40-1 56 6" />
    <path d="M120 116c16-9 36-11 56-8v38c-20-3-40-1-56 6" />
    <path d="M120 116v36" strokeWidth={2} />

    {/* page text — quiet lines, never competing with the mark */}
    <path d="M78 126h30M78 138h20" stroke={SOFT} strokeWidth={2} />
    <path d="M132 126h30M142 138h20" stroke={SOFT} strokeWidth={2} />
  </svg>
);
