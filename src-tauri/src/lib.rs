mod converter;
mod models;
mod tools;

use std::path::PathBuf;
use tauri::AppHandle;

use crate::models::{BatchRunResult, JobMode, RomInfo, ToolCheckResult};

#[tauri::command]
async fn check_tools(app: AppHandle) -> ToolCheckResult {
    tools::resolve_tools(&app).to_check_result()
}

#[tauri::command]
async fn inspect_paths(app: AppHandle, paths: Vec<String>) -> Vec<RomInfo> {
    let resolved = tools::resolve_tools(&app);
    let files = converter::collect_rom_files(&paths);
    let mut infos = Vec::with_capacity(files.len());
    for file in files {
        infos.push(converter::inspect_rom(&resolved, &file).await);
    }
    infos
}

#[tauri::command]
async fn run_jobs(
    app: AppHandle,
    paths: Vec<String>,
    mode: JobMode,
    output_dir: Option<String>,
) -> Result<BatchRunResult, String> {
    let resolved = tools::resolve_tools(&app);
    let check = resolved.to_check_result();
    if !check.ready {
        return Err(format!(
            "缺少底层工具（ctrtool / makerom / decrypt）。{}",
            check.search_hint
        ));
    }
    let out_path = output_dir.filter(|s| !s.trim().is_empty()).map(PathBuf::from);
    Ok(converter::run_batch(&app, &resolved, &paths, mode, out_path.as_deref()).await)
}

#[tauri::command]
async fn open_folder(path: String) -> Result<(), String> {
    let target = PathBuf::from(&path);
    if !target.exists() {
        return Err(format!("目录不存在：{path}"));
    }

    #[cfg(target_os = "windows")]
    let status = std::process::Command::new("explorer").arg(&target).spawn();

    #[cfg(target_os = "macos")]
    let status = std::process::Command::new("open").arg(&target).spawn();

    #[cfg(target_os = "linux")]
    let status = std::process::Command::new("xdg-open").arg(&target).spawn();

    status.map_err(|e| format!("无法打开目录：{e}"))?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            check_tools,
            inspect_paths,
            run_jobs,
            open_folder
        ])
        .run(tauri::generate_context!())
        .expect("error while running 3DS ROM Toolbox");
}
