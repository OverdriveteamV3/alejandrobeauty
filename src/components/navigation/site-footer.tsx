"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { BrandWordmark } from "@/components/storefront/brand-wordmark";
import { useI18n } from "@/components/i18n/locale-provider";
import type { BusinessConfig } from "@/types/business";

export function SiteFooter({ business }: { business: BusinessConfig }) {
  const { t } = useI18n();

  return (
    <footer className="bg-[#050505] text-white">
      <div className="container-site grid gap-10 py-12 lg:grid-cols-[1.2fr_0.8fr_1fr] lg:gap-12">
        <div>
          <BrandWordmark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">{business.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {business.social.instagram && (
              <FooterSocialLink href={business.social.instagram} label={t("footer.instagram")}>
                <InstagramIcon />
              </FooterSocialLink>
            )}
          </div>
        </div>

        <div>
          <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase">{t("footer.explore")}</p>
          <nav className="flex flex-col gap-2 text-sm text-white/80">
            <Link href="/menu" className="hover:text-[var(--primary)]">{t("nav.services")}</Link>
            <Link href="/about" className="hover:text-[var(--primary)]">{t("footer.ourStory")}</Link>
            <Link href="/gallery" className="hover:text-[var(--primary)]">{t("nav.lookbook")}</Link>
            <Link href="/booking" className="hover:text-[var(--primary)]">{t("nav.bookOnline")}</Link>
            <Link href="/contact" className="hover:text-[var(--primary)]">{t("nav.contact")}</Link>
            <Link href="/login/admin" className="hover:text-[var(--primary)]">
              {t("nav.admin")}
            </Link>
          </nav>
        </div>

        <div>
          <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase">{t("footer.visit")}</p>
          <p className="text-sm text-white/80">
            <a href={business.contact.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex gap-1 hover:text-[var(--primary)]">
              {business.contact.address}
              <ArrowUpRight size={14} className="mt-0.5 shrink-0" aria-hidden />
            </a>
          </p>
          <p className="mt-2 text-sm text-white/70">
            <a href={`tel:${business.contact.phone.replace(/\D/g, "")}`} className="hover:text-[var(--primary)]">
              {business.contact.phone}
            </a>
          </p>
          <FooterHours hours={business.hours} title={t("footer.hours")} />
          <Link
            href="/booking"
            className="btn-brand-gradient mt-6 inline-flex min-h-10 items-center justify-center rounded-[var(--radius)] px-6 text-[11px] font-bold tracking-widest uppercase"
          >
            {t("nav.bookOnline")}
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-3 py-4 text-[11px] text-white/45 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {business.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-white">{t("footer.privacy")}</Link>
            <Link href="/terms" className="hover:text-white">{t("footer.terms")}</Link>
            <Link href="/refund-policy" className="hover:text-white">{t("footer.refunds")}</Link>
            <Link href="/accessibility" className="hover:text-white">{t("footer.accessibility")}</Link>
            {business.footer.showOverdrive && (
              <a href="https://overdriveio.com" className="inline-flex items-center gap-1 hover:text-white">
                overdriveio.com <ArrowUpRight size={11} />
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterSocialLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/85 transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
    >
      {children}
    </a>
  );
}

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function FooterHours({ hours, title }: { hours: BusinessConfig["hours"]; title: string }) {
  return (
    <HoursBlock hours={hours} title={title} />
  );
}

function HoursBlock({ hours, title }: { hours: BusinessConfig["hours"]; title: string }) {
  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      <p className="text-[11px] font-semibold tracking-[0.12em] text-white/45 uppercase">{title}</p>
      <dl className="mt-2 space-y-2 text-sm">
        {hours.map((row) => (
          <div key={row.day} className="flex justify-between gap-4">
            <dt className="text-white/70">{row.day}</dt>
            <dd className="text-right text-white/90">
              {row.closed ? "Closed" : `${row.opens} – ${row.closes}`}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}