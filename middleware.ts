import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = ["/login"];

/** Routes that require super_admin permission */
const SUPER_ADMIN_PATHS = ["/users"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths and internal Next.js assets
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get("token")?.value;

  if (!token) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  // Permission-based route protection
  const permission = req.cookies.get("permission")?.value;
  const needsSuperAdmin = SUPER_ADMIN_PATHS.some((p) =>
    pathname.startsWith(p)
  );

  if (needsSuperAdmin && permission !== "super_admin") {
    const dashboardUrl = req.nextUrl.clone();
    dashboardUrl.pathname = "/";
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
