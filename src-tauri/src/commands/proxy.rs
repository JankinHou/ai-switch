use serde::{Deserialize, Serialize};
use tauri::State;
use crate::Database;
use crate::config::paths;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProxyConfig {
    pub npm_mirror: String,
    pub npm_custom_url: Option<String>,
    pub pip_mirror: String,
    pub pip_custom_url: Option<String>,
    pub github_mirror: Option<String>,
    pub github_custom_url: Option<String>,
    pub http_proxy: Option<String>,
    pub https_proxy: Option<String>,
}

#[tauri::command]
pub fn get_proxy_config(db: State<Database>) -> Result<ProxyConfig, String> {
    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let json = crate::database::dao::settings::get(&conn, "proxy_config")
        .map_err(|e| e.to_string())?;
    match json {
        Some(s) => serde_json::from_str(&s).map_err(|e| e.to_string()),
        None => Ok(ProxyConfig {
            npm_mirror: "official".into(),
            npm_custom_url: None,
            pip_mirror: "official".into(),
            pip_custom_url: None,
            github_mirror: Some("official".into()),
            github_custom_url: None,
            http_proxy: None,
            https_proxy: None,
        }),
    }
}

#[tauri::command]
pub fn set_proxy_config(db: State<Database>, config: ProxyConfig) -> Result<(), String> {
    apply_npm_mirror(&config).map_err(|e| e.to_string())?;
    apply_pip_mirror(&config).map_err(|e| e.to_string())?;
    apply_github_mirror(&config).map_err(|e| e.to_string())?;

    let conn = db.conn.lock().map_err(|e| e.to_string())?;
    let json = serde_json::to_string(&config).map_err(|e| e.to_string())?;
    crate::database::dao::settings::set(&conn, "proxy_config", &json).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn test_connectivity(url: String) -> Result<u64, String> {
    let start = std::time::Instant::now();
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;
    client.get(&url).send().await.map_err(|e| e.to_string())?;
    Ok(start.elapsed().as_millis() as u64)
}

fn apply_npm_mirror(config: &ProxyConfig) -> anyhow::Result<()> {
    let registry = match config.npm_mirror.as_str() {
        "taobao" => "https://registry.npmmirror.com",
        "official" => "https://registry.npmjs.org",
        "custom" => config.npm_custom_url.as_deref().unwrap_or("https://registry.npmjs.org"),
        _ => "https://registry.npmjs.org",
    };

    let npmrc_path = paths::npmrc_path();
    let existing = std::fs::read_to_string(&npmrc_path).unwrap_or_default();
    let filtered: String = existing
        .lines()
        .filter(|l| !l.starts_with("registry="))
        .collect::<Vec<_>>()
        .join("\n");
    let new_content = format!("{}\nregistry={}\n", filtered.trim_end(), registry);
    paths::atomic_write(&npmrc_path, &new_content)
}

fn apply_pip_mirror(config: &ProxyConfig) -> anyhow::Result<()> {
    let index_url = match config.pip_mirror.as_str() {
        "tuna" => "https://pypi.tuna.tsinghua.edu.cn/simple",
        "aliyun" => "https://mirrors.aliyun.com/pypi/simple",
        "official" => "https://pypi.org/simple",
        "custom" => config.pip_custom_url.as_deref().unwrap_or("https://pypi.org/simple"),
        _ => "https://pypi.org/simple",
    };

    let pip_path = paths::pip_conf_path();
    let content = format!("[global]\nindex-url = {}\ntrusted-host = {}\n",
        index_url,
        url::Url::parse(index_url)
            .ok()
            .and_then(|u| u.host_str().map(|s| s.to_string()))
            .unwrap_or_default()
    );
    paths::atomic_write(&pip_path, &content)
}

fn apply_github_mirror(config: &ProxyConfig) -> anyhow::Result<()> {
    let mirror = config.github_mirror.as_deref().unwrap_or("official");
    let prefix = match mirror {
        "ghproxy" => Some("https://ghp.ci/"),
        "mirror" => Some("https://hub.gitmirror.com/"),
        "custom" => config.github_custom_url.as_deref(),
        _ => None, // official: no prefix needed
    };

    // Write to ~/.gitconfig [url] section
    let home = dirs::home_dir().unwrap_or_default();
    let gitconfig_path = home.join(".gitconfig");
    let existing = std::fs::read_to_string(&gitconfig_path).unwrap_or_default();

    // Remove existing github mirror insteadOf lines
    let filtered: Vec<&str> = existing
        .lines()
        .filter(|l| {
            let trimmed = l.trim();
            !trimmed.starts_with("insteadOf = https://github.com")
                && !trimmed.starts_with("[url \"https://gh")
                && !trimmed.starts_with("[url \"https://hub.git")
        })
        .collect();

    let mut new_content = filtered.join("\n");

    if let Some(pfx) = prefix {
        new_content.push_str(&format!(
            "\n[url \"{}\"]\'nsteadOf = https://github.com/\n",
            pfx
        ));
    }

    paths::atomic_write(&gitconfig_path, &new_content)
}
