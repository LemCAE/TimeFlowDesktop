pub const CREATE_TABLES: &str = "
CREATE TABLE IF NOT EXISTS task_table (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    description     TEXT NOT NULL DEFAULT '',
    color           INTEGER NOT NULL,
    duration_minutes INTEGER NOT NULL,
    start_time      INTEGER NOT NULL,
    is_fixed        INTEGER NOT NULL DEFAULT 0,
    repeat_group_id TEXT,
    repeat_type     INTEGER NOT NULL DEFAULT 0,
    start_week      INTEGER NOT NULL DEFAULT 1,
    end_week        INTEGER NOT NULL DEFAULT 16,
    is_modified_child INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_task_start_time ON task_table(start_time);
CREATE INDEX IF NOT EXISTS idx_task_repeat_group ON task_table(repeat_group_id);

CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
";
