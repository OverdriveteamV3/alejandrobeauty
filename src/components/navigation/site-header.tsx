"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandWordmark } from "@/components/storefront/brand-wordmark";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useI18n } from "@/components/i18n/locale-provider";
import { useCart } from "@/stores/cart-store";
import type { BusinessConfig } from "@/types/business";
import { cn } from "@/lib/utils";

export function SiteHeader({ business }: { business: BusinessConfig }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const lines = useCart((state) => state.lines);
  const setCartOpen = useCart((state) => state.setOpen);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/about", label: t("nav.about") },
    { href: "/menu", label: t("nav.services"), enabled: business.features.menuEnabled },
    { href: "/gallery", label: t("nav.lookbook"), enabled: business.features.galleryEnabled },
    { href: "/about", label: t("nav.news") },
    { href: "/contact", label: t("nav.contact") },
  ].filter((link) => link.enabled !== false);

  const isAdmin = pathname.startsWith("/admin");
  const onHome = pathname === "/" && !isAdmin;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!onHome) {
      setScrolled(false);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [onHome]);

  if (isAdmin) return null;

  const solid = !onHome || scrolled || menuOpen;

  return (
    <>
      {business.announcement.enabled && (
        <div className="bg-[var(--primary)] px-5 py-2 text-center text-[10px] font-semibold tracking-widest text-white uppercase">
          {business.announcement.text}
        </div>
      )}
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-colors duration-300",
          solid ? "border-white/10 bg-[#050505]" : "border-transparent bg-[#050505]",
        )}
      >
        <div className="container-site flex h-[76px] items-center gap-4">
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center text-white lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={t("nav.toggleNav")}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <BrandWordmark className="shrink-0" />

          <nav className="mx-auto hidden items-center gap-7 lg:flex" aria-label={t("nav.mainNav")}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative py-2 text-[11px] font-semibold tracking-[0.14em] text-white/70 uppercase transition hover:text-white",
                  pathname === link.href && "text-white",
                )}
              >
                {link.label}
                {pathname === link.href && (
                  <span className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-[var(--primary)]" />
                )}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <LanguageToggle className="mr-1 hidden text-white sm:inline-flex" />
            <Link
              href="/menu"
              aria-label={t("nav.searchMenu")}
              className="hidden h-11 w-10 items-center justify-center text-white/75 hover:text-white sm:flex"
            >
              <Search size={19} strokeWidth={1.75} />
            </Link>
            {business.features.cartEnabled && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="relative flex h-11 w-10 items-center justify-center text-white/75 hover:text-white"
                aria-label={t("nav.openBag", { count })}
              >
                <ShoppingBag size={20} strokeWidth={1.75} />
                <span className="absolute right-0 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              </button>
            )}
            {business.features.bookingEnabled && (
              <Link
                href="/booking"
                className="btn-brand-gradient ml-2 hidden min-h-10 items-center gap-2 rounded-[var(--radius)] px-4 text-[11px] font-bold tracking-wide uppercase sm:inline-flex"
              >
                <CalendarDays size={16} />
                {t("nav.bookOnline")}
              </Link>
            )}
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-white/10 px-5 pb-6 pt-3 lg:hidden" aria-label={t("nav.mobileNav")}>
            <div className="mb-3 flex justify-end sm:hidden">
              <LanguageToggle />
            </div>
            {links.map((link) => (
              <Link
                onClick={() => setMenuOpen(false)}
                key={link.href}
                href={link.href}
                className="block border-b border-white/10 py-4 text-sm font-semibold tracking-widest text-white uppercase"
              >
                {link.label}
              </Link>
            ))}
            {business.features.bookingEnabled && (
              <Link
                onClick={() => setMenuOpen(false)}
                href="/booking"
                className="btn-brand-gradient mt-4 flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius)] text-[11px] font-bold tracking-wide uppercase"
              >
                <CalendarDays size={16} />
                {t("nav.bookOnline")}
              </Link>
            )}
          </nav>
        )}
      </header>
    </>
  );
}