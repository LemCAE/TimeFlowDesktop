export const MORANDI_PALETTE = [
  0xFFE57373, 0xFFF06292, 0xFFBA68C8, 0xFF9575CD,
  0xFF7986CB, 0xFF64B5F6, 0xFF4FC3F7, 0xFF4DD0E1,
  0xFF4DB6AC, 0xFF81C784, 0xFFAED581, 0xFFFFD54F,
  0xFFFFB74D, 0xFFFF8A65, 0xFFA1887F, 0xFF90A4AE,
];

export const MORANDI_HEX = MORANDI_PALETTE.map((c) => `#${c.toString(16).padStart(8, "0").slice(2)}`);

export const DEFAULT_SETTINGS: import("./types").UserSettings = {
  is_dark_mode: false,
  bg_type: 0 as unknown as import("./types").AppBgType,
  bg_path: null,
  mask_opacity: 0.3,
  is_black_mask: true,
  default_start_hour: 6,
  show_real_time: false,
  show_week_number: true,
  term_start_date: null,
};

function hexToArgb(hex: string): number {
  const c = hex.replace("#", "");
  return Number.parseInt(`ff${c.padEnd(6, "0")}`, 16);
}

export { hexToArgb };
