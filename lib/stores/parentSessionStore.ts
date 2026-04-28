import { create } from 'zustand';

const SESSION_MS = 15 * 60 * 1000;

type ParentSessionState = {
  verifiedUntil: number;
  grantParentAccess: () => void;
  clearParentAccess: () => void;
  isParentVerified: () => boolean;
};

export const useParentSessionStore = create<ParentSessionState>((set, get) => ({
  verifiedUntil: 0,
  grantParentAccess: () => set({ verifiedUntil: Date.now() + SESSION_MS }),
  clearParentAccess: () => set({ verifiedUntil: 0 }),
  isParentVerified: () => Date.now() < get().verifiedUntil,
}));
