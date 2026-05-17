import { create } from "zustand";

interface DateStore {
  selectedDate: Date;
  setSelectedDate: (d: Date) => void;
  goToToday: () => void;
}

export const useDateStore = create<DateStore>((set) => ({
  selectedDate: new Date(),
  setSelectedDate: (d: Date) => set({ selectedDate: d }),
  goToToday: () => set({ selectedDate: new Date() }),
}));
