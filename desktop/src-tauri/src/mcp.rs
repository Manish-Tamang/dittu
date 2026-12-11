use serde_json::{Value, json};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader, Lines};
use tokio::process::{ChildStdin, ChildStdout, Command};
use tokio::sync::oneshot;

use crate::error::{Error, Result};

const PROTOCOL_VERSION: &str = "2025-06-18";
const INITIALIZE_ID: u64 = 1;
const CALL_ID: u64 = 2;

pub struct ToolCall {
    pub name: &'static str,
    pub arguments: Value,
}

type StdoutLines = Lines<BufReader<ChildStdout>>;

fn missing(stream: &str) -> Error {
    Error::Dittu(format!("Could not open dittu's {stream}"))
}

pub async fn call_tool<F>(
    mut command: Command,
    call: ToolCall,
    on_log: F,
    cancel: oneshot::Receiver<()>,
) -> Result<Value>
where
    F: Fn(String) + Send + 'static,
{
    let mut child = command.spawn()?;
    let stdin = child.stdin.take().ok_or_else(|| missing("stdin"))?;
    let stdout = child.stdout.take().ok_or_else(|| missing("stdout"))?;
    let stderr = child.stderr.take().ok_or_else(|| missing("stderr"))?;

    let logs = tokio::spawn(async move {
        let mut lines = BufReader::new(stderr).lines();
        while let Ok(Some(line)) = lines.next_line().await {
            on_log(line);
        }
    });

    let result = tokio::select! {
        result = session(stdin, stdout, call) => result,
        _ = cancel => Err(Error::Cancelled),
    };

    let _ = child.kill().await;
    let _ = logs.await;
    result
}

async fn session(mut stdin: ChildStdin, stdout: ChildStdout, call: ToolCall) -> Result<Value> {
    let mut lines = BufReader::new(stdout).lines();
    send(
        &mut stdin,
        json!({
            "jsonrpc": "2.0",
            "id": INITIALIZE_ID,
            "method": "initialize",
            "params": {
                "protocolVersion": PROTOCOL_VERSION,
                "capabilities": {},
                "clientInfo": { "name": "dittu-desktop", "version": env!("CARGO_PKG_VERSION") }
            }
        }),
    )
    .await?;
    response(&mut lines, INITIALIZE_ID).await?;
    send(
        &mut stdin,
        json!({ "jsonrpc": "2.0", "method": "notifications/initialized" }),
    )
    .await?;
    send(
        &mut stdin,
        json!({
            "jsonrpc": "2.0",
            "id": CALL_ID,
            "method": "tools/call",
            "params": { "name": call.name, "arguments": call.arguments }
        }),
    )
    .await?;
    tool_result(response(&mut lines, CALL_ID).await?)
}

async fn send(stdin: &mut ChildStdin, message: Value) -> Result<()> {
    let mut bytes = serde_json::to_vec(&message)?;
    bytes.push(b'\n');
    stdin.write_all(&bytes).await?;
    stdin.flush().await?;
    Ok(())
}

async fn response(lines: &mut StdoutLines, id: u64) -> Result<Value> {
    while let Some(line) = lines.next_line().await? {
        let Ok(message) = serde_json::from_str::<Value>(&line) else {
            continue;
        };
        if message.get("method").is_some() || message.get("id").and_then(Value::as_u64) != Some(id) {
            continue;
        }
        if let Some(error) = message.get("error") {
            let text = error
                .get("message")
                .and_then(Value::as_str)
                .unwrap_or("dittu returned an error");
            return Err(Error::Dittu(text.into()));
        }
        return message
            .get("result")
            .cloned()
            .ok_or_else(|| Error::Dittu("dittu sent an empty response".into()));
    }
    Err(Error::Dittu(
        "dittu exited before answering. Check the dittu command in Settings and run the doctor.".into(),
    ))
}

fn tool_result(result: Value) -> Result<Value> {
    let text = result
        .get("content")
        .and_then(Value::as_array)
        .and_then(|content| content.iter().find_map(|item| item.get("text").and_then(Value::as_str)))
        .unwrap_or_default()
        .to_string();
    if result.get("isError").and_then(Value::as_bool) == Some(true) {
        return Err(Error::Dittu(text));
    }
    match result.get("structuredContent") {
        Some(structured) => Ok(structured.clone()),
        None => Ok(serde_json::from_str(&text)?),
    }
}
