'use client'

import { create } from 'zustand'

type MessageState = {
  unreadCount: number
  activeConversationId: string | null
  setUnreadCount: (count: number) => void
  incrementUnreadCount: () => void
  clearUnreadCount: () => void
  setActiveConversationId: (conversationId: string | null) => void
}

export const useMessageStore = create<MessageState>((set) => ({
  unreadCount: 0,
  activeConversationId: null,
  setUnreadCount: (count) => set({ unreadCount: count }),
  incrementUnreadCount: () => set((state) => ({ unreadCount: state.unreadCount + 1 })),
  clearUnreadCount: () => set({ unreadCount: 0 }),
  setActiveConversationId: (conversationId) => set({ activeConversationId: conversationId }),
}))
