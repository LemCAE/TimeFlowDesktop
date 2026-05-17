export enum AppBgType {
  SOLID = "SOLID",
  GRADIENT = "GRADIENT",
  IMAGE = "IMAGE",
}

export interface Task {
  id: number;
  name: string;
  description: string;
  color: number;
  duration_minutes: number;
  start_time: number;
  is_fixed: boolean;
  repeat_group_id: string | null;
  repeat_type: number;
  start_week: number;
  end_week: number;
  is_modified_child: boolean;
}

export function taskEndTime(task: Task): number {
  return task.start_time + task.duration_minutes * 60_000;
}

export function taskEndTimeWithBuffer(task: Task): number {
  return task.start_time + (task.duration_minutes + 5) * 60_000;
}

export interface CreateTaskPayload {
  name: string;
  description: string;
  color: number;
  duration_minutes: number;
  start_time: number;
  is_fixed: boolean;
  repeat_group_id?: string | null;
  repeat_type?: number;
  start_week?: number;
  end_week?: number;
}

export interface UserSettings {
  is_dark_mode: boolean;
  bg_type: AppBgType;
  bg_path: string | null;
  mask_opacity: number;
  is_black_mask: boolean;
  default_start_hour: number;
  show_real_time: boolean;
  show_week_number: boolean;
  term_start_date: number | null;
}
