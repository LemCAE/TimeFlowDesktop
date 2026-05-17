import { useState, useEffect, type ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useSettingsStore } from "../../stores/useSettingsStore";
import { AppBgType } from "../../lib/types";

interface Props {
  children: ReactNode;
}

export default function BackgroundLayer({ children }: Props) {
  const settings = useSettingsStore((s) => s.settings);
  const [bgDataUrl, setBgDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (settings.bg_type === AppBgType.IMAGE && settings.bg_path) {
      invoke<string>("read_image_file", { path: settings.bg_path })
        .then(setBgDataUrl)
        .catch(() => setBgDataUrl(null));
    } else {
      setBgDataUrl(null);
    }
  }, [settings.bg_type, settings.bg_path]);

  const bgStyle: React.CSSProperties = {
    position: "fixed",
    inset: 0,
    width: "100vw",
    height: "100vh",
    zIndex: 0,
  };

  const maskStyle: React.CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: 1,
    pointerEvents: "none",
    backgroundColor: settings.is_black_mask
      ? `rgba(0, 0, 0, ${settings.mask_opacity})`
      : `rgba(255, 255, 255, ${settings.mask_opacity})`,
  };

  const contentStyle: React.CSSProperties = {
    position: "relative",
    zIndex: 2,
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
  };

  return (
    <div className="bg-[var(--tf-bg)]" style={{ width: "100vw", height: "100vh" }}>
      {/* Background layer */}
      <div style={bgStyle}>
        {settings.bg_type === AppBgType.GRADIENT && (
          <div
            style={{
              width: "100%",
              height: "100%",
              background: "linear-gradient(180deg, #E0F2F1, #B2DFDB)",
            }}
          />
        )}
        {settings.bg_type === AppBgType.IMAGE && bgDataUrl && (
          <img
            src={bgDataUrl}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            alt="background"
          />
        )}
      </div>

      {/* Mask overlay */}
      <div style={maskStyle} />

      {/* Content */}
      <div style={contentStyle}>{children}</div>
    </div>
  );
}
