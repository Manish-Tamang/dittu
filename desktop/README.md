# dittu desktop

A Windows app for [dittu](https://github.com/Manish-Tamang/dittu): paste a URL, watch the clone happen live, then compare it against the original, browse the cloned page and read its design system.

Built with Tauri 2 (Rust) and React. The Rust side runs `dittu mcp` for every job and talks to it over the Model Context Protocol, so the app produces exactly what the CLI does.

## What it does

- **New clone**: URL, frameworks (Next.js, Astro, preview only), original CSS or Tailwind, pages to crawl, elements to remove, optional build and score. Progress streams in live, and several clones can run at once.
- **Compare**: original and clone screenshots with a swipe slider, side by side, or the pixel diff with the worst regions outlined. Per page, width and target.
- **Live preview**: the cloned page served locally, at desktop, tablet and mobile widths.
- **Design system**: colours, fonts, type scale, radii and shadows measured from the rendered clone, with CSS tokens to copy.
- **Report**: every score, output folders, warnings. Re-score the preview or build and score the Next.js and Astro projects.
- **Library**: every clone you made, plus folders cloned with the CLI (Open folder).

## Requirements

Everything builds inside WSL (Ubuntu 26.04), including the Windows installer.

- [Rust](https://rustup.rs) 1.88 or newer, with the Windows target: `rustup target add x86_64-pc-windows-msvc`
- [cargo-xwin](https://github.com/rust-cross/cargo-xwin): `cargo install --locked cargo-xwin`
- Node.js 20.11+ and pnpm
- System packages:

```bash
sudo apt install build-essential pkg-config clang lld llvm nsis libwebkit2gtk-4.1-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev libxdo-dev
```

Tauri is pinned to 2.12: `tauri-plugin-dialog` 2.8 still uses GTK 0.18, which conflicts with Tauri 2.13 on Linux.

## Develop

Runs the app as a Linux window through WSLg, with hot reload:

```bash
pnpm install
pnpm tauri dev
```

## Build the Windows installer

```bash
pnpm build:windows
```

The first run downloads the MSVC CRT and Windows SDK headers. The installer lands in `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/`; open it from Windows Explorer at `\\wsl.localhost\Ubuntu\...` to install. Only the NSIS `.exe` installer can be cross-built; build on Windows with `pnpm tauri build` for an `.msi`.

The Windows app needs Node.js installed on Windows too, because it runs dittu through `npx`.

## Settings

- **dittu command**: defaults to `npx.cmd -y @manishtamang/dittu@latest`. To use a local checkout of this repo, set it to `node C:\path\to\dittu\scripts\dittu.mjs` (run `pnpm build` in the repo first).
- **Clone folder**: defaults to `Documents\dittu`. Each clone goes into a subfolder named after the site.
- **Doctor**: runs `dittu doctor` with the saved command to check Node.js, Chromium and build tooling.

The first clone can take a while: `npx` downloads dittu, and dittu downloads Chromium.

## Layout

```
src/                       React UI
  components/ui/           buttons, fields, toggles, badges
  components/layout/       sidebar, page header
  components/clone/        clone form, live log
  components/detail/       compare, diff, live preview, design system, report
  components/library/      library cards
  hooks/  state/  views/   data hooks, app state, screens
  lib/                     typed IPC, formatting, log parsing, tokens
src-tauri/
  src/mcp.rs               MCP client over stdio
  src/jobs.rs              clone and verify jobs, cancel, events
  src/library.rs           reads dittu.json and report.json from disk
  src/preview_server.rs    local server for live preview and design-system extraction
  src/settings.rs          dittu command and clone folder
  inject/extract.js        measures the design system inside the served page
```
