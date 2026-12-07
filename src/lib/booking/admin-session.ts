import { createHmac } from "node:crypto";
import { cookies, headers } from "next/headers";
import { matchesSecret } from "./config";

const cookieName = "cabinly-admin";
const sessionSeconds = 8 * 60 * 60;

async function credentials() {
  const password = process.env.CABINLY_ADMIN_PASSWORD;
  if (password && password.length >= 24) return { password, local: false };

  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (
    !password &&
    process.env.NODE_ENV === "development" &&
    !process.env.VERCEL &&
    /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host ?? "")
  ) {
    return { password: "admin", local: true };
  }
}

function signature(password: string, expiry: string) {
  return createHmac("sha256", password)
    .update(`cabinly-admin:${expiry}`)
    .digest("hex");
}

export async function hasAdminSession() {
  const config = await credentials();
  const token = (await cookies()).get(cookieName)?.value;
  if (!config || !token) return false;

  const [expiry, signed] = token.split(".");
  return (
    /^\d{10}$/.test(expiry) &&
    Number(expiry) > Math.floor(Date.now() / 1000) &&
    matchesSecret(signed ?? "", signature(config.password, expiry))
  );
}

export async function startAdminSession(username: string, password: string) {
  const config = await credentials();
  if (
    !config ||
    username !== "admin" ||
    !matchesSecret(password, config.password, config.local ? 5 : 24)
  ) {
    return false;
  }

  const expiry = String(Math.floor(Date.now() / 1000) + sessionSeconds);
  (await cookies()).set(
    cookieName,
    `${expiry}.${signature(config.password, expiry)}`,
    {
      path: "/admin",
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionSeconds,
    },
  );
  return true;
}

export async function endAdminSession() {
  (await cookies()).set(cookieName, "", {
    path: "/admin",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}
