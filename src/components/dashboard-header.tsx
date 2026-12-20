import Link from "next/link";
import { LogoutLink } from "@kinde-oss/kinde-auth-nextjs/components";
import { Trophy } from "lucide-react";
import { DashboardNav, type DashboardNavKey } from "@/components/dashboard-nav";

export function DashboardHeader({ active }: { active: DashboardNavKey }) {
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
      <DashboardNav active={active} />
      <LogoutLink className="dashboard-logout">Log Out</LogoutLink>
    </header>
  );
}
