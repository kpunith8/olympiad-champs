import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardHeader } from "@/components/dashboard-header";
import { learningIdentity } from "@/server/learning/viewer";
import "../dashboard/dashboard.css";
import "./learning.css";

export default async function LearnLayout({
  children,
}: {
  children: ReactNode;
}) {
  const identity = await learningIdentity();

  return (
    <div className="dashboard-shell">
      {identity.signedIn ? (
        <DashboardHeader active="learning" />
      ) : (
        <header className="learn-guest-header">
          <Link href="/">← Olympiad Champs</Link>
          <Link href="/api/auth/login">Sign in</Link>
        </header>
      )}
      {children}
    </div>
  );
}
