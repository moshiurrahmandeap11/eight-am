import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const PROTECTED_SEGMENTS = ["/dashboard", "/newsroom", "/admin"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const response = intlMiddleware(request);

  const localeMatch = pathname.match(/^\/(en|ru)(\/.*)?$/);
  const locale = localeMatch?.[1] || "en";
  const subPath = localeMatch?.[2] || "/";

  const hasAuthCookie =
    Boolean(request.cookies.get("accessToken")?.value) ||
    Boolean(request.cookies.get("refreshToken")?.value);

  const isProtected = PROTECTED_SEGMENTS.some((seg) => subPath.startsWith(seg));
  if (isProtected && !hasAuthCookie) {
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
