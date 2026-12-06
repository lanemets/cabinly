import { NextResponse, type NextRequest } from "next/server";
import { guestAccess, localOwnerAccess } from "@/lib/preview/access";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  // Allow only the crawl policy through the public boundary.
  if (path === "/robots.txt") return NextResponse.next();

  let response: NextResponse;
  if (path === "/owner" || path.startsWith("/owner/")) {
    response = localOwnerAccess(request)
      ? NextResponse.next()
      : new NextResponse("Not found", { status: 404 });
  } else {
    switch (guestAccess(request)) {
      case "allowed":
        response = NextResponse.next();
        break;
      case "challenge":
        response = new NextResponse("Cabinly is a private preview.", {
          status: 401,
          headers: {
            "WWW-Authenticate":
              'Basic realm="Cabinly private preview", charset="UTF-8"',
          },
        });
        break;
      case "unconfigured":
        response = new NextResponse("Private preview unavailable.", {
          status: 503,
        });
        break;
    }
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.append("Vary", "Authorization");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
