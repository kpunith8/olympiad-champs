import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { DashboardHeader } from "@/components/dashboard-header";
import { learningIdentity } from "@/server/learning/viewer";
import "../dashboard/dashboard.css";
import "./learning.css";

async function LearnHeader() {
  const identity = await learningIdentity();

  return identity.signedIn ? (
    <DashboardHeader active="learning" />
  ) : (
    <header className="learn-guest-header">
      <Link href="/">← Olympiad Champs</Link>
      <Link href="/api/auth/login">Sign in</Link>
    </header>
  );
}

export default function LearnLayout({ children }: { children: ReactNode }) {
  return (
    <div className="dashboard-shell">
      <Suspense
        fallback={
          <header className="learn-guest-header" aria-busy="true">
            <span>Olympiad Champs</span>
          </header>
        }
      >
        <LearnHeader />
      </Suspense>
      {children}
    </div>
  );
}
