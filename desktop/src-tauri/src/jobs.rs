use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::Mutex;
use std::sync::atomic::{AtomicU64, Ordering};

use serde::{Deserialize, Serialize};
use serde_json::Value;
use tauri::{AppHandle, Emitter, Manager};
use tokio::sync::oneshot;

use crate::dittu;
use crate::error::{Error, Result};
use crate::library;
use crate::mcp::{self, ToolCall};
use crate::settings::Settings;

pub const LOG_EVENT: &str = "job:log";
pub const FINISHED_EVENT: &str = "job:finished";

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Framework {
    Next,
    Astro,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Styling {
    Css,
    Tailwind,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Target {
    Preview,
    Next,
    Astro,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CloneOptions {
    pub url: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub out_dir: Option<String>,
    pub frameworks: Vec<Framework>,
    pub styling: Styling,
    pub pages: u8,
    pub build: bool,
    pub remove: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub wait_ms: Option<u32>,
}

pub enum JobRequest {
    Clone(CloneOptions),
    Verify { out_dir: String, targets: Vec<Target> },
}

impl JobRequest {
    fn tool_call(&self) -> Result<ToolCall> {
        Ok(match self {
            Self::Clone(options) => ToolCall {
                name: "clone_website",
                arguments: serde_json::to_value(options)?,
            },
            Self::Verify { out_dir, targets } => ToolCall {
                name: "verify_clone",
                arguments: serde_json::json!({ "outDir": out_dir, "targets": targets }),
            },
        })
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LogEvent {
    pub job_id: String,
    pub line: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(tag = "status", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum FinishedEvent {
    Succeeded { job_id: String, out_dir: String },
    Failed { job_id: String, error: String },
    Cancelled { job_id: String },
}

#[derive(Default)]
pub struct Jobs {
    next_id: AtomicU64,
    cancels: Mutex<HashMap<String, oneshot::Sender<()>>>,
}

fn out_dir_of(result: &Value) -> Result<String> {
    result
        .get("outDir")
        .and_then(Value::as_str)
        .map(String::from)
        .ok_or_else(|| Error::Dittu("dittu did not report an output folder".into()))
}

fn finished_event(app: &AppHandle, job_id: String, result: Result<Value>) -> FinishedEvent {
    let registered = result.and_then(|value| {
        let out_dir = out_dir_of(&value)?;
        library::add(app, &PathBuf::from(&out_dir))?;
        Ok(out_dir)
    });
    match registered {
        Ok(out_dir) => FinishedEvent::Succeeded { job_id, out_dir },
        Err(Error::Cancelled) => FinishedEvent::Cancelled { job_id },
        Err(error) => FinishedEvent::Failed {
            job_id,
            error: error.to_string(),
        },
    }
}

impl Jobs {
    pub fn start(&self, app: AppHandle, request: JobRequest) -> Result<String> {
        let settings = Settings::load(&app);
        let command = dittu::command(&settings, &["mcp"])?;
        let call = request.tool_call()?;
        let job_id = format!("job-{}", self.next_id.fetch_add(1, Ordering::Relaxed) + 1);
        let (cancel_tx, cancel_rx) = oneshot::channel();
        self.cancels
            .lock()
            .map_err(|_| Error::Invalid("Job state is poisoned".into()))?
            .insert(job_id.clone(), cancel_tx);

        let id = job_id.clone();
        tauri::async_runtime::spawn(async move {
            let log_app = app.clone();
            let log_id = id.clone();
            let on_log = move |line: String| {
                let _ = log_app.emit(LOG_EVENT, LogEvent { job_id: log_id.clone(), line });
            };
            let result = mcp::call_tool(command, call, on_log, cancel_rx).await;
            if let Ok(mut cancels) = app.state::<Jobs>().cancels.lock() {
                cancels.remove(&id);
            }
            let event = finished_event(&app, id, result);
            let _ = app.emit(FINISHED_EVENT, event);
        });
        Ok(job_id)
    }

    pub fn cancel(&self, job_id: &str) {
        let sender = self.cancels.lock().ok().and_then(|mut cancels| cancels.remove(job_id));
        if let Some(sender) = sender {
            let _ = sender.send(());
        }
    }
}
