import Link from "next/link";
import { notFound } from "next/navigation";
import { PracticeSession } from "@/components/practice-session";
import {
  practiceQuestions,
  subjects,
  type Subject,
} from "@/lib/practice-questions";
import "../practice.css";

export function generateStaticParams() {
  return [{ class: "1" }, { class: "2" }];
}

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ class: string }>;
  searchParams: Promise<{ subject?: string }>;
}) {
  const { class: selectedClass } = await params;
  if (selectedClass !== "1" && selectedClass !== "2") notFound();
  const subject = (await searchParams).subject ?? "maths";
  if (!subjects.includes(subject as Subject)) notFound();
  const selectedSubject = subject as Subject;

  return (
    <main className="practice-page">
      <header className="practice-header">
        <Link href="/" className="practice-home">
          ← Olympiad Champs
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
        questions={practiceQuestions[selectedClass][selectedSubject]}
      />
    </main>
  );
}
