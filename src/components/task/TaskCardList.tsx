import type { Task } from "../../lib/types";
import TaskCard from "./TaskCard";

interface Props {
  tasks: Task[];
}

export default function TaskCardList({ tasks }: Props) {
  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: "0 12px 80px",
      }}
    >
      {tasks.length === 0 && (
        <div
          style={{
            textAlign: "center",
            color: "var(--tf-text)",
            opacity: 0.3,
            padding: 40,
            fontSize: 14,
          }}
        >
          暂无任务
        </div>
      )}
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  );
}
