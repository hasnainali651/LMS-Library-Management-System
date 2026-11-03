'use client';

import Link from 'next/link';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { reset: resetQueries } = useQueryErrorResetBoundary();

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[var(--neo-bg)] px-4 py-16">
      <section aria-labelledby="error-title" className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--gold-100)] text-[var(--gold-600)]">
          <Icon name="warning" className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 id="error-title" className="text-[28px] font-bold tracking-tight text-[var(--ink-900)]">
          Something went wrong
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-500)]">
          We couldn’t load this page. Try again, or head home to keep exploring the library.
        </p>
        {process.env.NODE_ENV === 'development' && (
          <pre className="neo-inset-well mt-6 max-h-48 overflow-auto whitespace-pre-wrap break-words p-4 text-left text-[13px] text-[var(--ink-700)]">
            {error.message}
          </pre>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={() => { resetQueries(); reset(); }} leftIcon={<Icon name="refresh" className="h-4 w-4" aria-hidden="true" />}>
            Try again
          </Button>
          <Link href="/" className="btn btn-secondary">
            <Icon name="home" className="h-4 w-4" aria-hidden="true" />
            Go home
          </Link>
        </div>
      </section>
    </main>
  );
}
