// src/hooks/useSocket.ts
'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAppSelector } from '@/store/hooks';
import { getAccessToken } from '@/lib/api/client';

let socketInstance: Socket | null = null;

export function useSocket() {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    const token = getAccessToken();
    if (!token) return;

    // Create socket connection (only once)
    if (!socketInstance) {
      socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
        auth: { token },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        transports: ['websocket', 'polling'],
      });

      socketInstance.on('connect', () => {
        console.log('Socket connected:', socketInstance?.id);
      });

      socketInstance.on('connect_error', (err) => {
        console.error('Socket connection error:', err.message);
      });

      socketInstance.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
      });
    }

    socketRef.current = socketInstance;

    return () => {
      // Don't disconnect on component unmount — keep connection alive
    };
  }, [isAuthenticated]);

  const joinWorkspace = useCallback((workspaceId: string) => {
    socketRef.current?.emit('workspace:join', workspaceId);
  }, []);

  const leaveWorkspace = useCallback((workspaceId: string) => {
    socketRef.current?.emit('workspace:leave', workspaceId);
  }, []);

  const onEvent = useCallback((event: string, handler: (...args: any[]) => void) => {
    socketRef.current?.on(event, handler);
    return () => {
      socketRef.current?.off(event, handler);
    };
  }, []);

  return {
    socket: socketRef.current,
    joinWorkspace,
    leaveWorkspace,
    onEvent,
  };
}
