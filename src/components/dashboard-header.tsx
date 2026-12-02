import Link from "next/link";
import { LogoutLink } from "@kinde-oss/kinde-auth-nextjs/components";
import { Trophy } from "lucide-react";

const links = [
  { label: "Dashboard", href: "/dashboard", key: "dashboard" },
  { label: "Practice", href: "/dashboard/practice", key: "practice" },
  { label: "Learning & tests", href: "/dashboard/learning", key: "learning" },
  { label: "Settings", href: "/settings", key: "settings" },
] as const;

export function DashboardHeader({
  active,
}: {
  active: (typeof links)[number]["key"];
}) {
  return (
    <header className="dashboard-header">
      <Link
        href="/dashboard"
        className="dashboard-brand"
        aria-label="Olympiad Champs dashboard"
      >
        <Trophy aria-hidden="true" />
        <span>
          Olympiad
          <br />
          Champs
        </span>
      </Link>
      <nav aria-label="Dashboard navigation">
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
      <LogoutLink className="dashboard-logout">Log Out</LogoutLink>
    </header>
  );
}
