"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";

const links = [
  { label: "Dashboard", href: "/dashboard", key: "dashboard" },
  { label: "Practice", href: "/dashboard/practice", key: "practice" },
  { label: "Learning & tests", href: "/learn", key: "learning" },
  { label: "Settings", href: "/settings", key: "settings" },
] as const;

export type DashboardNavKey = (typeof links)[number]["key"];

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export function DashboardNav({ active }: { active: DashboardNavKey }) {
  const navRef = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');

    // On narrow screens the tab strip scrolls sideways; keep the current tab visible.
    if (!nav || !current || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft =
      current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
  }, [active]);

  return (
    <nav ref={navRef} aria-label="Dashboard navigation">
      {links.map((link) => (
        <Link
          key={link.key}
          href={link.href}
          aria-current={active === link.key ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
