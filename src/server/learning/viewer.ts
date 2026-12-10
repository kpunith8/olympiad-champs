import "server-only";
import { cache } from "react";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getClass } from "@/server/learning/profile";

// Deduplicated per request so the learning layout and page share one check.
export const learningIdentity = cache(async () => {
  if (
    !process.env.KINDE_CLIENT_ID ||
    !process.env.KINDE_CLIENT_SECRET ||
    !process.env.KINDE_ISSUER_URL
  )
    return { signedIn: false as const };
  const auth = getKindeServerSession();

  if (!(await auth.isAuthenticated())) return { signedIn: false as const };
  const user = await auth.getUser();

  if (!user?.id) return { signedIn: true as const, owner: null };

  return { signedIn: true as const, owner: user.id };
});

export async function learningViewer() {
  const identity = await learningIdentity();

  if (!identity.signedIn) return identity;
  if (!identity.owner)
    return { signedIn: true as const, owner: null, selectedClass: null };
  let selectedClass: number | null = null;

  try {
    selectedClass = await getClass(identity.owner);
  } catch {
    selectedClass = null;
  }

  return { signedIn: true as const, owner: identity.owner, selectedClass };
}
