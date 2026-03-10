use anyhow::Result;
use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct McpApps {
    pub claude_code: bool,
    pub qwen_code: bool,
    pub kilocode_cli_code: bool,
    pub openclaw: bool,
}

impl Default for McpApps {
    fn default() -> Self {
        Self {
            claude_code: false,
            qwen_code: false,
            kilocode_cli_code: false,
            openclaw: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct McpServer {
    pub id: String,
    pub name: String,
    pub server: serde_json::Value,
    pub apps: McpApps,
    pub description: Option<String>,
    pub tags: Vec<String>,
    pub created_at: i64,
}

pub fn get_all(conn: &Connection) -> Result<Vec<McpServer>> {
    let mut stmt = conn.prepare(
        "SELECT id, name, server, apps, description, tags, created_at FROM mcp_servers ORDER BY created_at ASC"
    )?;
    let rows = stmt.query_map([], |row| {
        let server_str: String = row.get(2)?;
        let apps_str: String = row.get(3)?;
        let tags_str: String = row.get(5)?;
        Ok(McpServer {
            id: row.get(0)?,
            name: row.get(1)?,
            server: serde_json::from_str(&server_str).unwrap_or(serde_json::Value::Null),
            apps: serde_json::from_str(&apps_str).unwrap_or_default(),
            description: row.get(4)?,
            tags: serde_json::from_str(&tags_str).unwrap_or_default(),
            created_at: row.get(6)?,
        })
    })?;
    Ok(rows.filter_map(|r| r.ok()).collect())
}

pub fn insert(conn: &Connection, m: &McpServer) -> Result<()> {
    conn.execute(
        "INSERT INTO mcp_servers (id, name, server, apps, description, tags, created_at) VALUES (?1,?2,?3,?4,?5,?6,?7)",
        params![
            m.id, m.name,
            serde_json::to_string(&m.server)?,
            serde_json::to_string(&m.apps)?,
            m.description,
            serde_json::to_string(&m.tags)?,
            m.created_at
        ],
    )?;
    Ok(())
}

pub fn update(conn: &Connection, m: &McpServer) -> Result<()> {
    conn.execute(
        "UPDATE mcp_servers SET name=?1, server=?2, apps=?3, description=?4, tags=?5 WHERE id=?6",
        params![
            m.name,
            serde_json::to_string(&m.server)?,
            serde_json::to_string(&m.apps)?,
            m.description,
            serde_json::to_string(&m.tags)?,
            m.id
        ],
    )?;
    Ok(())
}

pub fn delete(conn: &Connection, id: &str) -> Result<()> {
    conn.execute("DELETE FROM mcp_servers WHERE id=?1", params![id])?;
    Ok(())
}
