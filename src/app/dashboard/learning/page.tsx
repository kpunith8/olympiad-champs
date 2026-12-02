import { redirect } from "next/navigation";
import { subject } from "@/server/auth/subject";
import { DashboardHeader } from "@/components/dashboard-header";
import { LearningOverview } from "@/components/learning-overview";
import "../dashboard.css";

export const dynamic = "force-dynamic";
export default async function LearningPage() {
  try {
    await subject();
  } catch {
    redirect("/api/auth/login");
  }
  return (
    <div className="dashboard-shell">
      <DashboardHeader active="learning" />
      <main className="dashboard-main">
        <LearningOverview standalone />
      </main>
    </div>
  );
}
