use tauri::State;
use crate::Database;
use crate::services::{tool_detector, tool_installer};
use crate::services::tool_detector::ToolStatus;

#[tauri::command]
pub fn get_all_tool_status() -> Vec<ToolStatus> {
    tool_detector::detect_all()
}

#[tauri::command]
pub async fn install_tool(
    app: tauri::AppHandle,
    tool_id: String,
) -> Result<(), String> {
    tool_installer::install(&app, &tool_id).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn uninstall_tool(
    app: tauri::AppHandle,
    tool_id: String,
) -> Result<(), String> {
    tool_installer::uninstall(&app, &tool_id).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_tool(
    app: tauri::AppHandle,
    tool_id: String,
) -> Result<(), String> {
    tool_installer::update(&app, &tool_id).await.map_err(|e| e.to_string())
}
