import { createHash, timingSafeEqual } from "node:crypto";

function loopbackHost(host: string | null) {
  return /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host ?? "");
}

function localDevelopment(request: Request) {
  return (
    process.env.NODE_ENV === "development" &&
    !process.env.VERCEL_ENV &&
    loopbackHost(new URL(request.url).host) &&
    loopbackHost(request.headers.get("host")) &&
    !request.headers.has("forwarded") &&
    (!request.headers.has("x-forwarded-host") ||
      loopbackHost(request.headers.get("x-forwarded-host"))) &&
    /^(127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(
      request.headers.get("x-forwarded-for") ?? "",
    )
  );
}

export function localOwnerAccess(request: Request) {
  return process.env.CABINLY_LOCAL_OWNER === "1" && localDevelopment(request);
}

export function guestAccess(
  request: Request,
): "allowed" | "challenge" | "unconfigured" {
  if (process.env.CABINLY_LOCAL_BYPASS === "1" && localDevelopment(request))
    return "allowed";
  const password = process.env.CABINLY_PREVIEW_PASSWORD;
  if (!password || password.length < 24) return "unconfigured";
  const header = request.headers.get("authorization") ?? "";
  const encoded = /^Basic ([A-Za-z0-9+/=]+)$/i.exec(header)?.[1];
  if (!encoded || encoded.length > 2048) return "challenge";
  const digest = (value: Buffer | string) =>
    createHash("sha256").update(value).digest();
  return timingSafeEqual(
    digest(Buffer.from(encoded, "base64")),
    digest(`guest:${password}`),
  )
    ? "allowed"
    : "challenge";
}
