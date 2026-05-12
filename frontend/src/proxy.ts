import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const path = req.nextUrl.pathname;

    // CRITICAL: Allow public access to attendance/scan (QR Code)
    if (path.startsWith('/attendance')) {
      return NextResponse.next();
    }

    const token = req.nextauth.token;
    const role = token?.role;

    // Protective Logic
    // 1. Operator restrictions
    if (role === 'OPERATOR') {
      const restrictedPrefixes = ['/rh', '/finance', '/admin', '/estoque', '/stock', '/dashboard'];
      if (restrictedPrefixes.some(p => path.startsWith(p))) {
        return NextResponse.redirect(new URL('/pos', req.url));
      }
    }

    // 2. Admin Only
    if (path.startsWith('/admin') && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // CRITICAL: Always allow attendance routes
        if (req.nextUrl.pathname.startsWith('/attendance')) {
          return true;
        }
        return !!token;
      },
    },
  }
);

// Do NOT include /attendance, /sw.js, /manifest.json in matcher!
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - sw.js (Service Worker - PUBLIC)
     * - manifest.json (PWA manifest - PUBLIC)
     * - attendance (QR scanning - PUBLIC)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sw.js|manifest.json|attendance|login|setup|register|recovery|reset-password).*)',
  ],
};
