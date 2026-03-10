use anyhow::Result;
use serde_json::{Map, Value};

use crate::config::paths;
use crate::database::dao::mcp::McpServer;

pub fn sync_all_to_tools(servers: &[McpServer]) -> Result<()> {
    sync_claude(servers)?;
    sync_qwen(servers)?;
    Ok(())
}

fn build_mcp_map(servers: &[McpServer], filter: fn(&McpServer) -> bool) -> Map<String, Value> {
    servers
        .iter()
        .filter(|s| filter(s))
        .map(|s| (s.name.clone(), s.server.clone()))
        .collect()
}

fn sync_claude(servers: &[McpServer]) -> Result<()> {
    let mcp_path = paths::claude_mcp_path();
    if !paths::claude_config_dir().exists() {
        return Ok(());
    }
    let mut json: Value = if mcp_path.exists() {
        let content = std::fs::read_to_string(&mcp_path)?;
        serde_json::from_str(&content).unwrap_or(Value::Object(Default::default()))
    } else {
        Value::Object(Default::default())
    };

    let map = build_mcp_map(servers, |s| s.apps.claude_code);
    json["mcpServers"] = Value::Object(map);
    paths::atomic_write(&mcp_path, &serde_json::to_string_pretty(&json)?)
}

fn sync_qwen(servers: &[McpServer]) -> Result<()> {
    let config_dir = paths::qwen_config_dir();
    if !config_dir.exists() {
        return Ok(());
    }
    let mcp_path = config_dir.join("mcp.json");
    let map = build_mcp_map(servers, |s| s.apps.qwen_code);
    let json = serde_json::json!({ "mcpServers": map });
    paths::atomic_write(&mcp_path, &serde_json::to_string_pretty(&json)?)
}

pub fn import_from_claude() -> Result<Vec<(String, Value)>> {
    let mcp_path = paths::claude_mcp_path();
    if !mcp_path.exists() {
        return Ok(vec![]);
    }
    let content = std::fs::read_to_string(&mcp_path)?;
    let json: Value = serde_json::from_str(&content)?;
    let servers = json["mcpServers"]
        .as_object()
        .map(|m| m.iter().map(|(k, v)| (k.clone(), v.clone())).collect())
        .unwrap_or_default();
    Ok(servers)
}
