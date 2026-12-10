import { redirect } from "next/navigation";
import { subject } from "@/server/auth/subject";
import { getClass } from "@/server/learning/profile";
import { DashboardHeader } from "@/components/dashboard-header";
import { PracticeOverview } from "@/components/practice-overview";
import "../dashboard.css";

export const dynamic = "force-dynamic";

export default async function PracticeOverviewPage() {
  let owner: string;

  try {
    owner = await subject();
  } catch {
    redirect("/api/auth/login");
  }

  let selectedClass: number | null = null;
  let unavailable = false;

  try {
    selectedClass = await getClass(owner);
  } catch {
    unavailable = true;
  }

  return (
    <div className="dashboard-shell">
      <DashboardHeader active="practice" />
      <main className="dashboard-main">
        <PracticeOverview
          standalone
          selectedClass={selectedClass}
          databaseUnavailable={unavailable}
        />
      </main>
    </div>
  );
}
