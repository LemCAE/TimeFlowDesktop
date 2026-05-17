import { useClockStore } from "../../stores/useClockStore";
import { useDateStore } from "../../stores/useDateStore";
import type { Task } from "../../lib/types";
import { colorIntToHex, formatTime } from "../../lib/date-utils";

interface Props {
  tasks: Task[];
}

/** Simplified timeline: shows a time column and red current-time marker inline */
export default function TimelineBar({ tasks }: Props) {
  const currentTime = useClockStore((s) => s.currentTime);
  const { selectedDate } = useDateStore();

  const isToday = selectedDate.toDateString() === new Date().toDateString();

  // Sort tasks by start time
  const sorted = [...tasks].sort((a, b) => a.start_time - b.start_time);

  return (
    <div style={{ width: 72, flexShrink: 0, padding: "0 4px" }}>
      {/* Small time indicator for today */}
      {isToday && (
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: "var(--tf-text)",
            textAlign: "center",
            paddingBottom: 8,
            marginBottom: 8,
            opacity: 0.85,
          }}
        >
          {formatTime(currentTime)}
        </div>
      )}
      {/* Task time list */}
      {sorted.length === 0 && (
        <div style={{ textAlign: "center", fontSize: 11, color: "var(--tf-text)", opacity: 0.3, paddingTop: 20 }}>
          无
        </div>
      )}
      {sorted.map((t) => (
        <div
          key={t.id}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "4px 0",
            borderLeft: `3px solid ${colorIntToHex(t.color)}`,
            paddingLeft: 4,
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--tf-text)", lineHeight: 1.2 }}>
            {formatTime(t.start_time)}
          </span>
          <span style={{ fontSize: 10, color: "var(--tf-text)", opacity: 0.5 }}>
            {t.duration_minutes}分
          </span>
        </div>
      ))}
    </div>
  );
}
