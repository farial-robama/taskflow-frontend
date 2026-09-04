// src/components/AuthInitializer.tsx
'use client';

import { ReactNode, useEffect } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { checkAuthSession } from '@/store/slices/authSlice';

/**
 * AuthInitializer — dispatches checkAuthSession() once, at the app root.
 *
 * This used to only happen inside useAuth()'s own useEffect, but nothing in
 * the app actually called useAuth() — so the session was never verified on
 * a fresh page load, and Redux's auth state just sat at its initial
 * (logged-out) values forever. That's what caused the dashboard to look
 * blank: the layout's auth guard ran before it had any way of knowing you
 * were actually logged in.
 *
 * Mounting this once in Providers (which wraps the whole app) means every
 * route — public or protected — gets an accurate isAuthenticated /
 * isSessionLoading state as soon as the refresh-token cookie can be checked.
 */
export function AuthInitializer({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(checkAuthSession());
    // Only ever needs to run once per app load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{children}</>;
}