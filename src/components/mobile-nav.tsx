"use client";
import Link from "next/link";
import { Menu } from "lucide-react";
import { useRef } from "react";

export function MobileNav({ links }: { links: string[][] }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const close = () => disclosure.current?.removeAttribute("open");
  return (
    <details
      className="mobile-menu"
      ref={disclosure}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          close();
          disclosure.current?.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label="Open navigation">
        <Menu />
      </summary>
      <nav aria-label="Mobile navigation">
        {links.map(([label, href]) => (
          <Link key={href} href={href} onClick={close}>
            {label}
          </Link>
        ))}
        <Link href="/properties" onClick={close}>
          Book now
        </Link>
      </nav>
    </details>
  );
}
