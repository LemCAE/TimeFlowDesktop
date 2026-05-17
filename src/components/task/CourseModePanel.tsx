interface Props {
  isCourseMode: boolean;
  onToggle: (v: boolean) => void;
  repeatType: number; // 1=每周, 2=单周, 3=双周
  onRepeatTypeChange: (v: number) => void;
  startWeek: string;
  onStartWeekChange: (v: string) => void;
  endWeek: string;
  onEndWeekChange: (v: string) => void;
}

const REPEAT_OPTIONS = [
  { value: 1, label: "每周" },
  { value: 2, label: "单周" },
  { value: 3, label: "双周" },
];

export default function CourseModePanel({
  isCourseMode,
  onToggle,
  repeatType,
  onRepeatTypeChange,
  startWeek,
  onStartWeekChange,
  endWeek,
  onEndWeekChange,
}: Props) {
  return (
    <div>
      {/* Toggle */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 0",
        }}
      >
        <span style={{ fontSize: 14, color: "var(--tf-text)" }}>
          开启课程模式 (批量重复)
        </span>
        <button
          onClick={() => onToggle(!isCourseMode)}
          style={{
            width: 44,
            height: 24,
            borderRadius: 12,
            border: "none",
            cursor: "pointer",
            backgroundColor: isCourseMode ? "#02695B" : "#ccc",
            position: "relative",
            transition: "background-color 0.2s",
          }}
        >
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: "50%",
              backgroundColor: "white",
              position: "absolute",
              top: 2,
              left: isCourseMode ? 22 : 2,
              transition: "left 0.2s",
            }}
          />
        </button>
      </div>

      {isCourseMode && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 12 }}>
          {/* Repeat type buttons */}
          <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7 }}>
            重复周期
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {REPEAT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onRepeatTypeChange(opt.value)}
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: `1px solid ${repeatType === opt.value ? "#02695B" : "#ccc"}`,
                  backgroundColor: repeatType === opt.value ? "#02695B" : "transparent",
                  color: repeatType === opt.value ? "white" : "var(--tf-text)",
                  cursor: "pointer",
                  fontSize: 13,
                  transition: "all 0.15s",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Week range */}
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7, marginBottom: 4 }}>
                起始周
              </div>
              <input
                type="number"
                value={startWeek}
                onChange={(e) => onStartWeekChange(e.target.value)}
                min={1}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid #ccc",
                  fontSize: 14,
                  backgroundColor: "transparent",
                  color: "var(--tf-text)",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7, marginBottom: 4 }}>
                结束周
              </div>
              <input
                type="number"
                value={endWeek}
                onChange={(e) => onEndWeekChange(e.target.value)}
                min={1}
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid #ccc",
                  fontSize: 14,
                  backgroundColor: "transparent",
                  color: "var(--tf-text)",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
