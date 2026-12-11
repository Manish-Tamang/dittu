mod commands;
mod dittu;
mod error;
mod jobs;
mod library;
mod mcp;
mod preview_server;
mod settings;

use jobs::Jobs;
use preview_server::PreviewServers;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .manage(Jobs::default())
        .manage(PreviewServers::default())
        .invoke_handler(tauri::generate_handler![
            commands::get_settings,
            commands::save_settings,
            commands::run_doctor,
            commands::list_clones,
            commands::read_clone,
            commands::import_clone,
            commands::remove_clone,
            commands::start_clone,
            commands::start_verify,
            commands::cancel_job,
            commands::preview_origin,
        ])
        .run(tauri::generate_context!())
        .unwrap_or_else(|error| panic!("dittu failed to start: {error}"));
}
