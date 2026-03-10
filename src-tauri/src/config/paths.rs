use std::path::PathBuf;

fn home_dir() -> PathBuf {
    dirs::home_dir().unwrap_or_else(|| PathBuf::from("~"))
}

pub fn claude_config_dir() -> PathBuf {
    home_dir().join(".claude")
}

pub fn claude_settings_path() -> PathBuf {
    claude_config_dir().join("settings.json")
}

pub fn claude_mcp_path() -> PathBuf {
    home_dir().join(".claude.json")
}

pub fn qwen_config_dir() -> PathBuf {
    home_dir().join(".qwen")
}

pub fn qwen_settings_path() -> PathBuf {
    qwen_config_dir().join("settings.json")
}

pub fn kilo_config_dir() -> PathBuf {
    home_dir().join(".kilo")
}

pub fn openclaw_config_dir() -> PathBuf {
    home_dir().join(".openclaw")
}

pub fn npmrc_path() -> PathBuf {
    home_dir().join(".npmrc")
}

pub fn pip_conf_path() -> PathBuf {
    #[cfg(target_os = "windows")]
    return dirs::config_dir()
        .unwrap_or_else(|| home_dir())
        .join("pip")
        .join("pip.ini");
    #[cfg(not(target_os = "windows"))]
    home_dir().join(".pip").join("pip.conf")
}

/// Write file atomically using tmp+rename pattern
pub fn atomic_write(path: &std::path::Path, data: &str) -> anyhow::Result<()> {
    use std::fs;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis();
    let tmp = path.with_extension(format!("tmp.{ts}"));
    fs::write(&tmp, data)?;
    fs::rename(&tmp, path)?;
    Ok(())
}
