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
 * NetworkErrorIllustration — a plug pulled out of its socket, with both cables
 * still trailing away and a gold spark in the gap between the prongs and the
 * outlets. The spark is the only accent: it marks exactly where the connection
 * failed, nothing else on the drawing competes with it.
 */
export const NetworkErrorIllustration: React.FC<IllustrationProps> = ({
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
    {/* socket — wall side */}
    <path d="M44 90C32 90 30 72 18 72" />
    <rect x="44" y="58" width="52" height="64" rx="14" />
    <rect x="78" y="72" width="12" height="8" rx="4" stroke={SOFT} strokeWidth={2} />
    <rect x="78" y="100" width="12" height="8" rx="4" stroke={SOFT} strokeWidth={2} />

    {/* plug — pulled out, prongs still pointing at the socket */}
    <rect x="136" y="58" width="52" height="64" rx="14" />
    <path d="M136 76h-22M136 104h-22" />
    <path d="M188 90c12 0 14 18 26 18" />

    {/* the break itself */}
    <path d="M108 78l-8 12h7l-8 12" stroke={GOLD} />
  </svg>
);
