import { NextResponse, type NextRequest } from "next/server";
import { localOwnerAccess } from "@/lib/preview/access";

export function proxy(request: NextRequest) {
  if (!localOwnerAccess(request)) {
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  return NextResponse.next({
    headers: { "Cache-Control": "private, no-store" },
  });
}

export const config = { matcher: "/owner/:path*" };
