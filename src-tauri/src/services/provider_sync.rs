use anyhow::Result;
use serde_json::Value;

use crate::config::paths;
use crate::database::dao::providers::Provider;

/// Write active provider config to all installed tool config files
pub fn sync_active_provider(provider: &Provider) -> Result<()> {
    sync_claude(provider)?;
    sync_qwen(provider)?;
    sync_kilo(provider)?;
    Ok(())
}

fn sync_claude(p: &Provider) -> Result<()> {
    let path = paths::claude_settings_path();
    if !paths::claude_config_dir().exists() {
        return Ok(());
    }
    let mut json: Value = if path.exists() {
        let content = std::fs::read_to_string(&path)?;
        serde_json::from_str(&content).unwrap_or(Value::Object(Default::default()))
    } else {
        Value::Object(Default::default())
    };

    if let Some(api_key) = &p.api_key {
        json["apiKey"] = Value::String(api_key.clone());
    }
    json["apiBaseUrl"] = Value::String(p.base_url.clone());
    if let Some(model) = &p.default_model {
        json["model"] = Value::String(model.clone());
    }

    paths::atomic_write(&path, &serde_json::to_string_pretty(&json)?)
}

fn sync_qwen(p: &Provider) -> Result<()> {
    let path = paths::qwen_settings_path();
    if !paths::qwen_config_dir().exists() {
        return Ok(());
    }
    let mut json: Value = if path.exists() {
        let content = std::fs::read_to_string(&path)?;
        serde_json::from_str(&content).unwrap_or(Value::Object(Default::default()))
    } else {
        Value::Object(Default::default())
    };

    if let Some(api_key) = &p.api_key {
        json["apiKey"] = Value::String(api_key.clone());
    }
    json["baseUrl"] = Value::String(p.base_url.clone());
    if let Some(model) = &p.default_model {
        json["model"] = Value::String(model.clone());
    }

    paths::atomic_write(&path, &serde_json::to_string_pretty(&json)?)
}

fn sync_kilo(p: &Provider) -> Result<()> {
    let config_dir = paths::kilo_config_dir();
    if !config_dir.exists() {
        return Ok(());
    }
    let path = config_dir.join("config.json");
    let mut json: Value = if path.exists() {
        let content = std::fs::read_to_string(&path)?;
        serde_json::from_str(&content).unwrap_or(Value::Object(Default::default()))
    } else {
        Value::Object(Default::default())
    };

    if let Some(api_key) = &p.api_key {
        json["apiKey"] = Value::String(api_key.clone());
    }
    json["apiBaseUrl"] = Value::String(p.base_url.clone());
    if let Some(model) = &p.default_model {
        json["defaultModel"] = Value::String(model.clone());
    }

    paths::atomic_write(&path, &serde_json::to_string_pretty(&json)?)
}
