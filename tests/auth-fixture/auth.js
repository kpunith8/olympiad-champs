import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export function getKindeServerSession() {
  return {
    getAccessToken: async () => {
      const session = (await cookies()).get("fixture-session")?.value;

      if (session === "expired") return { exp: 1 };

      return session === "signed-in"
        ? { exp: Math.floor(Date.now() / 1000) + 3600 }
        : null;
    },
    isAuthenticated: async () => {
      const jar = await cookies();

      if (jar.get("fixture-session")?.value === "expired")
        redirect("/api/auth/login");

      if (jar.get("fixture-auth-delay")?.value === "yes")
        await new Promise((resolve) => setTimeout(resolve, 5000));

      return jar.get("fixture-session")?.value === "signed-in";
    },
    getUser: async () => ({
      id: (await cookies()).get("fixture-owner")?.value || "fixture-learner",
      given_name: "Learner",
    }),
  };
}
