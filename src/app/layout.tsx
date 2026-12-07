import type { Metadata } from "next";
import "./globals.css";
import { Header, Footer } from "@/components/layout";
import { siteUrl } from "@/lib/seo";
export const metadata: Metadata = {
  metadataBase: siteUrl,
  robots: { index: false, follow: false },
  title: {
    default: "Cabinly · The art of getting away",
    template: "%s | Cabinly",
  },
  description:
    "Extraordinary stays. Unforgettable experiences. Meet Bumbly, Cabinly’s vacation rental in Accident, Maryland.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
