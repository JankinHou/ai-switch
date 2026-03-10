use anyhow::Result;
use rusqlite::Connection;

pub fn migrate(conn: &Connection) -> Result<()> {
    conn.execute_batch("
        CREATE TABLE IF NOT EXISTS providers (
            id          TEXT PRIMARY KEY,
            name        TEXT NOT NULL,
            api_key     TEXT,
            base_url    TEXT NOT NULL,
            models      TEXT NOT NULL DEFAULT '[]',
            default_model TEXT,
            is_active   INTEGER NOT NULL DEFAULT 0,
            target_tools TEXT NOT NULL DEFAULT '[\"claude-code\"]',
            created_at  INTEGER NOT NULL,
            updated_at  INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS mcp_servers (
            id          TEXT PRIMARY KEY,
            name        TEXT NOT NULL,
            server      TEXT NOT NULL,
            apps        TEXT NOT NULL DEFAULT '{\"claudeCode\":false,\"qwenCode\":false,\"kilocodeCliCode\":false,\"openclaw\":false}',
            description TEXT,
            tags        TEXT NOT NULL DEFAULT '[]',
            created_at  INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS skills (
            id          TEXT PRIMARY KEY,
            name        TEXT NOT NULL,
            content     TEXT NOT NULL,
            apps        TEXT NOT NULL DEFAULT '{\"claudeCode\":false,\"qwenCode\":false,\"kilocodeCliCode\":false,\"openclaw\":false}',
            created_at  INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS app_settings (
            key         TEXT PRIMARY KEY,
            value       TEXT NOT NULL
        );
    ")?;

    // Migration: add target_tools column if not exists (for existing DBs)
    let _ = conn.execute("ALTER TABLE providers ADD COLUMN target_tools TEXT NOT NULL DEFAULT '[\"claude-code\"]'", []);

    Ok(())
}
