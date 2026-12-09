import "server-only";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getClass } from "@/server/learning/profile";

export async function learningViewer() {
  if (
    !process.env.KINDE_CLIENT_ID ||
    !process.env.KINDE_CLIENT_SECRET ||
    !process.env.KINDE_ISSUER_URL
  )
    return { signedIn: false as const };
  const auth = getKindeServerSession();
  if (!(await auth.isAuthenticated())) return { signedIn: false as const };
  const user = await auth.getUser();
  if (!user?.id)
    return { signedIn: true as const, owner: null, selectedClass: null };
  try {
    return {
      signedIn: true as const,
      owner: user.id,
      selectedClass: await getClass(user.id),
    };
  } catch {
    return { signedIn: true as const, owner: user.id, selectedClass: null };
  }
}
