import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { learningViewer } from "@/server/learning/viewer";
import {
  isPaperClass,
  isPaperSubject,
  loadSamplePaper,
} from "@/lib/sample-papers";
import "./paper.css";

export const dynamic = "force-dynamic";

function subjectName(subject: string) {
  return subject[0].toUpperCase() + subject.slice(1);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ grade: string; subject: string }>;
}) {
  const { grade, subject } = await params;

  if (!isPaperClass(grade) || !isPaperSubject(subject))
    return { title: "Sample paper · Olympiad Champs" };

  return {
    title: `Class ${grade} · ${subjectName(subject)} sample paper · Olympiad Champs`,
  };
}

export default async function SamplePaper({
  params,
}: {
  params: Promise<{ grade: string; subject: string }>;
}) {
  const { grade, subject } = await params;

  if (!isPaperClass(grade) || !isPaperSubject(subject)) notFound();

  const viewer = await learningViewer();

  if (!viewer.signedIn || viewer.selectedClass !== Number(grade))
    redirect("/learn");

  const questions = await loadSamplePaper(grade, subject);

  return (
    <main className="learn-main sample-paper">
      <Link
        className="learn-back"
        href={`/learn?class=${grade}&subject=${subject}`}
      >
        ← All topics
      </Link>
      <h1>
        Class {grade} · {subjectName(subject)} sample paper
      </h1>
      <p>
        Choose one answer for each of the {questions.length} questions. You can
        print this paper or write your choices in a notebook.
      </p>
      <ol className="paper-questions">
        {questions.map((question, index) => (
          <li key={question.id}>
            {question.section &&
              questions[index - 1]?.section !== question.section && (
                <h2>{question.section}</h2>
              )}
            <p>{question.prompt}</p>
            {question.image && (
              <Image
                src={question.image.src}
                alt={question.image.alt}
                width={480}
                height={240}
                loading="eager"
                unoptimized
              />
            )}
            <ol type="A">
              {question.options.map((option) => (
                <li key={option}>{option}</li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </main>
  );
}
