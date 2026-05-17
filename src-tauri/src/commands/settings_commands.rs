use tauri::State;
use crate::db::connection::DbPool;
use crate::models::settings::UserSettings;

fn strip_json_quotes(s: &str) -> &str {
    let s = s.trim();
    if s.starts_with('"') && s.ends_with('"') && s.len() >= 2 {
        &s[1..s.len() - 1]
    } else {
        s
    }
}

#[tauri::command]
pub fn get_settings(db: State<'_, DbPool>) -> Result<UserSettings, String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare("SELECT key, value FROM settings")
        .map_err(|e| e.to_string())?;

    let mut settings = UserSettings::default();

    let rows = stmt
        .query_map([], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?))
        })
        .map_err(|e| e.to_string())?;

    for row in rows {
        let (key, value) = row.map_err(|e| e.to_string())?;
        match key.as_str() {
            "is_dark_mode" => settings.is_dark_mode = value == "true",
            "bg_type" => settings.bg_type = strip_json_quotes(&value).to_string(),
            "bg_path" => {
                let cleaned = strip_json_quotes(&value);
                if !cleaned.is_empty() && cleaned != "null" {
                    settings.bg_path = Some(cleaned.to_string());
                }
            }
            "mask_opacity" => {
                if let Ok(v) = value.parse::<f32>() {
                    settings.mask_opacity = v;
                }
            }
            "is_black_mask" => settings.is_black_mask = value == "true",
            "default_start_hour" => {
                if let Ok(v) = value.parse::<i32>() {
                    settings.default_start_hour = v;
                }
            }
            "show_real_time" => settings.show_real_time = value == "true",
            "show_week_number" => settings.show_week_number = value == "true",
            "term_start_date" => {
                if let Ok(v) = value.parse::<i64>() {
                    settings.term_start_date = Some(v);
                }
            }
            _ => {}
        }
    }

    Ok(settings)
}

#[tauri::command]
pub fn save_setting(db: State<'_, DbPool>, key: String, value: String) -> Result<(), String> {
    let conn = db.get().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        rusqlite::params![key, value],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

fn mime_from_path(path: &str) -> &str {
    let lower = path.to_lowercase();
    if lower.ends_with(".png") { "image/png" }
    else if lower.ends_with(".jpg") || lower.ends_with(".jpeg") { "image/jpeg" }
    else if lower.ends_with(".gif") { "image/gif" }
    else if lower.ends_with(".bmp") { "image/bmp" }
    else if lower.ends_with(".webp") { "image/webp" }
    else { "image/png" }
}

#[tauri::command]
pub fn read_image_file(path: String) -> Result<String, String> {
    let data = std::fs::read(&path).map_err(|e| format!("读取图片失败: {}", e))?;
    let mime = mime_from_path(&path);
    use base64::Engine;
    let b64 = base64::engine::general_purpose::STANDARD.encode(&data);
    Ok(format!("data:{};base64,{}", mime, b64))
}
