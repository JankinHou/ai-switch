use serde::{Deserialize, Serialize};
use which::which;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EnvCheckItem {
    pub id: String,
    pub name: String,
    pub status: EnvStatus,
    pub message: String,
    pub fixable: bool,
    pub detail: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum EnvStatus {
    Ok,
    Warn,
    Error,
}

pub fn run_all_checks() -> Vec<EnvCheckItem> {
    vec![
        check_node(),
        check_npm(),
        check_node_version(),
    ]
}

fn check_node() -> EnvCheckItem {
    match which("node") {
        Ok(path) => {
            let ver = std::process::Command::new(&path)
                .arg("--version")
                .output()
                .ok()
                .and_then(|o| String::from_utf8(o.stdout).ok())
                .unwrap_or_default();
            EnvCheckItem {
                id: "node".into(),
                name: "Node.js".into(),
                status: EnvStatus::Ok,
                message: format!("已安装: {}", ver.trim()),
                fixable: false,
                detail: None,
            }
        }
        Err(_) => EnvCheckItem {
            id: "node".into(),
            name: "Node.js".into(),
            status: EnvStatus::Error,
            message: "未安装 Node.js".into(),
            fixable: true,
            detail: Some("请安装 Node.js v18 或更高版本: https://nodejs.org".into()),
        },
    }
}

fn check_npm() -> EnvCheckItem {
    let npm_cmd = if cfg!(target_os = "windows") { "npm.cmd" } else { "npm" };
    match which(npm_cmd) {
        Ok(path) => {
            let ver = std::process::Command::new(&path)
                .arg("--version")
                .output()
                .ok()
                .and_then(|o| String::from_utf8(o.stdout).ok())
                .unwrap_or_default();
            EnvCheckItem {
                id: "npm".into(),
                name: "npm".into(),
                status: EnvStatus::Ok,
                message: format!("已安装: v{}", ver.trim()),
                fixable: false,
                detail: None,
            }
        }
        Err(_) => EnvCheckItem {
            id: "npm".into(),
            name: "npm".into(),
            status: EnvStatus::Error,
            message: "未找到 npm，请重新安装 Node.js".into(),
            fixable: false,
            detail: None,
        },
    }
}

fn check_node_version() -> EnvCheckItem {
    let version_str = std::process::Command::new("node")
        .arg("--version")
        .output()
        .ok()
        .and_then(|o| String::from_utf8(o.stdout).ok())
        .unwrap_or_default();

    // Parse vX.Y.Z
    let major = version_str
        .trim()
        .trim_start_matches('v')
        .split('.')
        .next()
        .and_then(|s| s.parse::<u32>().ok())
        .unwrap_or(0);

    if major >= 18 {
        EnvCheckItem {
            id: "node-version".into(),
            name: "Node.js 版本".into(),
            status: EnvStatus::Ok,
            message: format!("版本满足要求 (v{})", major),
            fixable: false,
            detail: None,
        }
    } else if major > 0 {
        EnvCheckItem {
            id: "node-version".into(),
            name: "Node.js 版本".into(),
            status: EnvStatus::Warn,
            message: format!("Node.js 版本过低 (v{})，推荐 v18+", major),
            fixable: false,
            detail: Some("请升级到 Node.js v18 或更高版本".into()),
        }
    } else {
        EnvCheckItem {
            id: "node-version".into(),
            name: "Node.js 版本".into(),
            status: EnvStatus::Error,
            message: "无法检测 Node.js 版本".into(),
            fixable: false,
            detail: None,
        }
    }
}
