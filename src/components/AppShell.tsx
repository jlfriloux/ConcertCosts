"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Music,
  PlusCircle,
  X,
} from "lucide-react";
import { useState } from "react";
import { ThemeSelector } from "@/components/ThemeSelector";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/add-concert", label: "Add Concert", icon: PlusCircle },
  { href: "/my-concerts", label: "My Concerts", icon: Music },
];

type AppShellProps = {
  email: string;
  children: ReactNode;
};

export function AppShell({ email, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="page-shell pb-24 md:pb-0">
      <div className="page-bg" aria-hidden />

      <header className="sticky top-0 z-30 border-b border-base-300/70 bg-base-100/85 backdrop-blur-md">
        <div className="page-container flex flex-col gap-3 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="shrink-0 rounded-xl bg-primary/15 p-2 text-primary">
                <Music className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-tight sm:text-2xl">
                  Concert Cost Tracker
                </h1>
                <p className="helper-text hidden max-w-xl md:block">
                  Log every show, track what you spent, and see which concerts gave you the best
                  fun for your money.
                </p>
              </div>
            </div>

            <div className="hidden items-center gap-2 lg:flex">
              <div
                className="max-w-[14rem] truncate rounded-box bg-base-200 px-3 py-2 text-sm"
                title={email}
              >
                <span className="opacity-60">Signed in </span>
                <span className="font-medium">{email}</span>
              </div>
              <ThemeSelector />
              <button
                type="button"
                className="btn btn-outline btn-sm gap-2 tap-target"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" aria-hidden />
                Log out
              </button>
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-square tap-target lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <nav className="hidden md:flex flex-wrap gap-2" aria-label="Main">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`btn btn-sm gap-2 tap-target px-4 transition-all ${
                    active ? "btn-primary scale-[1.02] shadow-md" : "btn-ghost"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>

          {menuOpen && (
            <div className="flex flex-col gap-3 rounded-box border border-base-300/60 bg-base-100 p-3 lg:hidden">
              <div className="truncate text-sm" title={email}>
                <span className="opacity-60">Signed in as </span>
                <span className="font-medium">{email}</span>
              </div>
              <ThemeSelector />
              <button
                type="button"
                className="btn btn-outline btn-sm gap-2 justify-start tap-target"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" aria-hidden />
                Log out
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="page-container section-stack py-6 sm:py-8">{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-base-300/70 bg-base-100/95 backdrop-blur-md md:hidden"
        aria-label="Mobile"
      >
        <div className="grid grid-cols-3 gap-1 px-2 py-2">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-box text-xs transition ${
                  active ? "bg-primary text-primary-content" : "text-base-content/70"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden />
                <span className="font-medium">{label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
