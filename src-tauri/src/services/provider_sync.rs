use anyhow::Result;
use serde_json::Value;

use crate::config::paths;
use crate::database::dao::providers::Provider;

/// Write active provider config to target tool config files based on provider.target_tools
pub fn sync_active_provider(provider: &Provider) -> Result<()> {
    for tool in &provider.target_tools {
        match tool.as_str() {
            "claude-code" => { sync_claude(provider)?; }
            "qwen-code" => { sync_qwen(provider)?; }
            "kilocode-cli" => { sync_kilo(provider)?; }
            "openclaw" => { sync_openclaw(provider)?; }
            _ => {}
        }
    }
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
    // Always write even if dir doesn't exist yet (atomic_write will create it)
    let mut json: Value = if path.exists() {
        let content = std::fs::read_to_string(&path)?;
        serde_json::from_str(&content).unwrap_or(Value::Object(Default::default()))
    } else {
        Value::Object(Default::default())
    };

    // Remove legacy fields
    if let Some(obj) = json.as_object_mut() {
        obj.remove("apiKey");
        obj.remove("baseUrl");
    }

    // Build modelProviders entry
    let model_id = p.default_model.clone().unwrap_or_else(|| "qwen3-coder-plus".to_string());
    let env_key = "AI_SWITCH_API_KEY";
    let provider_entry = serde_json::json!({
        "id": model_id,
        "name": model_id,
        "baseUrl": p.base_url,
        "envKey": env_key,
    });

    json["modelProviders"] = serde_json::json!({
        "openai": [provider_entry]
    });

    if let Some(api_key) = &p.api_key {
        if json.get("env").is_none() {
            json["env"] = Value::Object(Default::default());
        }
        json["env"][env_key] = Value::String(api_key.clone());
    }

    json["security"] = serde_json::json!({
        "auth": { "selectedType": "openai" }
    });

    json["model"] = serde_json::json!({ "name": model_id });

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

fn sync_openclaw(p: &Provider) -> Result<()> {
    let config_dir = paths::openclaw_config_dir();
    if !config_dir.exists() {
        return Ok(());
    }
    let path = config_dir.join("settings.json");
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
