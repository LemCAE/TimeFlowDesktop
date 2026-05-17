import { create } from "zustand";
import type { Task, CreateTaskPayload } from "../lib/types";

interface TaskStore {
  tasks: Task[];
  loading: boolean;

  fetchAllTasks: () => Promise<void>;
  fetchTasksByDate: (dateMillis: number) => Promise<Task[]>;
  addTask: (payload: CreateTaskPayload) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  addCourseTasks: (base: CreateTaskPayload, startWeek: number, endWeek: number, repeatType: number) => Promise<void>;
  deleteRepeatGroup: (groupId: string) => Promise<void>;
  checkConflict: (task: CreateTaskPayload) => Promise<boolean>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  loading: false,

  fetchAllTasks: async () => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const tasks = await invoke<Task[]>("get_all_tasks");
      set({ tasks, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  fetchTasksByDate: async (dateMillis: number) => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      return await invoke<Task[]>("get_tasks_by_date", { dateMillis });
    } catch {
      return [];
    }
  },

  addTask: async (payload: CreateTaskPayload) => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      await invoke("add_task_with_scheduling", { task: payload });
      await get().fetchAllTasks();
    } catch (e) {
      throw e;
    }
  },

  updateTask: async (task: Task) => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      await invoke("update_task_with_scheduling", { task });
      await get().fetchAllTasks();
    } catch (e) {
      throw e;
    }
  },

  deleteTask: async (id: number) => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      await invoke("delete_task", { id });
      await get().fetchAllTasks();
    } catch (e) {
      throw e;
    }
  },

  addCourseTasks: async (base, startWeek, endWeek, repeatType) => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const settingsStore = await import("../stores/useSettingsStore");
      const termStart = settingsStore.useSettingsStore.getState().settings.term_start_date ?? Date.now();
      await invoke("create_course_tasks", { baseTask: base, startWeek, endWeek, repeatType, termStartDate: termStart });
      await get().fetchAllTasks();
    } catch (e) {
      throw e;
    }
  },

  deleteRepeatGroup: async (groupId: string) => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      await invoke("delete_repeat_group", { groupId });
      await get().fetchAllTasks();
    } catch (e) {
      throw e;
    }
  },

  checkConflict: async (task: CreateTaskPayload) => {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      return await invoke<boolean>("check_conflict", { task });
    } catch {
      return false;
    }
  },
}));
