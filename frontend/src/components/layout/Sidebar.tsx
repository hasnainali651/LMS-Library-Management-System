"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useAuthStore } from "@/store/authStore";
import { ROLE_LABELS, UserRole } from "@/lib/tokens";
import { cn } from "@/lib/utils";

export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
}

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const role: UserRole = (user?.role as UserRole) || "student";

  // Role-based Navigation Links
  const studentNav: NavItem[] = [
    { label: "Home", href: "/dashboard", icon: "home" },
    { label: "Books", href: "/dashboard/books", icon: "search" },
    { label: "My Books", href: "/dashboard/my-books", icon: "book-open" },
    { label: "Reservations", href: "/dashboard/reservations", icon: "bookmark" },
    { label: "Fines", href: "/dashboard/fines", icon: "receipt" },
    { label: "Loan History", href: "/dashboard/history", icon: "book-marked" },
    { label: "Profile", href: "/dashboard/profile", icon: "user" },
  ];

  const librarianNav: NavItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: "grid" },
    {
      label: "Circulation",
      href: "/dashboard/circulation",
      icon: "arrows-swap",
    },
    { label: "Books", href: "/dashboard/books", icon: "library" },
    { label: "Members", href: "/dashboard/members", icon: "users" },
    { label: "Reservations", href: "/dashboard/reservations", icon: "bookmark" },
    { label: "Shelf Audit", href: "/dashboard/shelf-audit", icon: "camera" },
    { label: "Overdue", href: "/dashboard/overdue", icon: "warning" },
  ];

  const adminNav: NavItem[] = [
    ...librarianNav,
    { label: "Fines", href: "/dashboard/fines", icon: "receipt" },
    { label: "Analytics", href: "/dashboard/analytics", icon: "chart" },
    { label: "Staff", href: "/dashboard/users", icon: "user-cog" },
    { label: "Settings", href: "/dashboard/settings", icon: "settings" },
    { label: "Audit Log", href: "/dashboard/audit-log", icon: "shield-check" },
  ];

  const navItems =
    role === "admin"
      ? adminNav
      : role === "librarian"
        ? librarianNav
        : studentNav;

  const isLinkActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <>
      {/* Desktop Sidebar Rail */}
      <aside className="hidden md:flex flex-col fixed inset-y-0 left-0 w-64 bg-[var(--neo-card)] [box-shadow:var(--neo-raised-sm)] h-screen select-none z-20 transition-colors">
        {/* Brand Header */}
        <div className="p-6 border-b border-[var(--neo-shadow-dark)]/15 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 overflow-hidden shrink-0">
              <Image
                src="/nextgen_lms.png"
                alt="NextGen LMS"
                width={40}
                height={40}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-serif font-bold text-base text-[var(--neo-text)] tracking-tight block">
                NextGen LMS
              </span>
              <span className="text-[10px] font-bold text-[var(--neo-text-3)] block">
                {ROLE_LABELS[role] || "Library Portal"}
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1.5">
          <div className="px-3 pb-2 text-[10px] font-bold text-[var(--neo-text-3)]">
            Circulation Menu
          </div>

          {navItems.map((item) => {
            const active = isLinkActive(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--neo-r-sm)] text-xs font-semibold transition-all duration-150",
                  active
                    ? "bg-[var(--neo-inset-bg)] text-[var(--neo-accent)] [box-shadow:var(--neo-inset-sm)]"
                    : "text-[var(--neo-text-2)] hover:text-[var(--neo-text)] hover:bg-[var(--neo-surface)]/70",
                )}
              >
                <Icon
                  name={item.icon}
                  className={cn(
                    "w-4 h-4 shrink-0 transition-colors",
                    active
                      ? "text-[var(--neo-accent)]"
                      : "text-[var(--neo-text-3)]",
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--neo-card)]/95 backdrop-blur-lg border-t border-[var(--neo-border-light)] [box-shadow:var(--neo-raised-lg)] px-1.5 pt-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-stretch justify-around">
        {navItems.slice(0, 5).map((item) => {
          const active = isLinkActive(item.href);

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "min-w-0 flex-1 min-h-12 flex flex-col items-center justify-center gap-1 px-1 py-1.5 rounded-[var(--neo-r-sm)] text-[10px] font-semibold transition-all",
                active
                  ? "text-[var(--neo-accent)] bg-[var(--neo-inset-bg)] [box-shadow:var(--neo-inset-sm)]"
                  : "text-[var(--neo-text-3)] hover:text-[var(--neo-text)]",
              )}
            >
              <Icon name={item.icon} className="w-4 h-4" />
              <span className="truncate max-w-[50px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};
