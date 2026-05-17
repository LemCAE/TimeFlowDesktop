import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useSettingsStore } from "../stores/useSettingsStore";
import { AppBgType } from "../lib/types";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { settings, updateSetting } = useSettingsStore();

  const [bgPath, setBgPath] = useState(settings.bg_path);

  const handleBgTypeChange = useCallback(
    (type: AppBgType) => {
      updateSetting("bg_type", type);
    },
    [updateSetting]
  );

  const handlePickImage = useCallback(async () => {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({
        multiple: false,
        filters: [{ name: "Images", extensions: ["png", "jpg", "jpeg", "bmp", "gif", "webp"] }],
      });
      if (selected) {
        // Store the file path directly (in Tauri, the path is a string)
        setBgPath(selected);
        await updateSetting("bg_path", selected);
        await updateSetting("bg_type", AppBgType.IMAGE);
        toast.success("背景图已更新");
      }
    } catch {
      toast.error("请通过文件选择器选择图片");
    }
  }, [updateSetting]);

  const dateStr = settings.term_start_date
    ? new Date(settings.term_start_date).toLocaleDateString("zh-CN")
    : "未设置";

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "16px 16px 8px" }}>
        <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--tf-text)", padding: 8 }}>
          <ArrowLeft size={24} />
        </button>
        <div style={{ fontSize: 18, fontWeight: 600, color: "var(--tf-text)" }}>个性化设置</div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
        {/* Dark mode */}
        <SettingRow label="深色模式">
          <button
            onClick={() => updateSetting("is_dark_mode", !settings.is_dark_mode)}
            style={{
              width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
              backgroundColor: settings.is_dark_mode ? "#02695B" : "#ccc", position: "relative",
              transition: "background-color 0.2s",
            }}
          >
            <div style={{
              width: 20, height: 20, borderRadius: "50%", backgroundColor: "white",
              position: "absolute", top: 2, left: settings.is_dark_mode ? 22 : 2,
              transition: "left 0.2s",
            }} />
          </button>
        </SettingRow>

        <Divider />

        {/* Timeline start hour */}
        <div style={{ padding: "8px 0" }}>
          <div style={{ fontSize: 14, color: "var(--tf-text)", marginBottom: 8 }}>
            时间轴起始点: {settings.default_start_hour}:00
          </div>
          <input
            type="range"
            min={0}
            max={12}
            step={1}
            value={settings.default_start_hour}
            onChange={(e) => updateSetting("default_start_hour", Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>

        <Divider />

        {/* Background style */}
        <div style={{ padding: "8px 0" }}>
          <div style={{ fontSize: 14, color: "var(--tf-text)", marginBottom: 8 }}>背景样式</div>
          <div style={{ display: "flex", gap: 8 }}>
            {Object.values(AppBgType).map((type) => (
              <button
                key={type}
                onClick={() => handleBgTypeChange(type)}
                style={{
                  flex: 1, padding: "8px 12px", borderRadius: 8, cursor: "pointer",
                  border: `1px solid ${settings.bg_type === type ? "#02695B" : "#ccc"}`,
                  backgroundColor: settings.bg_type === type ? "#02695B" : "transparent",
                  color: settings.bg_type === type ? "white" : "var(--tf-text)",
                  fontSize: 13,
                }}
              >
                {type === AppBgType.SOLID ? "纯色" : type === AppBgType.GRADIENT ? "渐变" : "图片"}
              </button>
            ))}
          </div>
        </div>

        {settings.bg_type === AppBgType.IMAGE && (
          <>
            <button
              onClick={handlePickImage}
              style={{
                width: "100%", padding: "10px", borderRadius: 8, border: "1px solid #3FCEBB",
                backgroundColor: "transparent", color: "#3FCEBB", cursor: "pointer", fontSize: 14, marginTop: 8,
              }}
            >
              更换背景图
            </button>
            {bgPath && (
              <div style={{ fontSize: 12, color: "var(--tf-text)", opacity: 0.5, marginTop: 4, wordBreak: "break-all" }}>
                {bgPath}
              </div>
            )}
          </>
        )}

        <Divider />

        {/* Mask */}
        <div style={{ padding: "8px 0" }}>
          <div style={{ fontSize: 14, color: "var(--tf-text)", marginBottom: 8 }}>
            遮罩透明度: {Math.round(settings.mask_opacity * 100)}%
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(settings.mask_opacity * 100)}
            onChange={(e) => updateSetting("mask_opacity", Number(e.target.value) / 100)}
            style={{ width: "100%" }}
          />
          <button
            onClick={() => updateSetting("is_black_mask", !settings.is_black_mask)}
            style={{
              padding: "8px 16px", borderRadius: 8, border: "1px solid #ccc", cursor: "pointer",
              backgroundColor: "transparent", color: "var(--tf-text)", fontSize: 13, marginTop: 8,
            }}
          >
            切换为{settings.is_black_mask ? "白色" : "黑色"}遮罩
          </button>
        </div>

        <Divider />

        {/* Week display */}
        <SettingRow label="显示周数">
          <button
            onClick={() => updateSetting("show_week_number", !settings.show_week_number)}
            style={{
              width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
              backgroundColor: settings.show_week_number ? "#02695B" : "#ccc", position: "relative",
              transition: "background-color 0.2s",
            }}
          >
            <div style={{
              width: 20, height: 20, borderRadius: "50%", backgroundColor: "white",
              position: "absolute", top: 2, left: settings.show_week_number ? 22 : 2,
              transition: "left 0.2s",
            }} />
          </button>
        </SettingRow>

        <Divider />

        {/* Term start date */}
        <div style={{ padding: "8px 0" }}>
          <div style={{ fontSize: 14, color: "var(--tf-text)", marginBottom: 8 }}>学期设置</div>
          <button
            onClick={() => {
              // Simple date input
              const input = document.createElement("input");
              input.type = "date";
              input.addEventListener("change", () => {
                if (input.value) {
                  const d = new Date(input.value);
                  updateSetting("term_start_date", d.getTime());
                  toast.success("学期起始日已更新");
                }
              });
              input.click();
            }}
            style={{
              width: "100%", padding: "10px", borderRadius: 8, border: "1px solid #3FCEBB",
              backgroundColor: "transparent", color: "#3FCEBB", cursor: "pointer", fontSize: 14,
            }}
          >
            设置开学日期: {dateStr}
          </button>
          {settings.term_start_date && (
            <button
              onClick={() => updateSetting("term_start_date", null)}
              style={{
                padding: "8px", border: "none", background: "none", cursor: "pointer",
                color: "red", fontSize: 13, marginTop: 4,
              }}
            >
              清除开学日期
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0" }}>
      <span style={{ fontSize: 14, color: "var(--tf-text)" }}>{label}</span>
      {children}
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, backgroundColor: "var(--tf-card-border)", margin: "4px 0" }} />;
}
