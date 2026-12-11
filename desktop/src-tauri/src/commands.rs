use std::path::PathBuf;

use tauri::{AppHandle, State};

use crate::dittu;
use crate::error::Result;
use crate::jobs::{CloneOptions, JobRequest, Jobs, Target};
use crate::library::{self, CloneEntry};
use crate::preview_server::PreviewServers;
use crate::settings::Settings;

#[tauri::command]
pub fn get_settings(app: AppHandle) -> Settings {
    Settings::load(&app)
}

#[tauri::command]
pub fn save_settings(app: AppHandle, settings: Settings) -> Result<()> {
    settings.invocation()?;
    settings.save(&app)
}

#[tauri::command]
pub async fn run_doctor(app: AppHandle) -> Result<String> {
    dittu::doctor(&Settings::load(&app)).await
}

#[tauri::command]
pub fn list_clones(app: AppHandle) -> Vec<CloneEntry> {
    library::list(&app)
}

#[tauri::command]
pub fn read_clone(app: AppHandle, out_dir: PathBuf) -> Result<CloneEntry> {
    library::open(&app, &out_dir)
}

#[tauri::command]
pub fn import_clone(app: AppHandle, out_dir: PathBuf) -> Result<CloneEntry> {
    library::add(&app, &out_dir)
}

#[tauri::command]
pub fn remove_clone(app: AppHandle, out_dir: PathBuf) -> Result<()> {
    library::remove(&app, &out_dir)
}

#[tauri::command]
pub fn start_clone(app: AppHandle, jobs: State<'_, Jobs>, options: CloneOptions) -> Result<String> {
    jobs.start(app, JobRequest::Clone(options))
}

#[tauri::command]
pub fn start_verify(app: AppHandle, jobs: State<'_, Jobs>, out_dir: String, targets: Vec<Target>) -> Result<String> {
    jobs.start(app, JobRequest::Verify { out_dir, targets })
}

#[tauri::command]
pub fn cancel_job(jobs: State<'_, Jobs>, job_id: String) {
    jobs.cancel(&job_id);
}

#[tauri::command]
pub fn preview_origin(servers: State<'_, PreviewServers>, out_dir: PathBuf) -> Result<String> {
    servers.origin_for(&out_dir)
}
