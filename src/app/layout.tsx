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
    "Extraordinary stays. Unforgettable experiences. Discover Cabinly’s perspective on design-led retreats, beginning with property previews in Deep Creek Lake.",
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
