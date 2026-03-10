use tauri::State;
use crate::Database;
use crate::database::dao::skills::Skill;

#[tauri::command]
pub fn get_skills(db: State<Database>) -> Result<Vec<Skill>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::skills::get_all(&conn).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_skill(db: State<Database>, data: Skill) -> Result<Skill, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::skills::insert(&conn, &data).map_err(|e| e.to_string())?;
    Ok(data)
}

#[tauri::command]
pub fn update_skill(db: State<Database>, id: String, data: Skill) -> Result<Skill, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::skills::update(&conn, &data).map_err(|e| e.to_string())?;
    Ok(data)
}

#[tauri::command]
pub fn delete_skill(db: State<Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::skills::delete(&conn, &id).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn sync_skills_to_tools(_db: State<Database>) -> Result<(), String> {
    // TODO: implement skills sync to individual tool directories
    Ok(())
}
