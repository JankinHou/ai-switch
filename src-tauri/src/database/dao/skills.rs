use anyhow::Result;
use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use super::mcp::McpApps;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Skill {
    pub id: String,
    pub name: String,
    pub content: String,
    pub apps: McpApps,
    pub created_at: i64,
}

pub fn get_all(conn: &Connection) -> Result<Vec<Skill>> {
    let mut stmt = conn.prepare(
        "SELECT id, name, content, apps, created_at FROM skills ORDER BY created_at ASC"
    )?;
    let rows = stmt.query_map([], |row| {
        let apps_str: String = row.get(3)?;
        Ok(Skill {
            id: row.get(0)?,
            name: row.get(1)?,
            content: row.get(2)?,
            apps: serde_json::from_str(&apps_str).unwrap_or_default(),
            created_at: row.get(4)?,
        })
    })?;
    Ok(rows.filter_map(|r| r.ok()).collect())
}

pub fn insert(conn: &Connection, s: &Skill) -> Result<()> {
    conn.execute(
        "INSERT INTO skills (id, name, content, apps, created_at) VALUES (?1,?2,?3,?4,?5)",
        params![s.id, s.name, s.content, serde_json::to_string(&s.apps)?, s.created_at],
    )?;
    Ok(())
}

pub fn update(conn: &Connection, s: &Skill) -> Result<()> {
    conn.execute(
        "UPDATE skills SET name=?1, content=?2, apps=?3 WHERE id=?4",
        params![s.name, s.content, serde_json::to_string(&s.apps)?, s.id],
    )?;
    Ok(())
}

pub fn delete(conn: &Connection, id: &str) -> Result<()> {
    conn.execute("DELETE FROM skills WHERE id=?1", params![id])?;
    Ok(())
}
