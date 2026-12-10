import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getClass } from "@/server/learning/profile";
import { topics } from "@/lib/learning-content";
import { PracticeSession } from "@/components/practice-session";
import { DashboardHeader } from "@/components/dashboard-header";
import {
  loadPracticeQuestions,
  subjects,
  type Subject,
} from "@/lib/practice-questions";
import "../practice.css";
import "../../dashboard/dashboard.css";

export function generateStaticParams() {
  return [{ class: "1" }, { class: "2" }, { class: "3" }];
}

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ class: string }>;
  searchParams: Promise<{ subject?: string }>;
}) {
  const { class: selectedClass } = await params;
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

  if (selectedClass !== "1" && selectedClass !== "2" && selectedClass !== "3")
    notFound();
  const subject = (await searchParams).subject ?? "maths";

  if (!subjects.includes(subject as Subject)) notFound();
  const selectedSubject = subject as Subject;
  const questions = await loadPracticeQuestions(selectedClass, selectedSubject);
  const sessionTopics = new Set(questions.map((item) => item.topic));

  return (
    <>
      {signedIn && <DashboardHeader active="practice" />}
      <main className="practice-page">
        <header className="practice-header">
          <Link
            href={signedIn ? "/dashboard/practice" : "/"}
            className="practice-home"
          >
            ← {signedIn ? "Practice" : "Olympiad Champs"}
          </Link>
          <span>
            {selectedSubject.charAt(0).toUpperCase() + selectedSubject.slice(1)}{" "}
            practice · Class {selectedClass}
          </span>
        </header>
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
