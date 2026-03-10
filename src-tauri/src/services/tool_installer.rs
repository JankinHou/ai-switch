use anyhow::{bail, Result};
use tauri::{AppHandle, Emitter};

struct ToolInstallDef {
    id: &'static str,
    npm_package: Option<&'static str>,
}

const TOOLS: &[ToolInstallDef] = &[
    ToolInstallDef { id: "claude-code",  npm_package: Some("@anthropic-ai/claude-code") },
    ToolInstallDef { id: "qwen-code",    npm_package: Some("@qwen-code/qwen-code") },
    ToolInstallDef { id: "kilocode-cli", npm_package: Some("@kilocode/cli") },
    ToolInstallDef { id: "openclaw",     npm_package: Some("openclaw") },
];

pub async fn install(app: &AppHandle, tool_id: &str) -> Result<()> {
    let def = find_tool(tool_id)?;
    if let Some(pkg) = def.npm_package {
        run_npm(app, tool_id, &["install", "-g", pkg]).await
    } else {
        bail!("Tool {} has no install method configured", tool_id)
    }
}

pub async fn uninstall(app: &AppHandle, tool_id: &str) -> Result<()> {
    let def = find_tool(tool_id)?;
    if let Some(pkg) = def.npm_package {
        run_npm(app, tool_id, &["uninstall", "-g", pkg]).await
    } else {
        bail!("Tool {} has no uninstall method configured", tool_id)
    }
}

pub async fn update(app: &AppHandle, tool_id: &str) -> Result<()> {
    let def = find_tool(tool_id)?;
    if let Some(pkg) = def.npm_package {
        run_npm(app, tool_id, &["update", "-g", pkg]).await
    } else {
        bail!("Tool {} has no update method configured", tool_id)
    }
}

fn find_tool(id: &str) -> Result<&'static ToolInstallDef> {
    TOOLS.iter().find(|t| t.id == id)
        .ok_or_else(|| anyhow::anyhow!("Unknown tool: {}", id))
}

async fn run_npm(app: &AppHandle, tool_id: &str, args: &[&str]) -> Result<()> {
    use tokio::io::AsyncBufReadExt;

    let npm_cmd = if cfg!(target_os = "windows") { "npm.cmd" } else { "npm" };
    let mut child = tokio::process::Command::new(npm_cmd)
        .args(args)
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped())
        .spawn()?;

    // Stream stdout logs to frontend
    if let Some(stdout) = child.stdout.take() {
        let app_clone = app.clone();
        let tool_id_owned = tool_id.to_string();
        tokio::spawn(async move {
            let mut reader = tokio::io::BufReader::new(stdout).lines();
            while let Ok(Some(line)) = reader.next_line().await {
                let _ = app_clone.emit("tool-log", serde_json::json!({ "toolId": tool_id_owned, "line": line }));
            }
        });
    }

    let status = child.wait().await?;
    if !status.success() {
        bail!("npm command failed for {}", tool_id);
    }
    Ok(())
}
