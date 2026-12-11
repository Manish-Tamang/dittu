use std::fs;
use std::process::Stdio;

use tokio::process::Command;

use crate::error::Result;
use crate::settings::Settings;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

pub fn command(settings: &Settings, args: &[&str]) -> Result<Command> {
    let invocation = settings.invocation()?;
    fs::create_dir_all(&settings.workspace)?;
    let mut command = Command::new(invocation.program);
    command
        .args(invocation.args)
        .args(args)
        .current_dir(&settings.workspace)
        .env("NO_COLOR", "1")
        .env("FORCE_COLOR", "0")
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    #[cfg(windows)]
    command.creation_flags(CREATE_NO_WINDOW);
    Ok(command)
}

pub async fn doctor(settings: &Settings) -> Result<String> {
    let mut command = command(settings, &["doctor"])?;
    command.stdin(Stdio::null());
    let output = command.output().await?;
    let mut text = String::from_utf8_lossy(&output.stdout).into_owned();
    text.push_str(&String::from_utf8_lossy(&output.stderr));
    Ok(text)
}
