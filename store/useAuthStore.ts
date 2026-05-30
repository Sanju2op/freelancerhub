'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type AuthDisplayUser = {
  id: string
  email: string
  name: string
  role: 'CLIENT' | 'FREELANCER'
  isAdmin: boolean
  image?: string | null
}

type AuthState = {
  user: AuthDisplayUser | null
  setUser: (user: AuthDisplayUser) => void
  clearUser: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
    }),
    {
      name: 'freelancehub-auth-display',
      partialize: (state) => ({ user: state.user }),
    },
  ),
)
