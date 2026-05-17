import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Header from "../components/layout/Header";
import TimelineBar from "../components/timeline/TimelineBar";
import TaskCardList from "../components/task/TaskCardList";
import { useDateStore } from "../stores/useDateStore";
import { getDayStartMillis } from "../lib/date-utils";
import type { Task } from "../lib/types";

export default function MainPage() {
  const navigate = useNavigate();
  const { selectedDate } = useDateStore();
  const [tasks, setTasks] = useState<Task[]>([]);

  const loadTasks = useCallback(async () => {
    try {
      const { getTasksByDate } = await import("../lib/tauri-api");
      const dayStart = getDayStartMillis(selectedDate.getTime());
      const result = await getTasksByDate(dayStart);
      setTasks(result);
    } catch {
      // Backend not available in dev
      setTasks([]);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "100vh" }}>
      <Header />

      {/* Timeline + Cards */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", paddingTop: 8 }}>
        <TimelineBar tasks={tasks} />
        <TaskCardList tasks={tasks} />
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate("/edit")}
        style={{
          position: "fixed",
          bottom: 32,
          right: 32,
          width: 56,
          height: 56,
          borderRadius: "50%",
          backgroundColor: "#02695B",
          color: "white",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
          zIndex: 10,
        }}
      >
        <Plus size={28} />
      </button>
    </div>
  );
}
