import { create } from 'zustand';

type Message = { role: string; content: string };

type User = {
  uid: string;
  email: string | null;
  name: string;
  photoURL?: string | null;
};

type AriesStore = {
  chatHistory: Message[];
  addMessages: (msgs: Message[]) => void;
  clearHistory: () => void;
  user: User | null;
  setUser: (user: User | null) => void;
};

export const useAriesStore = create<AriesStore>((set) => ({
  chatHistory: [],
  addMessages: (msgs) =>
    set((s) => ({ chatHistory: [...s.chatHistory, ...msgs] })),
  clearHistory: () => set({ chatHistory: [] }),
  user: null,
  setUser: (user) => set({ user }),
}));