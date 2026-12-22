import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LessonMarkdown } from "@/components/lesson-markdown";
import "katex/dist/katex.min.css";
import { LearningDiagram } from "@/components/learning-diagram";
import { LearningExperience } from "@/components/learning-experience";
import { splitLessonFact, splitLessonReading } from "@/lib/learning-lesson";
import { isGuestLearningClass } from "@/lib/learning-config";
import { findTopic } from "@/lib/learning-content";
import { quizBank } from "@/lib/learning-quizzes";
import { readLesson } from "@/server/learning/lesson-file";
import { learningViewer } from "@/server/learning/viewer";
// The quiz reuses the practice card/board/confetti classes from this file.
import "../../practice/practice.css";
import "../learning.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const topic = findTopic((await params).id);

  return {
    title: topic
      ? `${topic.title} · Olympiad Champs`
      : "Learn · Olympiad Champs",
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const topic = findTopic((await params).id);

  if (!topic || !quizBank[topic.id] || !/^[a-z0-9-]+\.md$/.test(topic.lesson))
    notFound();
  const folder = topic.subject === "maths" ? "math" : topic.subject;
  // Start the cached file read before auth so it overlaps with the viewer lookup.
  const lessonPromise = readLesson(folder, topic.lesson);
  const viewer = await learningViewer();

  if (viewer.signedIn && viewer.selectedClass !== topic.classNumber)
    redirect("/learn");
  if (!viewer.signedIn && !isGuestLearningClass(topic.classNumber))
    redirect("/learn");
  const { lessonBody, fact } = splitLessonFact(await lessonPromise);
  const { opening, more } = splitLessonReading(lessonBody);
  const back = `/learn?class=${topic.classNumber}&subject=${topic.subject}`;

  return (
    <main className="learn-main">
      <Link className="learn-back" href={back}>
        <ArrowLeft size={18} aria-hidden="true" />
        All topics
      </Link>
      <p className="learn-context">
        Class {topic.classNumber} · {topic.subject}
      </p>
      <h1>{topic.title}</h1>
      {!viewer.signedIn && (
        <p className="learn-notice">
          Your progress stays in this browser.{" "}
          <Link href="/api/auth/login">
            Sign in to save your progress to your account.
          </Link>{" "}
          Guest progress is not transferred automatically.
        </p>
      )}
      <LearningExperience
        topicId={topic.id}
        questions={quizBank[topic.id]}
        signedIn={viewer.signedIn}
        learnerId={viewer.signedIn ? viewer.owner : null}
        backHref={back}
      >
        <article className="learn-lesson">
          <LearningDiagram id={topic.id} />
          <LessonMarkdown content={opening} />
          {more && (
            <section className="learn-more-ideas" aria-label="More ideas">
              <LessonMarkdown content={more} />
            </section>
          )}
        </article>
        {fact && (
          <aside className="learn-fact" aria-labelledby="learn-fact-title">
            <h2 id="learn-fact-title">
              <span aria-hidden="true">💡</span> Did you know?
            </h2>
            <LessonMarkdown content={fact} />
          </aside>
        )}
      </LearningExperience>
    </main>
  );
}
