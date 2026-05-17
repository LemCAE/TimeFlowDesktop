use r2d2::Pool;
use r2d2_sqlite::SqliteConnectionManager;
use std::path::Path;

pub type DbPool = Pool<SqliteConnectionManager>;

pub fn init_pool(app_data_dir: &Path) -> DbPool {
    std::fs::create_dir_all(app_data_dir).expect("Failed to create app data dir");
    let db_path = app_data_dir.join("timeflow.db");

    let manager = SqliteConnectionManager::file(db_path);
    let pool = Pool::builder()
        .max_size(4)
        .build(manager)
        .expect("Failed to create DB pool");

    // Run migrations
    let conn = pool.get().expect("Failed to get DB connection");
    conn.execute_batch(super::schema::CREATE_TABLES)
        .expect("Failed to run DB migrations");

    pool
}
