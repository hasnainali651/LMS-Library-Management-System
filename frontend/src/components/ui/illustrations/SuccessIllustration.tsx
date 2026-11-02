import React from 'react';
import { cn } from '@/lib/utils';

/** Fallbacks keep each illustration self-contained; the tokens win once they're loaded. */
const SUCCESS_FILL = 'var(--forest-100, #D9E8DD)';
const SUCCESS_LINE = 'var(--forest-500, #3F6B52)';
const SUCCESS_TICK = 'var(--forest-600, #2F5440)';

export type IllustrationProps = React.SVGProps<SVGSVGElement> & {
  /** Accessible name. Omit to render the illustration as decorative (aria-hidden). */
  label?: string;
};

/**
 * SuccessIllustration — a single bold check inside a filled circle.
 * This is the one place a flat colour fill is correct: the fill is carrying
 * the "succeeded" meaning, not decorating the surface.
 */
export const SuccessIllustration: React.FC<IllustrationProps> = ({
  label,
  className,
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 240 180"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn('h-auto w-full', className)}
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    {...props}
  >
    <circle
      cx="120"
      cy="90"
      r="46"
      fill={SUCCESS_FILL}
      stroke={SUCCESS_LINE}
      strokeWidth={2.5}
    />
    <path d="M99 91l15 15 29-32" stroke={SUCCESS_TICK} strokeWidth={7} />
  </svg>
);
