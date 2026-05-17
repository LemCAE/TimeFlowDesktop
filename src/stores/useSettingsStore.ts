import { create } from "zustand";
import type { UserSettings, AppBgType } from "../lib/types";

interface SettingsStore {
  settings: UserSettings;
  loaded: boolean;
  loadSettings: () => Promise<void>;
  updateSetting: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: {
    is_dark_mode: false,
    bg_type: "SOLID" as unknown as AppBgType,
    bg_path: null,
    mask_opacity: 0.3,
    is_black_mask: true,
    default_start_hour: 6,
    show_real_time: false,
    show_week_number: true,
    term_start_date: null,
  },
  loaded: false,

  loadSettings: async () => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const s = await invoke<UserSettings>("get_settings");
      set({ settings: s, loaded: true });
    } catch {
      // Tauri backend not available, use defaults
      set({ loaded: true });
    }
  },

  updateSetting: async <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    const newSettings = { ...get().settings, [key]: value };
    set({ settings: newSettings });
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      // Only JSON.stringify non-strings to avoid adding extra quotes around strings
      const strValue = typeof value === "string" ? value : JSON.stringify(value);
      await invoke("save_setting", { key, value: strValue });
    } catch {
      // silently fail
    }
  },
}));
