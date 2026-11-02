'use client';

import React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopNav } from '@/components/layout/TopNav';
import { VerificationBanner } from '@/components/layout/VerificationBanner';
import { useSocketEvents } from '@/hooks/useSocketEvents';

function DashboardSocketListener() {
  useSocketEvents();
  return null;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--neo-bg)] text-[var(--neo-text)] flex flex-col md:flex-row transition-colors">
      <DashboardSocketListener />
      {/* Sidebar: Desktop vertical sticky rail + Mobile bottom fixed nav */}
      <Sidebar />

      {/* Main Circulation Console Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:ml-64 md:pb-4">
        <TopNav />
        <VerificationBanner />
        <main className="flex-1 px-3 py-4 sm:px-5 sm:py-6 md:px-7 md:py-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
