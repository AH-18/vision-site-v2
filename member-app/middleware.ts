import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const publicRoutes = ["/login", "/signup", "/api/auth", "/api/health"];
  
  const pathname = req.nextUrl.pathname;
  
  // Check if the current route is public
  const isPublicRoute = publicRoutes.some(route => 
    pathname.startsWith(route)
  );
  
  if (!isPublicRoute) {
    // Check for any session-related cookies
    const hasSessionCookie = 
      req.cookies.has("next-auth.session-token") ||
      req.cookies.has("__Secure-next-auth.session-token") ||
      req.cookies.has("authjs.session-token") ||
      req.cookies.has("__Secure-authjs.session-token");
    
    if (!hasSessionCookie) {
      // No session found, redirect to login
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
