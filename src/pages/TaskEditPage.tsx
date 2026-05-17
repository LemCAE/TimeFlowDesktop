import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { X, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import ColorPicker from "../components/task/ColorPicker";
import CourseModePanel from "../components/task/CourseModePanel";
import { MORANDI_PALETTE } from "../lib/constants";
import type { CreateTaskPayload } from "../lib/types";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

// Styled select that follows theme
function ThemedSelect({ value, onChange, options }: {
  value: number;
  onChange: (v: number) => void;
  options: number[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", flex: 1 }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          padding: "6px 8px",
          borderRadius: 8,
          border: "1px solid #ccc",
          fontSize: 18,
          fontWeight: 700,
          color: "#3FCEBB",
          backgroundColor: "var(--tf-card-bg)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <span>{String(value).padStart(2, "0")}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            zIndex: 50,
            maxHeight: 160,
            overflowY: "auto",
            backgroundColor: "var(--tf-card-bg)",
            border: "1px solid var(--tf-card-border)",
            borderRadius: 8,
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }}
        >
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => { onChange(opt); setOpen(false); }}
              style={{
                display: "block",
                width: "100%",
                padding: "6px 8px",
                border: "none",
                background: opt === value ? "var(--tf-primary)" : "transparent",
                color: opt === value ? "white" : "var(--tf-text)",
                cursor: "pointer",
                fontSize: 14,
                textAlign: "center",
              }}
            >
              {String(opt).padStart(2, "0")}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TaskEditPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const isEditing = !!taskId;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState(MORANDI_PALETTE[0]);
  const [durationStr, setDurationStr] = useState("45");
  const [isFixed, setIsFixed] = useState(false);

  const now = new Date();
  const [startHour, setStartHour] = useState(now.getHours());
  const [startMinute, setStartMinute] = useState(now.getMinutes());
  const [endHour, setEndHour] = useState((now.getHours() + 1) % 24);
  const [endMinute, setEndMinute] = useState(now.getMinutes());
  const [lastEdited, setLastEdited] = useState<"duration" | "end">("duration");

  const [isCourseMode, setIsCourseMode] = useState(false);
  const [repeatType, setRepeatType] = useState(1);
  const [startWeek, setStartWeek] = useState("1");
  const [endWeek, setEndWeek] = useState("16");
  const [loading, setLoading] = useState(false);

  // Load existing task
  useEffect(() => {
    if (!taskId) return;
    (async () => {
      try {
        const { getTaskById } = await import("../lib/tauri-api");
        const task = await getTaskById(Number(taskId));
        if (task) {
          setName(task.name);
          setDescription(task.description);
          setSelectedColor(task.color);
          setDurationStr(String(task.duration_minutes));
          setIsFixed(task.is_fixed);
          const sd = new Date(task.start_time);
          setStartHour(sd.getHours());
          setStartMinute(sd.getMinutes());
          const ed = new Date(task.start_time + task.duration_minutes * 60000);
          setEndHour(ed.getHours());
          setEndMinute(ed.getMinutes());
          if (task.repeat_group_id) {
            setIsCourseMode(true);
            setRepeatType(task.repeat_type);
            setStartWeek(String(task.start_week));
            setEndWeek(String(task.end_week));
          }
        }
      } catch { /* */ }
    })();
  }, [taskId]);

  // Sync: duration changes → update end time
  useEffect(() => {
    if (lastEdited !== "duration") return;
    const d = Number(durationStr) || 0;
    const totalMin = startHour * 60 + startMinute + d;
    setEndHour(Math.floor((totalMin / 60) % 24));
    setEndMinute(totalMin % 60);
  }, [durationStr, startHour, startMinute, lastEdited]);

  // Sync: end time changes → update duration
  useEffect(() => {
    if (lastEdited !== "end") return;
    const startTotal = startHour * 60 + startMinute;
    let endTotal = endHour * 60 + endMinute;
    if (endTotal < startTotal) endTotal += 24 * 60; //跨天
    setDurationStr(String(endTotal - startTotal));
  }, [endHour, endMinute, startHour, startMinute, lastEdited]);

  const derivedEndDisplay = useMemo(() => {
    const d = Number(durationStr) || 0;
    const totalMin = startHour * 60 + startMinute + d;
    const h = Math.floor((totalMin / 60) % 24);
    const m = totalMin % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }, [startHour, startMinute, durationStr]);

  const handleSave = useCallback(async () => {
    if (!name.trim()) { toast.error("请输入任务名称"); return; }
    const durationInt = Number(durationStr) || 30;
    const t = new Date();
    const taskDate = new Date(t.getFullYear(), t.getMonth(), t.getDate(), startHour, startMinute, 0, 0);
    const payload: CreateTaskPayload = {
      name: name.trim(), description, color: selectedColor,
      duration_minutes: durationInt, start_time: taskDate.getTime(),
      is_fixed: isCourseMode ? true : isFixed,
      repeat_group_id: null, repeat_type: isCourseMode ? repeatType : 0,
      start_week: isCourseMode ? Number(startWeek) : 1,
      end_week: isCourseMode ? Number(endWeek) : 16,
    };
    setLoading(true);
    try {
      if (isEditing) {
        const { updateTaskWithScheduling } = await import("../lib/tauri-api");
        await updateTaskWithScheduling({
          id: Number(taskId), name: payload.name, description: payload.description,
          color: payload.color, duration_minutes: payload.duration_minutes,
          start_time: payload.start_time, is_fixed: payload.is_fixed,
          repeat_group_id: null,
          repeat_type: isCourseMode ? repeatType : 0,
          start_week: isCourseMode ? Number(startWeek) : 1,
          end_week: isCourseMode ? Number(endWeek) : 16,
          is_modified_child: false,
        });
        toast.success("任务已更新");
      } else {
        const { addTaskWithScheduling } = await import("../lib/tauri-api");
        await addTaskWithScheduling(payload);
        toast.success("任务已添加");
      }
      navigate("/");
    } catch (err) { toast.error(String(err)); }
    finally { setLoading(false); }
  }, [name, description, selectedColor, durationStr, isFixed, startHour, startMinute, isCourseMode, repeatType, startWeek, endWeek, isEditing, taskId, navigate]);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 16px 8px" }}>
  <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--tf-text)", padding: 8 }}>
          <X size={24} />
        </button>
        <div style={{ fontSize: 18, fontWeight: 600, color: "var(--tf-text)" }}>TimeFlow</div>
        <button onClick={handleSave} disabled={loading}
          style={{ padding: "8px 20px", borderRadius: 8, border: "none", backgroundColor: "#02695B", color: "white", cursor: loading ? "not-allowed" : "pointer", fontSize: 14, opacity: loading ? 0.6 : 1 }}>
          {loading ? "保存中..." : "保存"}
        </button>
      </div>

      {/* Form */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 80px" }}>
        {/* Task name */}
        <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7, marginBottom: 4 }}>任务名</div>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="输入任务名称"
          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ccc", fontSize: 14, backgroundColor: "transparent", color: "var(--tf-text)", boxSizing: "border-box" }} />

        <div style={{ height: 16 }} />

        {/* Time row */}
        <div style={{ display: "flex", gap: 12 }}>
          {/* Start time */}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7, marginBottom: 4 }}>开始时间</div>
            <div style={{ display: "flex", gap: 4 }}>
              <ThemedSelect value={startHour} onChange={setStartHour} options={HOURS} />
              <span style={{ fontSize: 18, color: "var(--tf-text)", paddingTop: 4 }}>:</span>
              <ThemedSelect value={startMinute} onChange={setStartMinute} options={MINUTES} />
            </div>
          </div>
          {/* End time */}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7, marginBottom: 4 }}>结束时间</div>
            <div style={{ display: "flex", gap: 4 }}>
              <ThemedSelect
                value={endHour}
                onChange={(v) => { setEndHour(v); setLastEdited("end"); }}
                options={HOURS}
              />
              <span style={{ fontSize: 18, color: "var(--tf-text)", paddingTop: 4 }}>:</span>
              <ThemedSelect
                value={endMinute}
                onChange={(v) => { setEndMinute(v); setLastEdited("end"); }}
                options={MINUTES}
              />
            </div>
          </div>
        </div>

        <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.5, marginTop: 4, textAlign: "right" }}>
          联动: {derivedEndDisplay} · {durationStr}分钟
        </div>

        <div style={{ height: 16 }} />

        {/* Duration */}
        <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7, marginBottom: 4 }}>持续时间 (分钟)</div>
        <input type="number" value={durationStr}
          onChange={(e) => { setDurationStr(e.target.value); setLastEdited("duration"); }}
          min={1} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ccc", fontSize: 14, backgroundColor: "transparent", color: "var(--tf-text)", boxSizing: "border-box" }} />

        <div style={{ height: 24 }} />

        <CourseModePanel isCourseMode={isCourseMode} onToggle={setIsCourseMode}
          repeatType={repeatType} onRepeatTypeChange={setRepeatType}
          startWeek={startWeek} onStartWeekChange={setStartWeek}
          endWeek={endWeek} onEndWeekChange={setEndWeek} />

        <div style={{ height: 24 }} />

        {/* Fixed/Dynamic */}
        <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7, marginBottom: 8 }}>任务属性</div>
        <div style={{ display: "flex", gap: 8 }}>
          {[{ value: false, label: "动态" }, { value: true, label: "固定" }].map((opt) => (
            <button key={String(opt.value)} onClick={() => setIsFixed(opt.value)}
              style={{
                flex: 1, padding: "10px", borderRadius: 8,
                border: `1px solid ${isFixed === opt.value ? "#02695B" : "#ccc"}`,
                backgroundColor: isFixed === opt.value ? "#02695B" : "transparent",
                color: isFixed === opt.value ? "white" : "var(--tf-text)",
                cursor: "pointer", fontSize: 14,
              }}>
              {opt.label}
            </button>
          ))}
        </div>

        <div style={{ height: 24 }} />

        {/* Description */}
        <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7, marginBottom: 4 }}>备注详情</div>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="添加备注..." rows={3}
          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ccc", fontSize: 14, backgroundColor: "transparent", color: "var(--tf-text)", resize: "vertical", boxSizing: "border-box" }} />

        <div style={{ height: 24 }} />

        <div style={{ fontSize: 13, color: "var(--tf-text)", opacity: 0.7, marginBottom: 4 }}>配色方案</div>
        <ColorPicker selectedColor={selectedColor} onSelect={setSelectedColor} />
      </div>
    </div>
  );
}
