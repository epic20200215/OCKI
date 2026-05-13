import { create } from 'zustand';

type TaskTransitionCoverState = {
  active: boolean;
  mainReturnAnimationKey: number;
  mainReturnAnimationPending: boolean;
  prepareMainReturnAnimation: () => void;
  setTaskTransitionCoverActive: (active: boolean) => void;
  triggerMainReturnAnimation: () => void;
};

export const useTaskTransitionCoverStore = create<TaskTransitionCoverState>((set) => ({
  active: false,
  mainReturnAnimationKey: 0,
  mainReturnAnimationPending: false,
  prepareMainReturnAnimation: () => set({ mainReturnAnimationPending: true }),
  setTaskTransitionCoverActive: (active) => set({ active }),
  triggerMainReturnAnimation: () =>
    set((state) => ({
      mainReturnAnimationKey: state.mainReturnAnimationKey + 1,
      mainReturnAnimationPending: false,
    })),
}));
