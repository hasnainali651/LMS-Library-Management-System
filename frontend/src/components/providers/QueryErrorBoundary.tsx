'use client';

import React from 'react';
import axios from 'axios';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';

type ErrorKind = 'network' | 'server' | 'notFound';

function classifyError(error: unknown): ErrorKind {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404) return 'notFound';
    if (!error.response) return 'network';
  }
  return 'server';
}

const errorContent: Record<ErrorKind, { title: string; description: string; icon: IconName }> = {
  network: {
    title: 'Unable to connect',
    description: 'Check your internet connection, then try again. Your library will be here when you’re back online.',
    icon: 'wifi-off',
  },
  server: {
    title: 'Something went wrong',
    description: 'We couldn’t load the library data. Please try again in a moment.',
    icon: 'server-crash',
  },
  notFound: {
    title: 'We couldn’t find that item',
    description: 'It may have been removed or the link may be out of date. Return to your dashboard or explore the library from home.',
    icon: 'book-open',
  },
};

interface BoundaryProps {
  children: React.ReactNode;
  pathname: string | null;
  onReset: () => void;
}

interface BoundaryState {
  hasError: boolean;
  error: unknown;
}

class QueryBoundary extends React.Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: unknown): BoundaryState {
    return { hasError: true, error };
  }

  componentDidUpdate(previousProps: BoundaryProps) {
    if (previousProps.pathname !== this.props.pathname && this.state.hasError) {
      this.reset();
    }
  }

  reset = () => {
    this.props.onReset();
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const kind = classifyError(this.state.error);
    const { title, description, icon } = errorContent[kind];
    const linkClassName = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 py-2 text-[15px] font-medium text-[var(--gold-600)] hover:bg-[var(--gold-100)]';

    return (
      <section aria-labelledby="query-error-title" className="flex min-h-[60vh] items-center justify-center bg-[var(--neo-bg)] px-4 py-12">
        <div className="w-full max-w-lg text-center" role="alert">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--gold-100)] text-[var(--gold-600)]">
            <Icon name={icon} className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 id="query-error-title" className="text-[28px] font-bold tracking-tight text-[var(--ink-900)]">{title}</h1>
          <p className="mt-4 leading-relaxed text-[var(--ink-500)]">{description}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" onClick={this.reset} leftIcon={<Icon name="refresh" className="h-4 w-4" aria-hidden="true" />}>
              Try again
            </Button>
            <Link href="/dashboard" className={linkClassName}>Go to dashboard</Link>
            <Link href="/" className={linkClassName}>
              <Icon name="home" className="h-4 w-4" aria-hidden="true" /> Go home
            </Link>
          </div>
        </div>
      </section>
    );
  }
}

export function QueryErrorBoundary({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <QueryErrorResetBoundary>
      {({ reset }: { reset: () => void }) => (
        <QueryBoundary pathname={pathname} onReset={reset}>
          {children}
        </QueryBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
