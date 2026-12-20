use serde::Serialize;
use std::fs;
use std::path::PathBuf;
use tauri_plugin_sql::{Migration, MigrationKind};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct UpdateInfo {
    available: bool,
    version: Option<String>,
    download_url: Option<String>,
    message: String,
}

fn version_tuple(v: &str) -> Vec<u64> {
    v.trim_start_matches(|c: char| c == 'v' || c == 'V')
        .split(|c: char| c == '.' || c == '-' || c == '+')
        .filter_map(|p| p.parse::<u64>().ok())
        .collect()
}

fn version_newer(latest: &str, current: &str) -> bool {
    let a = version_tuple(latest);
    let b = version_tuple(current);
    let len = a.len().max(b.len());
    for i in 0..len {
        let av = a.get(i).copied().unwrap_or(0);
        let bv = b.get(i).copied().unwrap_or(0);
        if av != bv {
            return av > bv;
        }
    }
    false
}

#[tauri::command]
async fn check_for_update(current_version: String, releases_api: String) -> Result<UpdateInfo, String> {
    let client = reqwest::Client::builder()
        .user_agent("Slate-Updater")
        .build()
        .map_err(|e| e.to_string())?;
    let response = client
        .get(&releases_api)
        .send()
        .await
        .map_err(|e| format!("network error: {e}"))?;
    if !response.status().is_success() {
        return Err(format!("GitHub returned {}", response.status()));
    }
    let json: serde_json::Value = response.json().await.map_err(|e| e.to_string())?;
    let tag = json.get("tag_name").and_then(|v| v.as_str()).unwrap_or("").trim().to_string();
    let latest = tag.trim_start_matches(|c: char| c == 'v' || c == 'V').to_string();
    let available = !latest.is_empty() && version_newer(&latest, &current_version);
    let mut download_url = None;

    if let Some(assets) = json.get("assets").and_then(|v| v.as_array()) {
        for asset in assets {
            let name = asset.get("name").and_then(|v| v.as_str()).unwrap_or("").to_lowercase();
            if name.ends_with(".msi") && (name.contains("x64") || name.contains("en-us")) {
                download_url = asset.get("browser_download_url").and_then(|v| v.as_str()).map(|s| s.to_string());
                break;
            }
        }
        if download_url.is_none() {
            for asset in assets {
                let name = asset.get("name").and_then(|v| v.as_str()).unwrap_or("").to_lowercase();
                if name.ends_with(".msi") {
                    download_url = asset.get("browser_download_url").and_then(|v| v.as_str()).map(|s| s.to_string());
                    break;
                }
            }
        }
    }

    let message = if available {
        format!("New version {tag} is available.")
    } else {
        "You are on the latest version.".to_string()
    };
    Ok(UpdateInfo {
        available,
        version: if latest.is_empty() { None } else { Some(latest) },
        download_url,
        message,
    })
}

#[tauri::command]
async fn install_update(msi_url: String) -> Result<String, String> {
    let client = reqwest::Client::builder()
        .user_agent("Slate-Updater")
        .build()
        .map_err(|e| e.to_string())?;
    let response = client.get(&msi_url).send().await.map_err(|e| e.to_string())?;
    if !response.status().is_success() {
        return Err(format!("download failed: {}", response.status()));
    }
    let bytes = response.bytes().await.map_err(|e| e.to_string())?;
    let dir = std::env::temp_dir().join("slate-updates");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let file_name = msi_url
        .rsplit('/')
        .next()
        .unwrap_or("Slate-update.msi")
        .split('?')
        .next()
        .unwrap_or("Slate-update.msi");
    let safe_name: String = file_name
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '.' || c == '-' || c == '_' { c } else { '_' })
        .collect();
    let path: PathBuf = dir.join(if safe_name.ends_with(".msi") { safe_name } else { "Slate-update.msi".to_string() });
    fs::write(&path, &bytes).map_err(|e| e.to_string())?;

    #[cfg(windows)]
    {
        let path_str = path.to_string_lossy().to_string();
        let status = std::process::Command::new("msiexec")
            .arg("/i")
            .arg(&path_str)
            .spawn()
            .map_err(|e| format!("failed to start installer: {e}"))?;
        let _ = status;
        Ok(path_str)
    }
    #[cfg(not(windows))]
    Ok(path.to_string_lossy().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![Migration {
        version: 1,
        description: "create_initial_tables",
        sql: r#"
            PRAGMA foreign_keys = ON;

            CREATE TABLE IF NOT EXISTS notebooks (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                parent_id TEXT NULL,
                icon TEXT NOT NULL DEFAULT 'book',
                sort_order INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (parent_id) REFERENCES notebooks(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS notes (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                content TEXT NOT NULL DEFAULT '',
                notebook_id TEXT NULL,
                status TEXT NOT NULL DEFAULT 'active',
                pinned INTEGER NOT NULL DEFAULT 0,
                trashed INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (notebook_id) REFERENCES notebooks(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS tags (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL UNIQUE,
                color TEXT NOT NULL DEFAULT '#7fb59a',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS note_tags (
                note_id TEXT NOT NULL,
                tag_id TEXT NOT NULL,
                PRIMARY KEY (note_id, tag_id),
                FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
                FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_notes_notebook ON notes(notebook_id);
            CREATE INDEX IF NOT EXISTS idx_notes_updated ON notes(updated_at);
            CREATE INDEX IF NOT EXISTS idx_notes_trashed ON notes(trashed);
            CREATE INDEX IF NOT EXISTS idx_notes_pinned ON notes(pinned);
            CREATE INDEX IF NOT EXISTS idx_notebooks_parent ON notebooks(parent_id);
            CREATE INDEX IF NOT EXISTS idx_note_tags_tag ON note_tags(tag_id);
        "#,
        kind: MigrationKind::Up,
    }];

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:slate.db", migrations)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![check_for_update, install_update])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
