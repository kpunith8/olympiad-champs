import { handleAuth } from "@kinde-oss/kinde-auth-nextjs/server";

export const GET: ReturnType<typeof handleAuth> = (...args) =>
  handleAuth()(...args);
