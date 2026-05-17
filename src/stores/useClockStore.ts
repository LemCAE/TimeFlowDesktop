import { create } from "zustand";

interface ClockStore {
  currentTime: number;
  startClock: () => void;
  stopClock: () => void;
}

export const useClockStore = create<ClockStore>((set) => {
  let intervalId: ReturnType<typeof setInterval> | null = null;

  return {
    currentTime: Date.now(),

    startClock: () => {
      if (intervalId !== null) return;
      set({ currentTime: Date.now() });
      intervalId = setInterval(() => {
        set({ currentTime: Date.now() });
      }, 1000);
    },

    stopClock: () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    },
  };
});
