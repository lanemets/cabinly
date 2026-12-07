import { contactEmail } from "@/data/content";
import { MobileNav } from "@/components/mobile-nav";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Cabinly home">
      <span>cabinly</span>
    </Link>
  );
}
const links = [
  ["Properties", "/properties"],
  ["Experiences", "/experiences"],
  ["Destinations", "/destinations"],
  ["About", "/about"],
  ["Contact", "/contact"],
];
export function Header() {
  return (
    <header className="header">
      <div className="shell nav">
        <Logo />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <Link className="button nav-book" href="/properties">
          Find your stay <ArrowUpRight size={16} />
        </Link>
        <MobileNav links={links} />
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="shell footer-top">
        <div>
          <Logo />
          <p>Extraordinary stays. Unforgettable experiences.</p>
          <p className="muted">The art of getting away.</p>
        </div>
        <div>
          <strong>Explore</strong>
          {links.map(([l, h]) => (
            <Link key={h} href={h}>
              {l}
            </Link>
          ))}
        </div>
        <div>
          <strong>Good to know</strong>
          <Link href="/faq">Frequently asked questions</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
        <div>
          <strong>Keep in touch</strong>
          <Link href="/contact">
            Contact Cabinly <ArrowUpRight size={14} />
          </Link>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} Cabinly</span>
        <span>A considered way to stay.</span>
      </div>
    </footer>
  );
}
export function Breadcrumbs({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <Link href="/">Home</Link>
      {items.map((i) => (
        <span key={i.label}>
          {" "}
          /{" "}
          {i.href ? (
            <Link href={i.href}>{i.label}</Link>
          ) : (
            <span aria-current="page">{i.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
