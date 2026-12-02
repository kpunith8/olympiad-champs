import { cookies } from "next/headers";
export function getKindeServerSession() {
  return {
    isAuthenticated: async () => (await cookies()).get("fixture-session")?.value === "signed-in",
    getUser: async () => ({ id: "fixture-learner", given_name: "Learner" }),
  };
}
