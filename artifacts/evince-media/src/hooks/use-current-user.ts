import { useState, useCallback } from 'react';
import type { UserRole } from '@workspace/api-client-react';

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(() => {
    const saved = localStorage.getItem('evince_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const login = useCallback((userData: CurrentUser) => {
    localStorage.setItem('evince_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('evince_user');
    setUser(null);
  }, []);

  return { user, login, logout };
}
