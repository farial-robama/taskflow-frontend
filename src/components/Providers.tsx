// src/components/Providers.tsx
'use client';

import { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { store } from '@/store';

// Create QueryClient with good defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,       // Data is fresh for 5 minutes
      gcTime: 1000 * 60 * 30,          // Keep unused cache for 30 minutes
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors) — only 5xx (server errors)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        return failureCount < 2;  // Retry server errors twice
      },
      refetchOnWindowFocus: false,     // Don't refetch when tab regains focus
      refetchOnMount: true,
    },
    mutations: {
      retry: false,  // Never retry mutations (POST, PUT, DELETE)
    },
  },
});

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
        {/* DevTools only appear in development */}
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      </QueryClientProvider>
    </Provider>
  );
}