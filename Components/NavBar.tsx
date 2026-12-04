"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getPantryFromStorage, PANTRY_UPDATED_EVENT } from "@/app/lib/pantry-storage";

const navLinks = [
  { href: "/can-cook", label: "Can Cook" },
  { href: "/boards", label: "Saved Boards" },
  { href: "/pantry", label: "My Pantry" },
];

export default function Navbar({
  pantryCount,
}: {
  pantryCount?: number;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [liveStockCount, setLiveStockCount] = useState<number>(0);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isAuthPage = pathname === "/login" || pathname === "/register";

  function refreshStockCount() {
    const items = getPantryFromStorage();
    setLiveStockCount(items.filter((item) => item.inStock).length);
  }

  useEffect(() => {
    refreshStockCount();
    window.addEventListener(PANTRY_UPDATED_EVENT, refreshStockCount);
    window.addEventListener("storage", refreshStockCount);
    return () => {
      window.removeEventListener(PANTRY_UPDATED_EVENT, refreshStockCount);
      window.removeEventListener("storage", refreshStockCount);
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Check who is logged in; runs again on every page change
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setUserEmail(data.user?.email ?? null);
      })
      .catch(() => {
        if (!cancelled) setUserEmail(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUserEmail(null);
      setLoggingOut(false);
      setMobileMenuOpen(false);
      router.push("/login");
      router.refresh();
    }
  }

  const displayedCount =
    typeof pantryCount === "number" ? pantryCount : liveStockCount;

  // On login/register, show only the logo
  if (isAuthPage) {
    return (
      <header className="sticky top-0 z-50 w-full border-b border-border bg-cream/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tomato font-bold text-white shadow-xs">
              PP
            </span>
            <div className="flex flex-col">
              <span className="text-lg font-bold leading-none tracking-tight text-espresso">
                Pantry Pins
              </span>
              <span className="text-[11px] font-medium text-cocoa">
                Recipe Board
              </span>
            </div>
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-cream/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-tomato font-bold text-white shadow-xs">
            PP
          </span>
          <div className="flex flex-col">
            <span className="text-lg font-bold leading-none tracking-tight text-espresso">
              Pantry Pins
            </span>
            <span className="text-[11px] font-medium text-cocoa">
              Recipe Board
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive
                    ? "bg-tomato text-white"
                    : "text-cocoa hover:bg-oat hover:text-espresso"
                  }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Pantry Status Pill + Add Recipe + Logout + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            href="/pantry"
            className="hidden items-center gap-2 rounded-full border border-basil/20 bg-success-bg px-3.5 py-1.5 text-xs font-semibold text-basil transition-opacity hover:opacity-90 sm:flex"
          >
            <span className="h-2 w-2 rounded-full bg-basil" />
            {displayedCount} in stock
          </Link>

          <Link
            href="/add-recipe"
            className="hidden rounded-full bg-tomato px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-tomato-dark sm:inline-flex"
          >
            + Add Recipe
          </Link>

          {userEmail && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title={userEmail}
              className="hidden rounded-full border border-border bg-oat px-4 py-2 text-sm font-semibold text-espresso transition-colors hover:border-tomato hover:text-tomato disabled:opacity-60 sm:inline-flex"
            >
              {loggingOut ? "Logging out..." : "Log out"}
            </button>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center rounded-lg border border-border bg-oat p-2 text-espresso transition-colors hover:bg-border/50 md:hidden"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-oat px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${isActive
                      ? "bg-tomato text-white"
                      : "text-espresso hover:bg-cream"
                    }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
            <span className="rounded-full bg-success-bg px-3 py-1 text-xs font-semibold text-basil">
              {displayedCount} in stock
            </span>
            <Link
              href="/add-recipe"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-full bg-tomato px-4 py-1.5 text-xs font-semibold text-white hover:bg-tomato-dark"
            >
              + Add Recipe
            </Link>
          </div>

          {userEmail && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-3 w-full rounded-xl border border-border bg-cream px-4 py-2.5 text-sm font-semibold text-espresso hover:text-tomato disabled:opacity-60"
            >
              {loggingOut ? "Logging out..." : `Log out (${userEmail})`}
            </button>
          )}
        </div>
      )}
    </header>
  );
}