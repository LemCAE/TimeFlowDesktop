use tauri::State;
use crate::db::connection::DbPool;
use crate::models::task::Task;
use crate::scheduling::adjuster;
use crate::commands::task_commands;

/// Add a single task and trigger auto-scheduling for its day.
#[tauri::command]
pub fn add_task_with_scheduling(db: State<'_, DbPool>, task: Task) -> Result<Vec<Task>, String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    let day_start = task.start_time - task.start_time % 86400000;
    let day_end = day_start + 86400000;

    let existing = task_commands::get_tasks_by_date_internal(&conn, day_start, day_end)?;
    if adjuster::has_fixed_conflict(&task, &existing) {
        return Err("任务时间与现有固定任务冲突".to_string());
    }

    task_commands::insert_task_internal(&conn, &task)?;

    let mut all_day = task_commands::get_tasks_by_date_internal(&conn, day_start, day_end)?;
    let adjusted = adjuster::adjust_dynamic_tasks(&mut all_day);

    for t in &adjusted {
        conn.execute(
            "UPDATE task_table SET start_time=?1 WHERE id=?2",
            rusqlite::params![t.start_time, t.id],
        )
        .map_err(|e| e.to_string())?;
    }

    Ok(adjusted)
}

/// Update a task and re-schedule its day.
#[tauri::command]
pub fn update_task_with_scheduling(db: State<'_, DbPool>, task: Task) -> Result<Vec<Task>, String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    let day_start = task.start_time - task.start_time % 86400000;
    let day_end = day_start + 86400000;

    // Exclude self for conflict check
    let existing = task_commands::get_tasks_by_date_excluding(&conn, day_start, day_end, task.id)?;
    if adjuster::has_fixed_conflict(&task, &existing) {
        return Err("任务时间与现有固定任务冲突".to_string());
    }

    conn.execute(
        "UPDATE task_table SET name=?1, description=?2, color=?3, duration_minutes=?4, start_time=?5, is_fixed=?6, repeat_group_id=?7, repeat_type=?8, start_week=?9, end_week=?10, is_modified_child=?11 WHERE id=?12",
        rusqlite::params![
            task.name, task.description, task.color, task.duration_minutes, task.start_time,
            task.is_fixed as i32, task.repeat_group_id, task.repeat_type, task.start_week, task.end_week,
            task.is_modified_child as i32, task.id
        ],
    )
    .map_err(|e| e.to_string())?;

    let mut all_day = task_commands::get_tasks_by_date_internal(&conn, day_start, day_end)?;
    let adjusted = adjuster::adjust_dynamic_tasks(&mut all_day);

    for t in &adjusted {
        conn.execute(
            "UPDATE task_table SET start_time=?1 WHERE id=?2",
            rusqlite::params![t.start_time, t.id],
        )
        .map_err(|e| e.to_string())?;
    }

    Ok(adjusted)
}

/// Check if a task conflicts with any fixed task (without saving).
#[tauri::command]
pub fn check_conflict(db: State<'_, DbPool>, task: Task) -> Result<bool, String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    let day_start = task.start_time - task.start_time % 86400000;
    let day_end = day_start + 86400000;
    let existing = task_commands::get_tasks_by_date_internal(&conn, day_start, day_end)?;
    Ok(adjuster::has_fixed_conflict(&task, &existing))
}
