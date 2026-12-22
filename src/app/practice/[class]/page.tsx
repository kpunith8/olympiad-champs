import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getClass } from "@/server/learning/profile";
import { topics } from "@/lib/learning-content";
import { PracticeSession } from "@/components/practice-session";
import { AuthActions } from "@/components/auth-actions";
import { DashboardHeader } from "@/components/dashboard-header";
import {
  loadPracticeQuestions,
  practiceClasses,
  isGuestPracticeClass,
  isPracticeClass,
  subjects,
  type Subject,
} from "@/lib/practice-questions";
import "../practice.css";
import "../../dashboard/dashboard.css";

export function generateStaticParams() {
  return practiceClasses.map((grade) => ({ class: grade }));
}

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ class: string }>;
  searchParams: Promise<{ subject?: string }>;
}) {
  const { class: selectedClass } = await params;

  if (!isPracticeClass(selectedClass)) notFound();
  let signedIn = false;
  let learnerId: string | null = null;

  if (
    process.env.KINDE_CLIENT_ID &&
    process.env.KINDE_CLIENT_SECRET &&
    process.env.KINDE_ISSUER_URL
  ) {
    const auth = getKindeServerSession();

    if (await auth.isAuthenticated()) {
      const user = await auth.getUser();

      if (!user?.id) redirect("/api/auth/login");
      signedIn = true;
      learnerId = user.id;
      let learnerClass: number | null;

      try {
        learnerClass = await getClass(user.id);
      } catch {
        redirect("/dashboard");
      }

      if (!learnerClass) redirect("/settings");
      if (String(learnerClass) !== selectedClass) redirect("/dashboard");
    }
  }

  if (!signedIn && !isGuestPracticeClass(selectedClass)) {
    return (
      <main className="practice-page">
        <header className="practice-header">
          <Link href="/" className="practice-home">
            <ArrowLeft size={18} aria-hidden="true" />
            Olympiad Champs
          </Link>
          <span>Practice · Class {selectedClass}</span>
        </header>
        <section
          className="practice-gate"
          aria-labelledby="practice-gate-heading"
        >
          <div className="practice-gate-card">
            <span className="practice-gate-icon" aria-hidden="true">
              <Lock size={24} />
            </span>
            <p className="practice-kicker">Signed-in practice</p>
            <h1 id="practice-gate-heading">
              Class {selectedClass} practice is for signed-in learners
            </h1>
            <p>
              Log in or create an account, then choose Class {selectedClass} in
              settings to start practising.
            </p>
            <div className="practice-gate-actions">
              <AuthActions />
            </div>
            <p className="practice-gate-note">
              Classes 1 and 2 are open to try without an account.
            </p>
          </div>
        </section>
      </main>
    );
  }

  const subject = (await searchParams).subject ?? "maths";

  if (!subjects.includes(subject as Subject)) notFound();
  const selectedSubject = subject as Subject;
  const questions = await loadPracticeQuestions(selectedClass, selectedSubject);
  const sessionTopics = new Set(questions.map((item) => item.topic));

  return (
    <>
      {signedIn && <DashboardHeader active="practice" />}
      <main className="practice-page">
        {!signedIn && (
          <header className="practice-header">
            <Link href="/" className="practice-home">
              <ArrowLeft size={18} aria-hidden="true" />
              Olympiad Champs
            </Link>
            <span>
              {selectedSubject.charAt(0).toUpperCase() +
                selectedSubject.slice(1)}{" "}
              practice · Class {selectedClass}
            </span>
          </header>
        )}
        <PracticeSession
          key={`${selectedClass}-${selectedSubject}`}
          selectedClass={selectedClass}
          subject={selectedSubject}
          questions={questions}
          signedIn={signedIn}
          learnerId={learnerId}
          topicLessons={Object.fromEntries(
            topics
              .filter(
                (topic) =>
                  topic.classNumber === Number(selectedClass) &&
                  topic.subject === selectedSubject,
              )
              .flatMap((topic) =>
                topic.practiceTopics
                  .filter((label) => sessionTopics.has(label))
                  .map((label) => [label, topic.id]),
              ),
          )}
        />
      </main>
    </>
  );
}
