use crate::models::task::Task;

/// Sort tasks by start_time, then push dynamic tasks forward
/// to avoid overlapping with fixed tasks or previously adjusted tasks.
pub fn adjust_dynamic_tasks(tasks: &mut [Task]) -> Vec<Task> {
    tasks.sort_by_key(|t| t.start_time);
    let mut last_end: i64 = 0;
    let mut results = Vec::with_capacity(tasks.len());

    for task in tasks.iter() {
        if task.is_fixed {
            last_end = task.end_time_with_buffer();
            results.push(task.clone());
        } else if task.start_time < last_end {
            let mut adjusted = task.clone();
            adjusted.start_time = last_end;
            last_end = adjusted.end_time_with_buffer();
            results.push(adjusted);
        } else {
            last_end = task.end_time_with_buffer();
            results.push(task.clone());
        }
    }
    results
}

/// Check if a new task overlaps with any fixed task in the existing list.
pub fn has_fixed_conflict(new_task: &Task, existing: &[Task]) -> bool {
    let new_end = new_task.end_time();
    existing.iter().any(|t| {
        t.is_fixed
            && t.id != new_task.id
            && t.start_time.max(new_task.start_time)
                < (t.start_time + (t.duration_minutes as i64) * 60_000).min(new_end)
    })
}
