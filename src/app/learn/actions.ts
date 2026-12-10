"use server";
import { subject } from "@/server/auth/subject";
import { getClass } from "@/server/learning/profile";
import { completeTopic } from "@/server/learning/completion";
import { findTopic } from "@/lib/learning-content";

export async function saveTopic(id: string): Promise<{ ok: boolean }> {
  const topic = findTopic(id);

  if (!topic) return { ok: false };

  try {
    const owner = await subject();

    if ((await getClass(owner)) !== topic.classNumber) return { ok: false };
    await completeTopic(owner, topic.classNumber, topic.subject, topic.id);

    return { ok: true };
  } catch {
    return { ok: false };
  }
}
