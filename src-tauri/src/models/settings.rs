use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserSettings {
    pub is_dark_mode: bool,
    pub bg_type: String,
    pub bg_path: Option<String>,
    pub mask_opacity: f32,
    pub is_black_mask: bool,
    pub default_start_hour: i32,
    pub show_real_time: bool,
    pub show_week_number: bool,
    pub term_start_date: Option<i64>,
}

impl Default for UserSettings {
    fn default() -> Self {
        Self {
            is_dark_mode: false,
            bg_type: "SOLID".to_string(),
            bg_path: None,
            mask_opacity: 0.3,
            is_black_mask: true,
            default_start_hour: 6,
            show_real_time: false,
            show_week_number: true,
            term_start_date: None,
        }
    }
}
