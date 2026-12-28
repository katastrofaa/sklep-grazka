import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart";
import { CatalogProvider } from "@/components/catalog";
import { getProducts } from "@/lib/catalog";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { AccountBadge, AccountLink } from "@/components/account-badge";
import { site } from "@/lib/site";

const body = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-body-src", display: "swap" });
const heading = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], variable: "--font-heading-src", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Sklep Grażka Wrocław – porcelana, pościele, AGD i chemia online", template: "%s | Sklep Grażka Wrocław" },
  description:
    "Sklep wielobranżowy Grażka we Wrocławiu i online: porcelana, pościele, obrusy, AGD, chemia z Niemiec i Włoch, artykuły do domu i ogrodu. Dostawa InPost i kurierem albo odbiór w sklepie.",
  openGraph: { type: "website", locale: "pl_PL", siteName: site.fullName },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#252959" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: site.fullName,
  url: site.url,
  telephone: site.phones[0],
  email: site.email,
  foundingDate: String(site.founded),
  address: { "@type": "PostalAddress", streetAddress: site.address.street.replace("ul. ", ""), postalCode: site.address.postal, addressLocality: site.address.city, addressRegion: "dolnośląskie", addressCountry: "PL" },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "10:00", closes: "18:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "14:00" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const products = await getProducts();
  return (
    <html lang="pl" className={`${body.variable} ${heading.variable}`}>
      <body className="grain min-h-dvh">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#tresc" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-cream">
          Przejdź do treści
        </a>
        <CatalogProvider products={products}>
        <CartProvider>
          <Header
            account={
              <Suspense fallback={<AccountLink user={null} />}>
                <AccountBadge />
              </Suspense>
            }
          />
          <main id="tresc">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
