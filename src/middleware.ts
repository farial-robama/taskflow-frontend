// src/middleware.ts 
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that only logged-OUT users can access
const authRoutes = ['/login', '/register', '/forgot-password'];

// Routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/tasks',
  '/kanban',
  '/analytics',
  '/team',
  '/settings',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if user has a refresh token (indicates they're logged in)
  // We check the cookie because access tokens are in memory (not cookies)
  const hasRefreshToken = request.cookies.has('refreshToken');

  // If accessing a protected route without being logged in → redirect to login
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute && !hasRefreshToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);  // Remember where they were going
    return NextResponse.redirect(loginUrl);
  }

  // If accessing an auth route while already logged in → redirect to dashboard
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  if (isAuthRoute && hasRefreshToken) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// Only run middleware on specific paths (performance optimization)
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};