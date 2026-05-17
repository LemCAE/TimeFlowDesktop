import { useState, useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";

export default function TitleBar() {
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    const win = getCurrentWindow();
    win.isMaximized().then(setMaximized);

    const unlistenMax = win.onResized(() => {
      win.isMaximized().then(setMaximized);
    });

    return () => {
      unlistenMax.then((fn) => fn());
    };
  }, []);

  const win = getCurrentWindow();

  return (
    <div
      data-tauri-drag-region
      style={{
        height: 32,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(255,255,255,0.12)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid rgba(255,255,255,0.12)",
        padding: "0 8px 0 14px",
        flexShrink: 0,
        userSelect: "none",
      }}
    >
      {/* App title */}
      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--tf-text)", opacity: 0.8 }}>
        TimeFlow
      </div>

      {/* Window controls */}
      <div style={{ display: "flex", gap: 4 }} data-tauri-drag-region="false">
        <button
          onClick={() => win.minimize()}
          style={ctrlBtnStyle}
          title="最小化"
        >
          <svg width="12" height="12" viewBox="0 0 12 12">
            <rect y="5" width="12" height="1.5" fill="currentColor" />
          </svg>
        </button>
        <button
          onClick={() => win.toggleMaximize()}
          style={ctrlBtnStyle}
          title={maximized ? "还原" : "最大化"}
        >
          {maximized ? (
            <svg width="12" height="12" viewBox="0 0 12 12">
              <rect x="2" y="0" width="8" height="8" rx="1" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <rect x="0.5" y="2.5" width="8" height="8" rx="1" fill="var(--tf-bg)" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12">
              <rect x="1" y="1" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          )}
        </button>
        <button
          onClick={() => win.close()}
          style={{ ...ctrlBtnStyle }}
          title="关闭"
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#e81123"; (e.currentTarget as HTMLButtonElement).style.color = "white"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "var(--tf-text)"; }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12">
            <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}

const ctrlBtnStyle: React.CSSProperties = {
  width: 36,
  height: 28,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  border: "none",
  background: "transparent",
  color: "var(--tf-text)",
  cursor: "pointer",
  borderRadius: 4,
};
