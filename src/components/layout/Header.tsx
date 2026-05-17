import { useNavigate } from "react-router-dom";
import { Settings, ChevronLeft, ChevronRight } from "lucide-react";
import { useSettingsStore } from "../../stores/useSettingsStore";
import { useClockStore } from "../../stores/useClockStore";
import { useDateStore } from "../../stores/useDateStore";
import { formatDateHeader, getWeekString, formatTime } from "../../lib/date-utils";

export default function Header() {
  const navigate = useNavigate();
  const settings = useSettingsStore((s) => s.settings);
  const currentTime = useClockStore((s) => s.currentTime);
  const { selectedDate, setSelectedDate, goToToday } = useDateStore();

  const weekString = getWeekString(selectedDate, settings.term_start_date);

  const goPrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  };

  const goNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 26px 8px",
      }}
    >
      {/* Left: date info */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          onClick={goPrevDay}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "var(--tf-text)" }}
        >
          <ChevronLeft size={20} />
        </button>

        <div>
          <div
            onClick={goToToday}
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: "var(--tf-text)",
              cursor: "pointer",
            }}
          >
            TimeFlow
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 14,
              color: "var(--tf-text)",
              opacity: 0.7,
            }}
          >
            <span>{formatDateHeader(selectedDate)}</span>
            {settings.show_week_number && weekString && (
              <span style={{ opacity: 0.5 }}>{weekString}</span>
            )}
            {settings.show_real_time && (
              <span style={{ color: "#02695B", fontWeight: 500 }}>
                {formatTime(currentTime)}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={goNextDay}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "var(--tf-text)" }}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Right: settings */}
      <button
        onClick={() => navigate("/settings")}
        style={{ background: "none", border: "none", cursor: "pointer", padding: 8, color: "var(--tf-text)" }}
      >
        <Settings size={24} />
      </button>
    </div>
  );
}
