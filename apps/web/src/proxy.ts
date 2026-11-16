import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: it looks for the session cookie without hitting the database.
// Pages and actions still verify the session with requireUser().
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/explore/:path*", "/trips/:path*", "/users/:path*", "/profile/:path*", "/settings/:path*", "/admin/:path*"],
};
