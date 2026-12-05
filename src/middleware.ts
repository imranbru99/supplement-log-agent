import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE = "bottlelist_session";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(COOKIE)?.value;
  const secret = process.env.JWT_SECRET;
  let valid = false;
  if (token && secret && secret.length >= 32) {
    try {
      await jwtVerify(token, new TextEncoder().encode(secret));
      valid = true;
    } catch {
      valid = false;
    }
  }

  if (!valid) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", request.nextUrl.pathname);
    const response = NextResponse.redirect(url);
    if (token) response.cookies.delete(COOKIE);
    return response;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/dashboard",
    "/today/:path*",
    "/today",
    "/bottles/:path*",
    "/bottles",
    "/day/:path*",
    "/day",
    "/week/:path*",
    "/week",
    "/calendar/:path*",
    "/calendar",
    "/skipped/:path*",
    "/skipped",
    "/history/:path*",
    "/history",
    "/labels/:path*",
    "/labels",
    "/export/:path*",
    "/export",
    "/guide/:path*",
    "/guide",
    "/notifications/:path*",
    "/notifications",
    "/profile/:path*",
    "/profile",
    "/settings/:path*",
    "/settings",
    "/admin/:path*",
    "/admin",
    "/api/marks/:path*",
    "/api/bottles/:path*",
  ],
};
