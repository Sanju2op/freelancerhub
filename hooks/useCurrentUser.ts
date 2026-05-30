'use client'

import { useAuthStore } from '@/store/useAuthStore'

export function useCurrentUser() {
  return useAuthStore((state) => state.user)
}
