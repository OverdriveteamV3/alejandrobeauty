import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { MobileBottomNav } from "@/components/navigation/mobile-bottom-nav";
import "./globals.css";
import { demoBusiness } from "@/config/business";
import { SiteHeader } from "@/components/navigation/site-header";
import { SiteFooter } from "@/components/navigation/site-footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { themeCssVariables } from "@/config/theme";
import { getLocale } from "@/i18n/server";
import { localizeBusiness } from "@/i18n/localize-business";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { SkipToContent } from "@/components/i18n/skip-to-content";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: { default: demoBusiness.seo.title, template: `%s | ${demoBusiness.name}` },
  description: demoBusiness.seo.description,
  openGraph: {
    title: demoBusiness.seo.title,
    description: demoBusiness.seo.description,
    images: [demoBusiness.seo.ogImage!],
  },
  robots: { index: demoBusiness.seo.index, follow: demoBusiness.seo.index },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const business = localizeBusiness(demoBusiness, locale);

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      style={themeCssVariables(demoBusiness.colors)}
      className={`${inter.variable} ${cormorant.variable} antialiased`}
    >
      <body className="min-h-dvh">
        <LocaleProvider initialLocale={locale}>
          <div className="flex min-h-dvh flex-col">
            <SkipToContent />
            <SiteHeader business={business} />
            <main id="main-content" className="flex-1 pb-24 lg:pb-0">
              {children}
            </main>
            <SiteFooter business={business} />
          </div>
          <MobileBottomNav business={business} />
          <CartDrawer />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BeautySalon",
                name: business.name,
                description: business.description,
                telephone: business.contact.phone,
                email: business.contact.email || undefined,
                address: business.contact.address,
                url: process.env.NEXT_PUBLIC_APP_URL,
              }),
            }}
          />
        </LocaleProvider>
      </body>
    </html>
  );
}