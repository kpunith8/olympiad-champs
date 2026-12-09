import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound, redirect } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { DashboardHeader } from "@/components/dashboard-header";
import { LearningDiagram } from "@/components/learning-diagram";
import { LearningExperience } from "@/components/learning-experience";
import { splitLessonFact } from "@/lib/learning-lesson";
import { findTopic, quizBank } from "@/lib/learning-content";
import { learningViewer } from "@/server/learning/viewer";
import "katex/dist/katex.min.css";
import "../../dashboard/dashboard.css";
import "../../practice/practice.css";
import "../learning.css";

export const dynamic = "force-dynamic";
export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const topic = findTopic((await params).id);
  if (!topic || !quizBank[topic.id] || !/^[a-z0-9-]+\.md$/.test(topic.lesson))
    notFound();
  const viewer = await learningViewer();
  if (viewer.signedIn && viewer.selectedClass !== topic.classNumber)
    redirect("/learn");
  const folder = topic.subject === "maths" ? "math" : topic.subject;
  const lesson = await readFile(
    path.join(process.cwd(), "src/content/learning", folder, topic.lesson),
    "utf8",
  );
  const { lessonBody, fact } = splitLessonFact(lesson);
  const back = `/learn?class=${topic.classNumber}&subject=${topic.subject}`;
  return (
    <div className="dashboard-shell">
      {viewer.signedIn ? (
        <DashboardHeader active="learning" />
      ) : (
        <header className="learn-guest-header">
          <Link href="/">← Olympiad Champs</Link>
          <Link href="/api/auth/login">Sign in</Link>
        </header>
      )}
      <main className="learn-main">
        <Link className="learn-back" href={back}>
          ← All topics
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
          backHref={back}
        >
          <article className="learn-lesson">
            <LearningDiagram id={topic.id} />
            <ReactMarkdown
              remarkPlugins={[remarkMath]}
              rehypePlugins={[rehypeKatex]}
              skipHtml
            >
              {lessonBody}
            </ReactMarkdown>
          </article>
          {fact && (
            <aside className="learn-fact" aria-labelledby="learn-fact-title">
              <h2 id="learn-fact-title">
                <span aria-hidden="true">💡</span> Did you know?
              </h2>
              <ReactMarkdown
                remarkPlugins={[remarkMath]}
                rehypePlugins={[rehypeKatex]}
                skipHtml
              >
                {fact}
              </ReactMarkdown>
            </aside>
          )}
        </LearningExperience>
      </main>
    </div>
  );
}
