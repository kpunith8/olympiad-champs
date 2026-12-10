import { cookies } from "next/headers";

export function getKindeServerSession() {
  return {
    isAuthenticated: async () => {
      const jar = await cookies();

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
