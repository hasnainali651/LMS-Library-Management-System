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
 * EmptyStateIllustration — an open box drawn with a dashed body and an empty
 * slot inside it. The gold dashed lines mark the gap that is waiting to be
 * filled, so the accent carries meaning instead of decorating the surface.
 */
export const EmptyStateIllustration: React.FC<IllustrationProps> = ({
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
    {/* open box — back panel and rim, solid so the volume reads */}
    <path d="M78 78 120 54 162 78" />
    <path d="M70 78h100" />

    {/* open box — body, dashed to read as an empty placeholder */}
    <path d="M70 78 84 142h72l14-64" stroke={SOFT} strokeDasharray="6 7" />

    {/* the slot that is waiting to be filled */}
    <path d="M96 98h48" stroke={GOLD} strokeWidth={2} strokeDasharray="5 6" />
    <path d="M96 114h30" stroke={GOLD} strokeWidth={2} strokeDasharray="5 6" opacity={0.55} />
  </svg>
);
