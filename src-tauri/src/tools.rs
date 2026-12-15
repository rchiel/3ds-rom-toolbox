use std::env;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

use crate::models::{ToolBinaryStatus, ToolCheckResult};

#[derive(Debug, Clone)]
pub struct ResolvedTools {
    pub platform: String,
    pub ctrtool: Option<PathBuf>,
    pub makerom: Option<PathBuf>,
    pub decrypt: Option<PathBuf>,
    pub seeddb: Option<PathBuf>,
    pub search_dirs: Vec<PathBuf>,
}

pub fn platform_key() -> String {
    let os = match env::consts::OS {
        "windows" => "windows",
        "macos" => "macos",
        "linux" => "linux",
        other => other,
    };
    let arch = match env::consts::ARCH {
        "x86_64" => "x64",
        "aarch64" => "arm64",
        other => other,
    };
    format!("{os}-{arch}")
}

fn candidate_bin_dirs(app: &AppHandle, platform: &str) -> Vec<PathBuf> {
    let mut dirs = Vec::new();

    if let Ok(res_dir) = app.path().resource_dir() {
        dirs.push(res_dir.join("bin").join(platform));
        dirs.push(res_dir.join("bin"));
        dirs.push(res_dir.join("resources").join("bin").join(platform));
        dirs.push(res_dir.join("resources").join("bin"));
    }

    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    dirs.push(manifest_dir.join("resources").join("bin").join(platform));
    dirs.push(manifest_dir.join("resources").join("bin"));

    if let Ok(exe) = env::current_exe() {
        if let Some(exe_dir) = exe.parent() {
            dirs.push(exe_dir.join("bin").join(platform));
            dirs.push(exe_dir.join("bin"));
            dirs.push(exe_dir.join("resources").join("bin").join(platform));
            dirs.push(exe_dir.join("resources").join("bin"));
        }
    }

    dirs
}

fn find_in_path(names: &[&str]) -> Option<PathBuf> {
    let path_var = env::var_os("PATH")?;
    for dir in env::split_paths(&path_var) {
        for name in names {
            let candidate = dir.join(name);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }
    None
}

fn find_tool(dirs: &[PathBuf], names: &[&str]) -> Option<PathBuf> {
    for dir in dirs {
        for name in names {
            let candidate = dir.join(name);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }
    find_in_path(names)
}

fn find_data_file(dirs: &[PathBuf], name: &str) -> Option<PathBuf> {
    for dir in dirs {
        let candidate = dir.join(name);
        if candidate.is_file() {
            return Some(candidate);
        }
    }
    None
}

pub fn resolve_tools(app: &AppHandle) -> ResolvedTools {
    let platform = platform_key();
    let dirs = candidate_bin_dirs(app, &platform);

    #[cfg(windows)]
    let (ctr_names, mk_names, dec_names): (&[&str], &[&str], &[&str]) = (
        &["ctrtool.exe"],
        &["makerom.exe"],
        &["decrypt.exe", "ctrdecrypt.exe"],
    );

    #[cfg(not(windows))]
    let (ctr_names, mk_names, dec_names): (&[&str], &[&str], &[&str]) = (
        &["ctrtool"],
        &["makerom"],
        &["ctrdecrypt", "decrypt"],
    );

    let ctrtool = find_tool(&dirs, ctr_names);
    let makerom = find_tool(&dirs, mk_names);
    let decrypt = find_tool(&dirs, dec_names);
    let seeddb = find_data_file(&dirs, "seeddb.bin");

    ResolvedTools {
        platform,
        ctrtool,
        makerom,
        decrypt,
        seeddb,
        search_dirs: dirs,
    }
}

impl ResolvedTools {
    pub fn to_check_result(&self) -> ToolCheckResult {
        let to_status = |name: &str, path: &Option<PathBuf>| ToolBinaryStatus {
            name: name.to_string(),
            found: path.is_some(),
            path: path.as_ref().map(|p| p.display().to_string()),
        };

        let ready = self.ctrtool.is_some() && self.makerom.is_some() && self.decrypt.is_some();
        let search_hint = self
            .search_dirs
            .first()
            .map(|p| format!("工具查找目录：{}", p.display()))
            .unwrap_or_else(|| "请将 ctrtool / makerom / ctrdecrypt 放入 resources/bin 对应平台目录".to_string());

        ToolCheckResult {
            platform: self.platform.clone(),
            ready,
            ctrtool: to_status("ctrtool", &self.ctrtool),
            makerom: to_status("makerom", &self.makerom),
            decrypt: to_status("decrypt / ctrdecrypt", &self.decrypt),
            seeddb: to_status("seeddb.bin", &self.seeddb),
            search_hint,
        }
    }
}

pub fn ensure_executable(path: &Path) {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        if let Ok(meta) = std::fs::metadata(path) {
            let mut perms = meta.permissions();
            let mode = perms.mode();
            if mode & 0o111 == 0 {
                perms.set_mode(mode | 0o755);
                let _ = std::fs::set_permissions(path, perms);
            }
        }
    }
    #[cfg(not(unix))]
    {
        let _ = path;
    }
}
