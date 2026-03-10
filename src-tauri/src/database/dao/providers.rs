use anyhow::Result;
use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Provider {
    pub id: String,
    pub name: String,
    pub api_key: Option<String>,
    pub base_url: String,
    pub models: Vec<String>,
    pub default_model: Option<String>,
    pub is_active: bool,
    pub target_tools: Vec<String>, // e.g. ["claude-code", "qwen-code"]
    pub created_at: i64,
    pub updated_at: i64,
}

fn row_to_provider(row: &rusqlite::Row) -> rusqlite::Result<Provider> {
    let models_str: String = row.get(4)?;
    let target_tools_str: String = row.get(7)?;
    Ok(Provider {
        id: row.get(0)?,
        name: row.get(1)?,
        api_key: row.get(2)?,
        base_url: row.get(3)?,
        models: serde_json::from_str(&models_str).unwrap_or_default(),
        default_model: row.get(5)?,
        is_active: row.get::<_, i64>(6)? != 0,
        target_tools: serde_json::from_str(&target_tools_str).unwrap_or_default(),
        created_at: row.get(8)?,
        updated_at: row.get(9)?,
    })
}

pub fn get_all(conn: &Connection) -> Result<Vec<Provider>> {
    let mut stmt = conn.prepare(
        "SELECT id, name, api_key, base_url, models, default_model, is_active, target_tools, created_at, updated_at FROM providers ORDER BY created_at ASC"
    )?;
    let rows = stmt.query_map([], |row| row_to_provider(row))?;
    Ok(rows.filter_map(|r| r.ok()).collect())
}

pub fn insert(conn: &Connection, p: &Provider) -> Result<()> {
    let models = serde_json::to_string(&p.models)?;
    let target_tools = serde_json::to_string(&p.target_tools)?;
    conn.execute(
        "INSERT INTO providers (id, name, api_key, base_url, models, default_model, is_active, target_tools, created_at, updated_at) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",
        params![p.id, p.name, p.api_key, p.base_url, models, p.default_model, p.is_active as i64, target_tools, p.created_at, p.updated_at],
    )?;
    Ok(())
}

pub fn update(conn: &Connection, p: &Provider) -> Result<()> {
    let models = serde_json::to_string(&p.models)?;
    let target_tools = serde_json::to_string(&p.target_tools)?;
    conn.execute(
        "UPDATE providers SET name=?1, api_key=?2, base_url=?3, models=?4, default_model=?5, is_active=?6, target_tools=?7, updated_at=?8 WHERE id=?9",
        params![p.name, p.api_key, p.base_url, models, p.default_model, p.is_active as i64, target_tools, p.updated_at, p.id],
    )?;
    Ok(())
}

pub fn delete(conn: &Connection, id: &str) -> Result<()> {
    conn.execute("DELETE FROM providers WHERE id=?1", params![id])?;
    Ok(())
}

pub fn deactivate_all(conn: &Connection) -> Result<()> {
    conn.execute("UPDATE providers SET is_active=0", [])?;
    Ok(())
}

pub fn activate(conn: &Connection, id: &str) -> Result<()> {
    deactivate_all(conn)?;
    conn.execute("UPDATE providers SET is_active=1 WHERE id=?1", params![id])?;
    Ok(())
}

pub fn get_active(conn: &Connection) -> Result<Option<Provider>> {
    let mut stmt = conn.prepare(
        "SELECT id, name, api_key, base_url, models, default_model, is_active, target_tools, created_at, updated_at FROM providers WHERE is_active=1 LIMIT 1"
    )?;
    let mut rows = stmt.query_map([], |row| row_to_provider(row))?;
    Ok(rows.next().and_then(|r| r.ok()))
}
