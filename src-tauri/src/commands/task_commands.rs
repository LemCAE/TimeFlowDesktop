use tauri::State;
use crate::db::connection::DbPool;
use crate::models::task::Task;

fn row_to_task(row: &rusqlite::Row) -> rusqlite::Result<Task> {
    Ok(Task {
        id: row.get(0)?,
        name: row.get(1)?,
        description: row.get(2)?,
        color: row.get(3)?,
        duration_minutes: row.get(4)?,
        start_time: row.get(5)?,
        is_fixed: row.get::<_, i32>(6)? != 0,
        repeat_group_id: row.get(7)?,
        repeat_type: row.get(8)?,
        start_week: row.get(9)?,
        end_week: row.get(10)?,
        is_modified_child: row.get::<_, i32>(11)? != 0,
    })
}

fn collect_tasks(conn: &rusqlite::Connection, sql: &str, params: &[&dyn rusqlite::types::ToSql]) -> Result<Vec<Task>, String> {
    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let tasks = stmt
        .query_map(params, |row| row_to_task(row))
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect::<Vec<Task>>();
    Ok(tasks)
}

#[tauri::command]
pub fn get_all_tasks(db: State<'_, DbPool>) -> Result<Vec<Task>, String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    let sql = "SELECT id, name, description, color, duration_minutes, start_time, is_fixed, repeat_group_id, repeat_type, start_week, end_week, is_modified_child FROM task_table ORDER BY start_time ASC";
    collect_tasks(&conn, sql, &[])
}

#[tauri::command]
pub fn get_tasks_by_date(db: State<'_, DbPool>, date_millis: i64) -> Result<Vec<Task>, String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    let day_start = date_millis - date_millis % 86400000;
    let day_end = day_start + 86400000;
    let sql = "SELECT id, name, description, color, duration_minutes, start_time, is_fixed, repeat_group_id, repeat_type, start_week, end_week, is_modified_child FROM task_table WHERE start_time >= ?1 AND start_time < ?2 ORDER BY start_time ASC";
    collect_tasks(&conn, sql, &[&day_start, &day_end])
}

#[tauri::command]
pub fn get_task_by_id(db: State<'_, DbPool>, id: i64) -> Result<Option<Task>, String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare("SELECT id, name, description, color, duration_minutes, start_time, is_fixed, repeat_group_id, repeat_type, start_week, end_week, is_modified_child FROM task_table WHERE id = ?1")
        .map_err(|e| e.to_string())?;
    let mut rows = stmt.query([id]).map_err(|e| e.to_string())?;
    match rows.next().map_err(|e| e.to_string())? {
        Some(row) => Ok(Some(row_to_task(&row).map_err(|e| e.to_string())?)),
        None => Ok(None),
    }
}

/// Internal: query tasks in a time range
pub fn get_tasks_by_date_internal(conn: &rusqlite::Connection, day_start: i64, day_end: i64) -> Result<Vec<Task>, String> {
    let sql = "SELECT id, name, description, color, duration_minutes, start_time, is_fixed, repeat_group_id, repeat_type, start_week, end_week, is_modified_child FROM task_table WHERE start_time >= ?1 AND start_time < ?2 ORDER BY start_time ASC";
    collect_tasks(conn, sql, &[&day_start, &day_end])
}

/// Internal: query tasks excluding a specific ID
pub fn get_tasks_by_date_excluding(conn: &rusqlite::Connection, day_start: i64, day_end: i64, exclude_id: i64) -> Result<Vec<Task>, String> {
    let sql = "SELECT id, name, description, color, duration_minutes, start_time, is_fixed, repeat_group_id, repeat_type, start_week, end_week, is_modified_child FROM task_table WHERE start_time >= ?1 AND start_time < ?2 AND id != ?3 ORDER BY start_time ASC";
    collect_tasks(conn, sql, &[&day_start, &day_end, &exclude_id])
}

/// Internal: insert a task row and return new ID
pub fn insert_task_internal(conn: &rusqlite::Connection, task: &Task) -> Result<i64, String> {
    conn.execute(
        "INSERT INTO task_table (name, description, color, duration_minutes, start_time, is_fixed, repeat_group_id, repeat_type, start_week, end_week, is_modified_child) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
        rusqlite::params![
            task.name, task.description, task.color, task.duration_minutes, task.start_time,
            task.is_fixed as i32, task.repeat_group_id, task.repeat_type, task.start_week, task.end_week,
            task.is_modified_child as i32
        ],
    )
    .map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn create_task(db: State<'_, DbPool>, task: Task) -> Result<Task, String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    let id = insert_task_internal(&conn, &task)?;
    let mut task = task;
    task.id = id;
    Ok(task)
}

#[tauri::command]
pub fn update_task(db: State<'_, DbPool>, task: Task) -> Result<(), String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE task_table SET name=?1, description=?2, color=?3, duration_minutes=?4, start_time=?5, is_fixed=?6, repeat_group_id=?7, repeat_type=?8, start_week=?9, end_week=?10, is_modified_child=?11 WHERE id=?12",
        rusqlite::params![
            task.name, task.description, task.color, task.duration_minutes, task.start_time,
            task.is_fixed as i32, task.repeat_group_id, task.repeat_type, task.start_week, task.end_week,
            task.is_modified_child as i32, task.id
        ],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_task(db: State<'_, DbPool>, id: i64) -> Result<(), String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM task_table WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_repeat_group(db: State<'_, DbPool>, group_id: String) -> Result<(), String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM task_table WHERE repeat_group_id = ?1", [group_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn create_course_tasks(
    db: State<'_, DbPool>,
    base_task: Task,
    start_week: i32,
    end_week: i32,
    repeat_type: i32,
    _term_start_date: i64,
) -> Result<Vec<Task>, String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    let group_id = uuid::Uuid::new_v4().to_string();
    let mut created = Vec::new();

    for week in start_week..=end_week {
        if repeat_type == 2 && week % 2 == 0 { continue; }
        if repeat_type == 3 && week % 2 != 0 { continue; }

        let week_offset = (week - 1) as i64 * 7 * 24 * 60 * 60 * 1000;
        let mut task = base_task.clone();
        task.id = 0;
        task.start_time = base_task.start_time + week_offset;
        task.repeat_group_id = Some(group_id.clone());
        task.repeat_type = repeat_type;

        let id = insert_task_internal(&conn, &task)?;
        task.id = id;
        created.push(task);
    }

    Ok(created)
}
