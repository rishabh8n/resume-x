import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import type { AuthUser } from 'shared';

interface AuthState {
  user: AuthUser | null;
  setUser: (user: AuthUser) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  immer((set) => ({
    user: null,
    setUser: (user) => set({ user }),
    logout: () => set({ user: null }),
  })),
);
