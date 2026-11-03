'use client';

import React from 'react';
import toast, { Toaster, Toast } from 'react-hot-toast';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@/components/ui/Icon';

/* ─── Interfaces ─── */

export interface BookIssuedToastProps {
  t: Toast;
  transaction: {
    _id?: string;
    dueDate?: string | Date;
    issueDate?: string | Date;
    book?: {
      title?: string;
      coverImage?: string;
      authors?: string[] | string;
    };
    member?: {
      name?: string;
      memberId?: string;
      email?: string;
    };
  };
}

export interface FineAddedToastProps {
  t: Toast;
  amount: number | string;
  bookTitle?: string;
  reason?: string;
  newBalance?: number | string;
}

export interface ReservationReadyToastProps {
  t: Toast;
  bookTitle: string;
  expiresAt: string | Date;
  coverImage?: string;
  reservationId?: string;
  memberId?: string;
}

/* ─── Custom Toast Components ─── */

/**
 * 1. BookIssuedToast: cover thumbnail + member name + issue & due details
 */
export const BookIssuedToast: React.FC<BookIssuedToastProps> = ({ t, transaction }) => {
  const book = transaction.book;
  const member = transaction.member;
  const dueDateStr = transaction.dueDate
    ? new Date(transaction.dueDate).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
    : 'Standard term';

  return (
    <div
      className={`neo-card max-w-md w-full rounded-[var(--radius-lg)] [box-shadow:var(--shadow-md)] p-4 transition-all duration-300 pointer-events-auto ${t.visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-2 scale-95'
        }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Cover thumbnail / fallback */}
        <div className="relative flex-shrink-0 w-12 h-16 rounded-[var(--radius-sm)] overflow-hidden bg-[var(--forest-100)] flex items-center justify-center [box-shadow:var(--neo-inset-sm)]">
          {book?.coverImage ? (
            <Image
              src={book.coverImage}
              alt={book.title || 'Book Cover'}
              width={48}
              height={64}
              className="w-full h-full object-cover"
              unoptimized
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-1 text-[var(--forest-600)]">
              <Icon name="book-open" className="w-6 h-6 stroke-[1.5]" />
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="badge badge-success">
              <Icon name="check-circle" className="w-3 h-3" /> Book Issued
            </span>
            <span className="text-[12px] text-[var(--ink-500)] font-mono">
              Due {dueDateStr}
            </span>
          </div>

          <h4 className="text-[15px] font-semibold text-[var(--ink-900)] truncate">
            {book?.title || 'Book Issued'}
          </h4>

          <div className="flex items-center gap-2 mt-1.5 text-xs text-[var(--ink-500)]">
            <span className="flex items-center gap-1 text-[var(--ink-500)]">
              <Icon name="user" className="w-3.5 h-3.5 text-[var(--ink-500)]" />
              <strong className="text-[var(--ink-900)] font-medium">
                {member?.name || 'Member'}
              </strong>
            </span>
            {member?.memberId && (
              <span className="text-[12px] px-1.5 py-0.5 rounded-[var(--radius-sm)] [box-shadow:var(--neo-flat)] text-[var(--ink-500)] font-mono">
                {member.memberId}
              </span>
            )}
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={() => toast.dismiss(t.id)}
          aria-label="Dismiss notification"
          className="p-1 rounded-[var(--radius-sm)] text-[var(--ink-500)] hover:text-[var(--ink-900)] hover:[box-shadow:var(--neo-flat)] transition-colors"
        >
          <Icon name="close" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/**
 * 2. FineAddedToast: amount in red + book title + balance status
 */
export const FineAddedToast: React.FC<FineAddedToastProps> = ({
  t,
  amount,
  bookTitle,
  reason,
  newBalance,
}) => {
  return (
    <div
      className={`neo-card max-w-md w-full rounded-[var(--radius-lg)] [box-shadow:var(--shadow-md)] p-4 transition-all duration-300 pointer-events-auto ${t.visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-2 scale-95'
        }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Red icon container */}
        <div className="flex-shrink-0 w-11 h-11 rounded-[var(--radius-md)] bg-[var(--rose-100)] flex items-center justify-center text-[var(--rose-500)] [box-shadow:var(--neo-inset-sm)]">
          <Icon name="alert" className="w-6 h-6" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="badge badge-danger">
              Fine Incurred
            </span>
            {reason && (
              <span className="text-[12px] text-[var(--ink-500)] truncate">
                {reason}
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-[19px] font-bold font-mono text-[var(--rose-500)] tracking-tight">
              +PKR {Number(amount).toLocaleString()}
            </span>
            {newBalance !== undefined && (
              <span className="text-xs text-[var(--ink-500)] font-mono">
                (Total: PKR {Number(newBalance).toLocaleString()})
              </span>
            )}
          </div>

          {bookTitle && (
            <p className="text-xs text-[var(--ink-500)] truncate mt-1">
              For: <span className="text-[var(--ink-900)] font-medium">&quot;{bookTitle}&quot;</span>
            </p>
          )}

          <div className="mt-2.5">
            <Link
              href="/dashboard/fines"
              onClick={() => toast.dismiss(t.id)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--rose-500)] hover:underline transition-colors"
            >
              <span>View fine breakdown</span>
              <Icon name="arrow-right" className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={() => toast.dismiss(t.id)}
          aria-label="Dismiss fine alert"
          className="p-1 rounded-[var(--radius-sm)] text-[var(--ink-500)] hover:text-[var(--ink-900)] hover:[box-shadow:var(--neo-flat)] transition-colors"
        >
          <Icon name="close" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/**
 * 3. ReservationReadyToast: book + pickup deadline + action link + dismissible X
 */
export const ReservationReadyToast: React.FC<ReservationReadyToastProps> = ({
  t,
  bookTitle,
  expiresAt,
  coverImage,
  reservationId,
}) => {
  const expiryFormatted = expiresAt
    ? new Date(expiresAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
    : 'in 48 hours';

  return (
    <div
      className={`neo-card max-w-md w-full rounded-[var(--radius-lg)] [box-shadow:var(--shadow-md)] p-4 transition-all duration-300 pointer-events-auto ${t.visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-2 scale-95'
        }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Cover / Icon */}
        <div className="relative flex-shrink-0 w-12 h-16 rounded-[var(--radius-sm)] overflow-hidden bg-[var(--amber-100)] flex items-center justify-center [box-shadow:var(--neo-inset-sm)]">
          {coverImage ? (
            <Image
              src={coverImage}
              alt={bookTitle}
              width={48}
              height={64}
              className="w-full h-full object-cover"
              unoptimized
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-1 text-[var(--amber-600)]">
              <Icon name="sparkle" className="w-6 h-6 stroke-[1.5]" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="badge badge-warning">
              <Icon name="sparkle" className="w-3 h-3 text-[var(--amber-600)]" /> Ready for Pickup!
            </span>
          </div>

          <h4 className="text-[15px] font-bold text-[var(--ink-900)] truncate">
            {bookTitle}
          </h4>

          <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[var(--amber-600)] font-mono">
            <Icon name="clock" className="w-3.5 h-3.5 text-[var(--amber-600)]" />
            <span>Holds until {expiryFormatted}</span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Link
              href="/dashboard/reservations"
              onClick={() => toast.dismiss(t.id)}
              className="btn btn-primary"
            >
              <span>Pickup Now</span>
              <Icon name="arrow-right" className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={() => toast.dismiss(t.id)}
          aria-label="Dismiss reservation alert"
          className="p-1 rounded-[var(--radius-sm)] text-[var(--ink-500)] hover:text-[var(--ink-900)] hover:[box-shadow:var(--neo-flat)] transition-colors"
        >
          <Icon name="close" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/* ─── Imperative Toast Triggers ─── */

export const showBookIssuedToast = (
  transaction: BookIssuedToastProps['transaction'],
  duration = 4000
) => {
  return toast.custom(
    (t) => <BookIssuedToast t={t} transaction={transaction} />,
    { duration, id: `issued-${transaction._id || Date.now()}` }
  );
};

export const showFineAddedToast = (
  props: Omit<FineAddedToastProps, 't'>,
  duration = 5000
) => {
  return toast.custom(
    (t) => <FineAddedToast t={t} {...props} />,
    { duration, id: `fine-${Date.now()}` }
  );
};

export const showReservationReadyToast = (
  props: Omit<ReservationReadyToastProps, 't'>,
  duration = 8000
) => {
  return toast.custom(
    (t) => <ReservationReadyToast t={t} {...props} />,
    { duration, id: `res-ready-${props.reservationId || Date.now()}` }
  );
};

/* ─── ToastProvider Component ─── */

export function ToastProvider({ children }: { children?: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            /* Soft-UI chrome, never dark glass — the frosted treatment is
               reserved for elements overlaid on book covers. Separation comes
               from the shadow pair on the one surface tone. */
            background: 'var(--neo-bg)',
            color: 'var(--ink-900)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--neo-raised)',
            fontSize: '13px',
            fontWeight: 500,
            padding: '12px 16px',
          },
          success: {
            iconTheme: {
              primary: 'var(--forest-500)',
              secondary: 'var(--paper-0)',
            },
          },
          error: {
            iconTheme: {
              primary: 'var(--rose-500)',
              secondary: 'var(--paper-0)',
            },
          },
        }}
      />
    </>
  );
}

export {
  ApiErrorAlert,
  SuccessAlert,
  showApiErrorToast,
  showSuccessToast,
} from '@/components/ui/AlertNotification';

export default ToastProvider;

