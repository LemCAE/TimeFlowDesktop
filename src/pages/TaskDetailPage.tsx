import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import type { Task } from "../lib/types";
import { taskEndTime } from "../lib/types";
import { colorIntToHex, formatTime } from "../lib/date-utils";

export default function TaskDetailPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!taskId) return;
    (async () => {
      try {
        const { getTaskById } = await import("../lib/tauri-api");
        const result = await getTaskById(Number(taskId));
        setTask(result);
      } catch {
        // backend not available
      } finally {
        setLoading(false);
      }
    })();
  }, [taskId]);

  const handleDelete = async () => {
    if (!task) return;
    try {
      const { deleteTask } = await import("../lib/tauri-api");
      await deleteTask(task.id);
      toast.success("任务已删除");
      navigate("/");
    } catch (err) {
      toast.error(String(err));
    }
  };

  if (loading) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--tf-text)" }}>
        加载中...
      </div>
    );
  }

  if (!task) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--tf-text)" }}>
        任务未找到
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 16px 8px",
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--tf-text)", padding: 8 }}
        >
          <ArrowLeft size={24} />
        </button>
        <div style={{ fontSize: 18, fontWeight: 600, color: "var(--tf-text)" }}>
          任务详情
        </div>
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--tf-text)", padding: 8 }}
          >
            <MoreVertical size={24} />
          </button>
          {menuOpen && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 40,
                backgroundColor: "var(--tf-card-bg)",
                border: "1px solid var(--tf-card-border)",
                borderRadius: 8,
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                zIndex: 10,
                minWidth: 120,
              }}
            >
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate(`/edit/${task.id}`);
                }}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px 16px",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  fontSize: 14,
                  color: "var(--tf-text)",
                  textAlign: "left",
                }}
              >
                编辑
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  if (window.confirm("确定删除此任务？")) {
                    handleDelete();
                  }
                }}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px 16px",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  fontSize: 14,
                  color: "red",
                  textAlign: "left",
                }}
              >
                删除
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
        {/* Color bar */}
        <div
          style={{
            width: 40,
            height: 4,
            borderRadius: 2,
            backgroundColor: colorIntToHex(task.color),
            marginBottom: 16,
          }}
        />

        {/* Title */}
        <h1
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: "var(--tf-text)",
            margin: 0,
            marginBottom: 32,
          }}
        >
          {task.name}
        </h1>

        {/* Info items */}
        <InfoItem label="预计时间" value={`${formatTime(task.start_time)} - ${formatTime(taskEndTime(task))}`} />
        <InfoItem label="备注详情" value={task.description || "无备注"} />
        <InfoItem label="任务属性" value={task.is_fixed ? "固定" : "动态"} />
        {task.repeat_group_id && (
          <>
            <InfoItem label="重复类型" value={task.repeat_type === 1 ? "每周" : task.repeat_type === 2 ? "单周" : "双周"} />
            <InfoItem label="周数范围" value={`第 ${task.start_week} - ${task.end_week} 周`} />
          </>
        )}
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ padding: "12px 0" }}>
      <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.6, marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 16, color: "var(--tf-text)" }}>{value}</div>
    </div>
  );
}
