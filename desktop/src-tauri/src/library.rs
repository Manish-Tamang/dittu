use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use serde_json::Value;
use tauri::{AppHandle, Manager};

use crate::error::{Error, Result};

const LIBRARY_FILE: &str = "library.json";
const MANIFEST_FILE: &str = "dittu.json";
const REPORT_FILE: &str = "report/report.json";
const PASS_SCORE: f64 = 95.0;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PageRef {
    pub route: String,
    pub url: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Band {
    pub y: f64,
    pub height: f64,
    pub score: f64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct ManifestFile {
    start_url: String,
    #[serde(default)]
    pages: Vec<PageRef>,
    #[serde(default)]
    frameworks: Vec<String>,
    #[serde(default)]
    styling: Option<String>,
    #[serde(default)]
    created_at: Option<String>,
    #[serde(default)]
    warnings: BTreeMap<String, Vec<String>>,
    #[serde(default)]
    failed_assets: Vec<Value>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct DiffFile {
    score: f64,
    #[serde(default)]
    worst_bands: Vec<Band>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct ResultFile {
    target: String,
    route: String,
    width: u32,
    diff: DiffFile,
    #[serde(default)]
    diff_image: Option<String>,
}

#[derive(Debug, Default, Deserialize)]
struct ReportFile {
    #[serde(default)]
    results: Vec<ResultFile>,
    #[serde(default)]
    errors: Vec<Value>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Shot {
    pub target: String,
    pub route: String,
    pub width: u32,
    pub score: f64,
    pub reference: Option<String>,
    pub capture: Option<String>,
    pub diff: Option<String>,
    pub worst_bands: Vec<Band>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Outputs {
    pub preview: Option<String>,
    pub next: Option<String>,
    pub astro: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CloneEntry {
    pub out_dir: String,
    pub url: String,
    pub host: String,
    pub created_at: Option<String>,
    pub styling: Option<String>,
    pub pages: Vec<PageRef>,
    pub frameworks: Vec<String>,
    pub outputs: Outputs,
    pub shots: Vec<Shot>,
    pub lowest: Option<f64>,
    pub passed: Option<bool>,
    pub errors: Vec<String>,
    pub warnings: BTreeMap<String, Vec<String>>,
    pub failed_assets: usize,
}

fn host_of(url: &str) -> String {
    let without_scheme = url.split_once("://").map_or(url, |(_, rest)| rest);
    let host = without_scheme.split(['/', '?', '#']).next().unwrap_or(without_scheme);
    host.strip_prefix("www.").unwrap_or(host).to_string()
}

fn existing(path: PathBuf) -> Option<String> {
    path.exists().then(|| path.to_string_lossy().into_owned())
}

fn page_name(route: &str) -> String {
    let trimmed = route.trim_matches('/');
    if trimmed.is_empty() { "home".into() } else { trimmed.replace('/', "-") }
}

fn shot_name(result: &ResultFile) -> String {
    let prefix = format!("{}-", result.target);
    result
        .diff_image
        .as_deref()
        .and_then(|image| Path::new(image).file_name()?.to_str())
        .and_then(|file| file.strip_suffix(".diff.png"))
        .and_then(|stem| stem.strip_prefix(&prefix))
        .and_then(|stem| stem.rsplit_once('@'))
        .map_or_else(|| page_name(&result.route), |(name, _)| name.to_string())
}

fn percent(score: f64) -> f64 {
    (score * 10_000.0).round() / 100.0
}

fn to_shot(dir: &Path, result: &ResultFile) -> Shot {
    let name = shot_name(result);
    let file = format!("{}-{name}@{}", result.target, result.width);
    Shot {
        target: result.target.clone(),
        route: result.route.clone(),
        width: result.width,
        score: percent(result.diff.score),
        reference: existing(dir.join("reference").join(format!("{name}@{}.png", result.width))),
        capture: existing(dir.join("report").join(format!("{file}.png"))),
        diff: existing(dir.join("report").join(format!("{file}.diff.png"))),
        worst_bands: result.diff.worst_bands.clone(),
    }
}

fn read_json<T: for<'de> Deserialize<'de>>(path: &Path) -> Result<T> {
    Ok(serde_json::from_slice(&fs::read(path)?)?)
}

pub fn read_clone(dir: &Path) -> Result<CloneEntry> {
    let manifest: ManifestFile = read_json(&dir.join(MANIFEST_FILE))
        .map_err(|_| Error::Invalid(format!("{} is not a dittu clone (no {MANIFEST_FILE})", dir.display())))?;
    let report: ReportFile = read_json(&dir.join(REPORT_FILE)).unwrap_or_default();
    let shots: Vec<Shot> = report.results.iter().map(|result| to_shot(dir, result)).collect();
    let lowest = shots.iter().map(|shot| shot.score).reduce(f64::min);
    let errors = report
        .errors
        .iter()
        .map(|error| error.as_str().map_or_else(|| error.to_string(), String::from))
        .collect();

    Ok(CloneEntry {
        out_dir: dir.to_string_lossy().into_owned(),
        host: host_of(&manifest.start_url),
        url: manifest.start_url,
        created_at: manifest.created_at,
        styling: manifest.styling,
        pages: manifest.pages,
        frameworks: manifest.frameworks,
        outputs: Outputs {
            preview: existing(dir.join("preview")),
            next: existing(dir.join("next")),
            astro: existing(dir.join("astro")),
        },
        shots,
        lowest,
        passed: lowest.map(|score| score >= PASS_SCORE),
        errors,
        warnings: manifest.warnings,
        failed_assets: manifest.failed_assets.len(),
    })
}

fn library_path(app: &AppHandle) -> Result<PathBuf> {
    Ok(app.path().app_data_dir()?.join(LIBRARY_FILE))
}

fn load_dirs(app: &AppHandle) -> Vec<PathBuf> {
    library_path(app)
        .ok()
        .and_then(|path| fs::read(path).ok())
        .and_then(|bytes| serde_json::from_slice(&bytes).ok())
        .unwrap_or_default()
}

fn save_dirs(app: &AppHandle, dirs: &[PathBuf]) -> Result<()> {
    let path = library_path(app)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    fs::write(path, serde_json::to_vec_pretty(dirs)?)?;
    Ok(())
}

fn allow_assets(app: &AppHandle, dir: &Path) -> Result<()> {
    app.asset_protocol_scope().allow_directory(dir, true)?;
    Ok(())
}

pub fn open(app: &AppHandle, dir: &Path) -> Result<CloneEntry> {
    let entry = read_clone(dir)?;
    allow_assets(app, dir)?;
    Ok(entry)
}

pub fn list(app: &AppHandle) -> Vec<CloneEntry> {
    let mut entries: Vec<CloneEntry> = load_dirs(app).iter().filter_map(|dir| open(app, dir).ok()).collect();
    entries.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    entries
}

pub fn add(app: &AppHandle, dir: &Path) -> Result<CloneEntry> {
    let entry = open(app, dir)?;
    let mut dirs = load_dirs(app);
    if !dirs.iter().any(|known| known == dir) {
        dirs.push(dir.to_path_buf());
        save_dirs(app, &dirs)?;
    }
    Ok(entry)
}

pub fn remove(app: &AppHandle, dir: &Path) -> Result<()> {
    let dirs: Vec<PathBuf> = load_dirs(app).into_iter().filter(|known| known != dir).collect();
    save_dirs(app, &dirs)
}
