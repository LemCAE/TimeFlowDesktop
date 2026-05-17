use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Task {
    #[serde(default)]
    pub id: i64,
    pub name: String,
    pub description: String,
    pub color: i64,
    pub duration_minutes: i32,
    pub start_time: i64,
    pub is_fixed: bool,
    pub repeat_group_id: Option<String>,
    #[serde(default)]
    pub repeat_type: i32,
    #[serde(default = "default_one")]
    pub start_week: i32,
    #[serde(default = "default_sixteen")]
    pub end_week: i32,
    #[serde(default)]
    pub is_modified_child: bool,
}

fn default_one() -> i32 { 1 }
fn default_sixteen() -> i32 { 16 }

impl Task {
    pub fn end_time(&self) -> i64 {
        self.start_time + (self.duration_minutes as i64) * 60_000
    }

    pub fn end_time_with_buffer(&self) -> i64 {
        self.start_time + ((self.duration_minutes + 5) as i64) * 60_000
    }
}
