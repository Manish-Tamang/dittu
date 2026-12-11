use std::fs;
use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::error::{Error, Result};

const SETTINGS_FILE: &str = "settings.json";
const WORKSPACE_FOLDER: &str = "dittu";

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub command: String,
    pub workspace: PathBuf,
}

pub struct Invocation {
    pub program: String,
    pub args: Vec<String>,
}

fn default_command() -> String {
    let npx = if cfg!(windows) { "npx.cmd" } else { "npx" };
    format!("{npx} -y @manishtamang/dittu@latest")
}

fn settings_path(app: &AppHandle) -> Result<PathBuf> {
    Ok(app.path().app_config_dir()?.join(SETTINGS_FILE))
}

impl Settings {
    fn defaults(app: &AppHandle) -> Self {
        let base = app
            .path()
            .document_dir()
            .unwrap_or_else(|_| std::env::temp_dir());
        Self {
            command: default_command(),
            workspace: base.join(WORKSPACE_FOLDER),
        }
    }

    pub fn load(app: &AppHandle) -> Self {
        settings_path(app)
            .ok()
            .and_then(|path| fs::read(path).ok())
            .and_then(|bytes| serde_json::from_slice(&bytes).ok())
            .unwrap_or_else(|| Self::defaults(app))
    }

    pub fn save(&self, app: &AppHandle) -> Result<()> {
        let path = settings_path(app)?;
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent)?;
        }
        fs::write(path, serde_json::to_vec_pretty(self)?)?;
        Ok(())
    }

    pub fn invocation(&self) -> Result<Invocation> {
        let mut parts = self.command.split_whitespace().map(String::from);
        let program = parts
            .next()
            .ok_or_else(|| Error::Invalid("The dittu command in Settings is empty".into()))?;
        Ok(Invocation {
            program,
            args: parts.collect(),
        })
    }
}
