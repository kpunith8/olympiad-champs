import Link from "next/link";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { redirect } from "next/navigation";
import { getActivity, getClass } from "@/server/learning/profile";
import { ActivityChart } from "@/components/activity-chart";
import { ArrowRight, BookOpen } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard-header";
import { PracticeOverview } from "@/components/practice-overview";
import { LearningOverview } from "@/components/learning-overview";
import "./dashboard.css";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (
    !process.env.KINDE_CLIENT_ID ||
    !process.env.KINDE_CLIENT_SECRET ||
    !process.env.KINDE_ISSUER_URL
  )
    redirect("/");
  const auth = getKindeServerSession();

  if (!(await auth.isAuthenticated())) redirect("/api/auth/login");
  const user = await auth.getUser();

  if (!user?.id) redirect("/api/auth/login");
  const name = user.given_name?.trim() || "learner";
  let selectedClass: number | null = null;
  let activity: Awaited<ReturnType<typeof getActivity>> | null = null;
  let databaseUnavailable = false;
  let progressUnavailable = false;

  try {
    selectedClass = await getClass(user.id);
  } catch {
    databaseUnavailable = true;
  }

  if (selectedClass) {
    try {
      activity = await getActivity(user.id, selectedClass);
    } catch {
      progressUnavailable = true;
    }
  }

  return (
    <div className="dashboard-shell">
      <DashboardHeader active="dashboard" />

      <main className="dashboard-main">
        <section
          className="dashboard-welcome"
          aria-labelledby="welcome-heading"
        >
          <div>
            <h1 id="welcome-heading">Hello, {name}!</h1>
            <p>
              Ready to explore something new? Pick a subject and give it a try.
            </p>
            <Link href="/dashboard/practice" className="dashboard-primary">
              Explore practice <ArrowRight size={19} aria-hidden="true" />
            </Link>
          </div>
          <div className="dashboard-welcome-note" aria-hidden="true">
            <BookOpen size={42} />
            <span>
              Small steps.
              <br />
              Big ideas.
            </span>
          </div>
        </section>

        <section
          className="dashboard-progress"
          aria-labelledby="progress-heading"
        >
          <div className="dashboard-section-heading">
            <div>
              <h2 id="progress-heading">Your progress</h2>
              <p>Your learning, all in one place.</p>
            </div>
            <span className="dashboard-status">
              {selectedClass ? `Class ${selectedClass}` : "Class not selected"}
            </span>
          </div>
          <dl className="dashboard-metrics">
            <div>
              <dt>Questions attempted</dt>
              <dd>{activity?.totals.attempted ?? "—"}</dd>
            </div>
            <div>
              <dt>Correct answers</dt>
              <dd>{activity?.totals.correct ?? "—"}</dd>
            </div>
            <div>
              <dt>Practice sessions</dt>
              <dd>{activity?.totals.sessions ?? "—"}</dd>
            </div>
          </dl>
          <p className="dashboard-progress-note">
            {databaseUnavailable || progressUnavailable
              ? "Progress is unavailable right now. Please try again later."
              : !selectedClass
                ? "Choose your class in settings to start tracking progress."
                : "Each question is counted once, even if you try it again. Correct answers include questions you got right on any try. A session counts when at least one answer is saved."}
          </p>
          {activity && <ActivityChart days={activity.days} />}
        </section>

        <PracticeOverview
          selectedClass={selectedClass}
          databaseUnavailable={databaseUnavailable}
        />
        <LearningOverview selectedClass={selectedClass} />
      </main>
    </div>
  );
}
