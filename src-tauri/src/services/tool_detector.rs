use serde::{Deserialize, Serialize};
use which::which;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ToolStatus {
    pub id: String,
    pub installed: bool,
    pub version: Option<String>,
    pub config_exists: bool,
}

struct ToolDef {
    id: &'static str,
    command: &'static str,
    config_dir_fn: fn() -> std::path::PathBuf,
}

const TOOLS: &[ToolDef] = &[
    ToolDef { id: "claude-code",    command: "claude",    config_dir_fn: crate::config::paths::claude_config_dir },
    ToolDef { id: "qwen-code",      command: "qwen",      config_dir_fn: crate::config::paths::qwen_config_dir },
    ToolDef { id: "kilocode-cli",   command: "kilo",      config_dir_fn: crate::config::paths::kilo_config_dir },
    ToolDef { id: "openclaw",       command: "openclaw",  config_dir_fn: crate::config::paths::openclaw_config_dir },
];

pub fn detect_all() -> Vec<ToolStatus> {
    TOOLS.iter().map(|t| detect_one(t)).collect()
}

fn detect_one(t: &ToolDef) -> ToolStatus {
    let (installed, version) = match which(t.command) {
        Ok(path) => {
            let ver = std::process::Command::new(&path)
                .arg("--version")
                .output()
                .ok()
                .and_then(|o| String::from_utf8(o.stdout).ok())
                .map(|s| s.trim().to_string())
                .filter(|s| !s.is_empty());
            (true, ver)
        }
        Err(_) => (false, None),
    };

    let config_exists = (t.config_dir_fn)().exists();

    ToolStatus {
        id: t.id.to_string(),
        installed,
        version,
        config_exists,
    }
}

pub fn detect_one_by_id(id: &str) -> Option<ToolStatus> {
    TOOLS.iter().find(|t| t.id == id).map(detect_one)
}
