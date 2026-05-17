import { invoke } from "@tauri-apps/api/core";
import type { Task, UserSettings, CreateTaskPayload } from "./types";

// --- Tasks ---
export const getAllTasks = () => invoke<Task[]>("get_all_tasks");
export const getTasksByDate = (dateMillis: number) => invoke<Task[]>("get_tasks_by_date", { dateMillis });
export const getTaskById = (id: number) => invoke<Task | null>("get_task_by_id", { id });
export const createTask = (task: Task) => invoke<Task>("create_task", { task });
export const updateTask = (task: Task) => invoke<void>("update_task", { task });
export const deleteTask = (id: number) => invoke<void>("delete_task", { id });

// --- Batch ---
export const createCourseTasks = (
  baseTask: CreateTaskPayload,
  startWeek: number,
  endWeek: number,
  repeatType: number,
  termStartDate: number
) => invoke<Task[]>("create_course_tasks", { baseTask, startWeek, endWeek, repeatType, termStartDate });

export const deleteRepeatGroup = (groupId: string) => invoke<void>("delete_repeat_group", { groupId });

// --- Scheduling ---
export const addTaskWithScheduling = (task: CreateTaskPayload) =>
  invoke<Task[]>("add_task_with_scheduling", { task });

export const updateTaskWithScheduling = (task: Task) =>
  invoke<Task[]>("update_task_with_scheduling", { task });

export const checkConflict = (task: CreateTaskPayload) =>
  invoke<boolean>("check_conflict", { task });

// --- Settings ---
export const getSettings = () => invoke<UserSettings>("get_settings");
export const saveSetting = (key: string, value: string) => invoke<void>("save_setting", { key, value });
