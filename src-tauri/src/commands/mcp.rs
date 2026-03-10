use tauri::State;
use crate::Database;
use crate::database::dao::mcp::McpServer;
use crate::services::mcp_sync;

#[tauri::command]
pub fn get_mcp_servers(db: State<Database>) -> Result<Vec<McpServer>, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::mcp::get_all(&conn).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_mcp_server(db: State<Database>, data: McpServer) -> Result<McpServer, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::mcp::insert(&conn, &data).map_err(|e| e.to_string())?;
    Ok(data)
}

#[tauri::command]
pub fn update_mcp_server(db: State<Database>, id: String, data: McpServer) -> Result<McpServer, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::mcp::update(&conn, &data).map_err(|e| e.to_string())?;
    Ok(data)
}

#[tauri::command]
pub fn delete_mcp_server(db: State<Database>, id: String) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    crate::database::dao::mcp::delete(&conn, &id).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn sync_mcp_to_tools(db: State<Database>) -> Result<(), String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let servers = crate::database::dao::mcp::get_all(&conn).map_err(|e| e.to_string())?;
    mcp_sync::sync_all_to_tools(&servers).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn import_mcp_from_tool(db: State<Database>, tool_id: String) -> Result<Vec<McpServer>, String> {
    let imported = match tool_id.as_str() {
        "claude-code" => mcp_sync::import_from_claude().map_err(|e| e.to_string())?,
        _ => return Err(format!("Import from {} not supported yet", tool_id)),
    };

    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let now = chrono::Utc::now().timestamp_millis();
    let mut result = vec![];

    for (name, server) in imported {
        let mut apps = crate::database::dao::mcp::McpApps::default();
        match tool_id.as_str() {
            "claude-code" => apps.claude_code = true,
            _ => {}
        }
        let mcp = McpServer {
            id: uuid::Uuid::new_v4().to_string(),
            name,
            server,
            apps,
            description: None,
            tags: vec![],
            created_at: now,
        };
        let _ = crate::database::dao::mcp::insert(&conn, &mcp);
        result.push(mcp);
    }
    Ok(result)
}
