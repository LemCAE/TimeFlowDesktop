import { useNavigate } from "react-router-dom";
import type { Task } from "../../lib/types";
import { taskEndTime } from "../../lib/types";
import { colorIntToHex, formatTime } from "../../lib/date-utils";
import { useClockStore } from "../../stores/useClockStore";
import { useDateStore } from "../../stores/useDateStore";

interface Props {
  task: Task;
}

export default function TaskCard({ task }: Props) {
  const navigate = useNavigate();
  const currentTime = useClockStore((s) => s.currentTime);
  const { selectedDate } = useDateStore();

  const isToday =
    selectedDate.toDateString() === new Date().toDateString();
  const isCurrentTask =
    isToday && currentTime >= task.start_time && currentTime < taskEndTime(task);

  return (
    <div
      onClick={() => navigate(`/detail/${task.id}`)}
      style={{
        display: "flex",
        borderRadius: 12,
        overflow: "hidden",
        cursor: "pointer",
        backgroundColor: isCurrentTask
          ? `${colorIntToHex(task.color)}4D` // 30% opacity
          : "var(--tf-card-bg)",
        border: isCurrentTask
          ? `1px solid ${colorIntToHex(task.color)}A6` // 65% opacity
          : `1px solid var(--tf-card-border)`,
        transition: "box-shadow 0.15s",
      }}
    >
      {/* Left color bar */}
      <div
        style={{
          width: 6,
          flexShrink: 0,
          backgroundColor: colorIntToHex(task.color),
        }}
      />

      {/* Content */}
      <div style={{ padding: "12px 16px", flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontWeight: 600,
            fontSize: 15,
            color: "var(--tf-text)",
            marginBottom: 4,
          }}
        >
          {task.name}
        </div>
        <div
          style={{
            fontSize: 13,
            color: "var(--tf-text)",
            opacity: 0.6,
          }}
        >
          {formatTime(task.start_time)} - {formatTime(taskEndTime(task))} ·{" "}
          {task.duration_minutes}分钟
        </div>
        {task.description && (
          <div
            style={{
              fontSize: 13,
              color: "var(--tf-text)",
              opacity: 0.5,
              marginTop: 4,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {task.description}
          </div>
        )}
      </div>
    </div>
  );
}
