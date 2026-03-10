use crate::services::env_checker;
use crate::services::env_checker::EnvCheckItem;

#[tauri::command]
pub fn run_env_checks() -> Vec<EnvCheckItem> {
    env_checker::run_all_checks()
}

#[tauri::command]
pub async fn fix_env_item(check_id: String) -> Result<(), String> {
    match check_id.as_str() {
        "node" => {
            // Guide user to nodejs.org - can't auto-install safely
            Err("请访问 https://nodejs.org 手动安装 Node.js".into())
        }
        _ => Err(format!("No auto-fix available for: {}", check_id)),
    }
}
