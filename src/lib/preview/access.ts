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
