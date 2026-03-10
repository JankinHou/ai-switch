use tauri::Manager;

mod commands;
mod config;
mod database;
mod services;

pub use database::Database;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            // Initialize database
            let db = Database::new(app.handle())?;
            app.manage(db);

            // Show window after setup
            if let Some(window) = app.get_webview_window("main") {
                window.show()?;
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Tool commands
            commands::tools::get_all_tool_status,
            commands::tools::install_tool,
            commands::tools::uninstall_tool,
            commands::tools::update_tool,
            // Provider commands
            commands::providers::get_providers,
            commands::providers::create_provider,
            commands::providers::update_provider,
            commands::providers::delete_provider,
            commands::providers::activate_provider,
            // MCP commands
            commands::mcp::get_mcp_servers,
            commands::mcp::create_mcp_server,
            commands::mcp::update_mcp_server,
            commands::mcp::delete_mcp_server,
            commands::mcp::sync_mcp_to_tools,
            commands::mcp::import_mcp_from_tool,
            // Skills commands
            commands::skills::get_skills,
            commands::skills::create_skill,
            commands::skills::update_skill,
            commands::skills::delete_skill,
            commands::skills::sync_skills_to_tools,
            // Proxy commands
            commands::proxy::get_proxy_config,
            commands::proxy::set_proxy_config,
            commands::proxy::test_connectivity,
            // Env commands
            commands::env::run_env_checks,
            commands::env::fix_env_item,
            // Settings commands
            commands::settings::get_settings,
            commands::settings::set_settings,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
