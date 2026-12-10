import { cookies } from "next/headers";

export async function getClass() {
  return Number((await cookies()).get("fixture-class")?.value || 1);
}

export async function getActivity() {
  return { totals: { attempted: 0, correct: 0, sessions: 0 }, days: [] };
}
