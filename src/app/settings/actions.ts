"use server";
import { redirect } from "next/navigation";
import { subject } from "@/server/auth/subject";
import { setClass } from "@/server/learning/profile";

export async function saveClass(formData: FormData) {
  const owner = await subject();
  const value = formData.get("class");

  if (typeof value !== "string" || !/^(?:[1-9]|10)$/.test(value))
    redirect("/settings?error=invalid");

  try {
    await setClass(owner, Number(value));
  } catch {
    redirect("/settings?error=save");
  }

  redirect("/dashboard");
}
