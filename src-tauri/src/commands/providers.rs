use tauri::State;
use crate::Database;
use crate::database::dao::providers::Provider;
use crate::services::provider_sync;

#[tauri::command]
pub fn get_providers(db: State<Database>) -> Result<Vec<Provider>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::providers::get_all(&conn).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_provider(db: State<Database>, data: Provider) -> Result<Provider, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::providers::insert(&conn, &data).map_err(|e| e.to_string())?;
    Ok(data)
}

#[tauri::command]
pub fn update_provider(db: State<Database>, id: String, data: Provider) -> Result<Provider, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::providers::update(&conn, &data).map_err(|e| e.to_string())?;
    Ok(data)
}

#[tauri::command]
pub fn delete_provider(db: State<Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::providers::delete(&conn, &id).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn activate_provider(db: State<Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::providers::activate(&conn, &id).map_err(|e| e.to_string())?;
    // Sync to tools
    if let Ok(Some(provider)) = crate::database::dao::providers::get_active(&conn) {
        let _ = provider_sync::sync_active_provider(&provider);
    }
    Ok(())
}
