"use server";

import { redirect } from "next/navigation";
import { isThrottled, signIn, signOut } from "@/lib/auth";
import { clientIp } from "@/lib/site";

export type LoginState = { error?: "invalid" | "throttled" | "config"; email?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!process.env.ADMIN_PASSWORD_HASH || !process.env.AUTH_SECRET || !process.env.ADMIN_EMAIL) {
    return { error: "config" };
  }
  const email = String(formData.get("email") ?? "");
  const ip = await clientIp();
  if (isThrottled(ip)) return { error: "throttled", email };

  const ok = await signIn(email, String(formData.get("password") ?? ""), ip);
  if (!ok) return { error: "invalid", email };
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}
