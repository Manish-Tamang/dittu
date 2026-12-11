use std::collections::HashMap;
use std::fs;
use std::io::Cursor;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::thread;

use tiny_http::{Header, Response, Server};

use crate::error::{Error, Result};

const EXTRACT_QUERY: &str = "dittu-extract";
const EXTRACT_SCRIPT: &str = include_str!("../inject/extract.js");

#[derive(Default)]
pub struct PreviewServers {
    ports: Mutex<HashMap<PathBuf, u16>>,
}

fn origin(port: u16) -> String {
    format!("http://127.0.0.1:{port}")
}

impl PreviewServers {
    pub fn origin_for(&self, dir: &Path) -> Result<String> {
        let mut ports = self
            .ports
            .lock()
            .map_err(|_| Error::Invalid("Preview server state is poisoned".into()))?;
        if let Some(port) = ports.get(dir) {
            return Ok(origin(*port));
        }
        let server = Server::http("127.0.0.1:0").map_err(|error| Error::Invalid(error.to_string()))?;
        let port = server
            .server_addr()
            .to_ip()
            .map(|address| address.port())
            .ok_or_else(|| Error::Invalid("Preview server has no TCP port".into()))?;
        let root = dir.to_path_buf();
        thread::spawn(move || serve(&server, &root));
        ports.insert(dir.to_path_buf(), port);
        Ok(origin(port))
    }
}

fn serve(server: &Server, root: &Path) {
    for request in server.incoming_requests() {
        let response = respond(root, request.url());
        let _ = request.respond(response);
    }
}

fn not_found() -> Response<Cursor<Vec<u8>>> {
    Response::from_data(b"Not found".to_vec()).with_status_code(404)
}

fn respond(root: &Path, url: &str) -> Response<Cursor<Vec<u8>>> {
    let (path, query) = url.split_once('?').unwrap_or((url, ""));
    let path = percent_decode(path);
    if path.split('/').any(|segment| segment == "..") {
        return not_found();
    }
    let Some(file) = resolve(root, path.trim_start_matches('/')) else {
        return not_found();
    };
    let Ok(mut body) = fs::read(&file) else {
        return not_found();
    };
    let content_type = content_type(&file);
    if content_type.starts_with("text/html") && query.split('&').any(|part| part == EXTRACT_QUERY) {
        body = inject(&body);
    }
    let response = Response::from_data(body);
    match Header::from_bytes("Content-Type", content_type) {
        Ok(header) => response.with_header(header),
        Err(()) => response,
    }
}

fn resolve(root: &Path, path: &str) -> Option<PathBuf> {
    let preview = root.join("preview");
    [preview.join(path).join("index.html"), preview.join(path), root.join(path)]
        .into_iter()
        .find(|candidate| candidate.is_file())
}

fn inject(html: &[u8]) -> Vec<u8> {
    let script = format!("<script>{EXTRACT_SCRIPT}</script>");
    let text = String::from_utf8_lossy(html);
    match text.rfind("</body>") {
        Some(index) => format!("{}{script}{}", &text[..index], &text[index..]).into_bytes(),
        None => format!("{text}{script}").into_bytes(),
    }
}

fn percent_decode(input: &str) -> String {
    let bytes = input.as_bytes();
    let mut decoded = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        let hex = bytes
            .get(index + 1..index + 3)
            .and_then(|pair| std::str::from_utf8(pair).ok())
            .and_then(|pair| u8::from_str_radix(pair, 16).ok());
        match (bytes[index], hex) {
            (b'%', Some(value)) => {
                decoded.push(value);
                index += 3;
            }
            (byte, _) => {
                decoded.push(byte);
                index += 1;
            }
        }
    }
    String::from_utf8_lossy(&decoded).into_owned()
}

fn content_type(path: &Path) -> &'static str {
    match path.extension().and_then(|ext| ext.to_str()).unwrap_or_default() {
        "html" => "text/html; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "js" | "mjs" => "text/javascript; charset=utf-8",
        "json" => "application/json",
        "svg" => "image/svg+xml",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "webp" => "image/webp",
        "avif" => "image/avif",
        "gif" => "image/gif",
        "ico" => "image/x-icon",
        "woff2" => "font/woff2",
        "woff" => "font/woff",
        "ttf" => "font/ttf",
        "otf" => "font/otf",
        "mp4" => "video/mp4",
        "webm" => "video/webm",
        _ => "application/octet-stream",
    }
}
