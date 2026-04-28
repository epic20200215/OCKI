import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getEconomyConfig } from '@/lib/config/appConfig';
import { applyPassiveRecovery } from '@/lib/domain/energy';

type EnergyState = {
  current: number;
  lastRecoverAt: number;
  setEnergy: (n: number, at?: number) => void;
  addEnergy: (delta: number, at?: number) => void;
  resetEnergy: () => void;
  tickRecovery: (now?: number) => void;
  spendForTask: (cost: number) => boolean;
};

const initialEnergyState = () => ({
  current: getEconomyConfig().MAX_ENERGY,
  lastRecoverAt: Date.now(),
});

export const useEnergyStore = create<EnergyState>()(
  persist(
    (set, get) => ({
      ...initialEnergyState(),
      setEnergy: (n, at) =>
        set({ current: n, lastRecoverAt: at ?? Date.now() }),
      addEnergy: (delta, at) => {
        if (delta === 0) return;
        set((s) => ({ current: Math.max(0, s.current + delta), lastRecoverAt: at ?? Date.now() }));
      },
      resetEnergy: () => set(initialEnergyState()),

      tickRecovery: (now = Date.now()) => {
        const e = getEconomyConfig();
        const { energy, lastRecoverAt } = applyPassiveRecovery(
          get().current,
          e.MAX_ENERGY,
          get().lastRecoverAt,
          now,
          e.ENERGY_RECOVER_INTERVAL_MIN
        );
        set({ current: energy, lastRecoverAt });
      },
      spendForTask: (cost) => {
        get().tickRecovery();
        const c = get().current;
        if (c < cost) return false;
        set({ current: c - cost, lastRecoverAt: Date.now() });
        return true;
      },
    }),
    {
      name: 'ocki-energy',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
