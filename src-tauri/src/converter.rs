use std::collections::{HashMap, HashSet};
use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use std::process::Stdio;

use chrono::Local;
use regex::Regex;
use tauri::{AppHandle, Emitter};
use tokio::io::AsyncWriteExt;
use tokio::process::Command;

use crate::models::{
    BatchRunResult, JobItemResult, JobMode, LogEventPayload, ProgressEventPayload, RomInfo, RomKind,
};
use crate::tools::{ensure_executable, ResolvedTools};

#[derive(Debug, Clone)]
struct ContentEntry {
    index: u32,
    content_id: u32,
    encrypted: bool,
}

#[derive(Debug, Clone)]
struct ParsedCia {
    info: RomInfo,
    contents: Vec<ContentEntry>,
}

pub fn emit_log(app: &AppHandle, level: &str, message: impl Into<String>) {
    emit_log_coded(app, level, None, Vec::new(), message);
}

pub fn emit_log_coded(
    app: &AppHandle,
    level: &str,
    code: Option<&str>,
    params: Vec<String>,
    message: impl Into<String>,
) {
    let payload = LogEventPayload {
        timestamp: Local::now().format("%H:%M:%S").to_string(),
        level: level.to_string(),
        message: message.into(),
        code: code.map(|s| s.to_string()),
        params,
    };
    let _ = app.emit("converter-log", payload);
}

pub fn emit_progress(app: &AppHandle, current: usize, total: usize, file_name: &str, stage: &str) {
    let payload = ProgressEventPayload {
        current,
        total,
        file_name: file_name.to_string(),
        stage: stage.to_string(),
    };
    let _ = app.emit("converter-progress", payload);
}

fn create_cmd(exe: &Path) -> Command {
    let mut cmd = Command::new(exe);
    #[cfg(windows)]
    {
        // CREATE_NO_WINDOW prevents flashing console windows on Windows.
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    cmd
}

async fn run_external(
    exe: &Path,
    args: &[String],
    cwd: &Path,
    stdin_bytes: Option<&[u8]>,
) -> Result<(i32, String, String), String> {
    let mut cmd = create_cmd(exe);
    cmd.args(args)
        .current_dir(cwd)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());

    if stdin_bytes.is_some() {
        cmd.stdin(Stdio::piped());
    } else {
        cmd.stdin(Stdio::null());
    }

    let mut child = cmd
        .spawn()
        .map_err(|e| format!("无法启动 {}：{}", exe.display(), e))?;

    if let Some(bytes) = stdin_bytes {
        if let Some(mut stdin) = child.stdin.take() {
            let _ = stdin.write_all(bytes).await;
            let _ = stdin.shutdown().await;
        }
    }

    let output = child
        .wait_with_output()
        .await
        .map_err(|e| format!("等待 {} 执行失败：{}", exe.display(), e))?;

    let code = output.status.code().unwrap_or(-1);
    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();
    Ok((code, stdout, stderr))
}

pub fn collect_rom_files(paths: &[String]) -> Vec<PathBuf> {
    let mut out = Vec::new();
    for raw in paths {
        let p = PathBuf::from(raw);
        if p.is_file() {
            if is_supported_rom(&p) {
                out.push(p);
            }
        } else if p.is_dir() {
            if let Ok(entries) = fs::read_dir(&p) {
                let mut dir_files: Vec<PathBuf> = entries
                    .flatten()
                    .map(|e| e.path())
                    .filter(|child| child.is_file() && is_supported_rom(child))
                    .collect();
                dir_files.sort();
                out.extend(dir_files);
            }
        }
    }
    out
}

fn is_supported_rom(path: &Path) -> bool {
    let Some(name) = path.file_name().and_then(|s| s.to_str()) else {
        return false;
    };
    if name.starts_with("._") {
        return false;
    }
    matches!(
        path.extension()
            .and_then(|s| s.to_str())
            .map(|s| s.to_ascii_lowercase())
            .as_deref(),
        Some("cia") | Some("cci") | Some("3ds")
    )
}

fn classify_title_id(title_id: &str) -> (RomKind, &'static str, &'static str, bool) {
    let tid = title_id.to_ascii_lowercase();
    if tid.starts_with("00040000") {
        (RomKind::Game, "游戏本体", "Game", true)
    } else if tid.starts_with("0004000e") {
        (RomKind::Patch, "更新/汉化补丁", "Patch", false)
    } else if tid.starts_with("0004008c") {
        (RomKind::Dlc, "DLC 追加内容", "DLC", false)
    } else if tid.starts_with("00040002") {
        (RomKind::Demo, "试玩版", "Demo", false)
    } else if matches!(
        tid.get(..8),
        Some("00040010")
            | Some("0004001b")
            | Some("00040030")
            | Some("0004009b")
            | Some("000400db")
            | Some("00040130")
            | Some("00040138")
    ) {
        (RomKind::System, "系统标题", "System", false)
    } else if matches!(tid.get(..8), Some("00048004") | Some("00048005") | Some("0004800f")) {
        (RomKind::Twl, "TWL / DSi 标题", "TWL", false)
    } else {
        (RomKind::Unknown, "3DS ROM", "CIA", false)
    }
}

fn align64(val: u64) -> u64 {
    (val + 63) & !63
}

fn all_cia_ncch_nocrypto(path: &Path) -> bool {
    let Ok(mut file) = File::open(path) else {
        return false;
    };
    let mut hdr = [0u8; 0x20];
    if file.read_exact(&mut hdr).is_err() {
        return false;
    }

    let hsize = u32::from_le_bytes(hdr[0..4].try_into().unwrap()) as u64;
    let cert_s = u32::from_le_bytes(hdr[8..12].try_into().unwrap()) as u64;
    let tik_s = u32::from_le_bytes(hdr[12..16].try_into().unwrap()) as u64;
    let tmd_s = u32::from_le_bytes(hdr[16..20].try_into().unwrap()) as u64;
    let content_s = u64::from_le_bytes(hdr[24..32].try_into().unwrap());

    let content_start = align64(hsize) + align64(cert_s) + align64(tik_s) + align64(tmd_s);
    let content_end = content_start.saturating_add(content_s);

    let mut offset = content_start;
    let mut checked = 0usize;
    let mut ncch = [0u8; 0x200];

    while offset + 0x200 <= content_end {
        if file.seek(SeekFrom::Start(offset)).is_err() || file.read_exact(&mut ncch).is_err() {
            return false;
        }
        if &ncch[0x100..0x104] != b"NCCH" {
            return false;
        }
        let size_units = u32::from_le_bytes(ncch[0x104..0x108].try_into().unwrap()) as u64;
        if size_units == 0 {
            return false;
        }
        let no_crypto = (ncch[0x18F] & 0x04) != 0;
        if !no_crypto {
            return false;
        }
        checked += 1;
        offset = offset.saturating_add(size_units * 0x200);
    }

    checked > 0
}

fn all_ncsd_ncch_nocrypto(path: &Path) -> bool {
    let Ok(mut file) = File::open(path) else {
        return false;
    };
    let mut ncsd = [0u8; 0x200];
    if file.read_exact(&mut ncsd).is_err() || &ncsd[0x100..0x104] != b"NCSD" {
        return false;
    }

    let mut checked = 0usize;
    let mut ncch = [0u8; 0x200];
    for i in 0..8 {
        let base = 0x120 + i * 8;
        let part_off = u32::from_le_bytes(ncsd[base..base + 4].try_into().unwrap()) as u64 * 0x200;
        let part_len =
            u32::from_le_bytes(ncsd[base + 4..base + 8].try_into().unwrap()) as u64 * 0x200;
        if part_len == 0 {
            continue;
        }
        if file.seek(SeekFrom::Start(part_off)).is_err() || file.read_exact(&mut ncch).is_err() {
            return false;
        }
        if &ncch[0x100..0x104] != b"NCCH" {
            continue;
        }
        if (ncch[0x18F] & 0x04) == 0 {
            return false;
        }
        checked += 1;
    }

    checked > 0
}

async fn parse_cia_full(tools: &ResolvedTools, path: &Path) -> ParsedCia {
    let file_name = path
        .file_name()
        .and_then(|s| s.to_str())
        .unwrap_or("unknown.cia")
        .to_string();
    let size_bytes = fs::metadata(path).map(|m| m.len()).unwrap_or(0);

    let Some(ctrtool) = &tools.ctrtool else {
        return ParsedCia {
            info: RomInfo {
                path: path.display().to_string(),
                file_name,
                extension: ".cia".to_string(),
                size_bytes,
                title_id: String::new(),
                version_str: "0.0.0".to_string(),
                version_int: 0,
                kind: RomKind::Unknown,
                kind_label: "未知".to_string(),
                supports_cci: false,
                is_encrypted: true,
                is_valid: false,
                recommended_action: "缺少 ctrtool".to_string(),
                error_message: Some("未找到 ctrtool，无法解析文件元数据".to_string()),
            },
            contents: Vec::new(),
        };
    };

    let mut args = vec!["-t".to_string(), "cia".to_string()];
    if let Some(seeddb) = &tools.seeddb {
        args.push(format!("--seeddb={}", seeddb.display()));
    }
    args.push(path.display().to_string());

    let cwd = path.parent().unwrap_or_else(|| Path::new("."));
    let (rc, stdout, stderr) = match run_external(ctrtool, &args, cwd, None).await {
        Ok(res) => res,
        Err(err) => {
            return ParsedCia {
                info: RomInfo {
                    path: path.display().to_string(),
                    file_name,
                    extension: ".cia".to_string(),
                    size_bytes,
                    title_id: String::new(),
                    version_str: "0.0.0".to_string(),
                    version_int: 0,
                    kind: RomKind::Unknown,
                    kind_label: "无效".to_string(),
                    supports_cci: false,
                    is_encrypted: false,
                    is_valid: false,
                    recommended_action: "无法处理".to_string(),
                    error_message: Some(err),
                },
                contents: Vec::new(),
            };
        }
    };

    let combined = format!("{stdout}\n{stderr}");
    let re_err = Regex::new(r"(?m)^\[?ERROR").unwrap();
    let is_error = rc != 0 || re_err.is_match(&combined);

    let re_tid1 = Regex::new(r"TitleId:\s*([0-9a-fA-F]{16})").unwrap();
    let re_tid2 = Regex::new(r"Title id:\s*([0-9a-fA-F]{16})").unwrap();
    let title_id = re_tid1
        .captures(&stdout)
        .or_else(|| re_tid2.captures(&stdout))
        .map(|c| c[1].to_ascii_lowercase())
        .unwrap_or_default();

    let re_ver = Regex::new(r"TitleVersion:\s*([^\s]+)\s*\((\d+)\)").unwrap();
    let (version_str, version_int) = re_ver
        .captures(&stdout)
        .map(|c| (c[1].to_string(), c[2].parse::<u32>().unwrap_or(0)))
        .unwrap_or_else(|| ("0.0.0".to_string(), 0));

    let re_crypto = Regex::new(r"Crypto Key\s+([^\r\n]+)").unwrap();
    let crypto_keys: Vec<String> = re_crypto
        .captures_iter(&stdout)
        .map(|c| c[1].trim().to_string())
        .collect();

    let re_idx = Regex::new(r"[|\\]- 0x([0-9a-fA-F]+):").unwrap();
    let re_cid = Regex::new(r"ContentId:\s*0x([0-9a-fA-F]+)").unwrap();
    let re_enc = Regex::new(r"(?i)Encrypted:\s*(YES|NO)").unwrap();

    let mut contents: Vec<ContentEntry> = Vec::new();
    let mut in_content_info = false;
    for line in stdout.lines() {
        if line.contains("ContentInfo:") {
            in_content_info = true;
            continue;
        }
        if in_content_info {
            if line.trim().is_empty() || line.starts_with("NCCH:") {
                in_content_info = false;
                continue;
            }
            if let Some(c) = re_idx.captures(line) {
                let idx = u32::from_str_radix(&c[1], 16).unwrap_or(0);
                contents.push(ContentEntry {
                    index: idx,
                    content_id: idx,
                    encrypted: false,
                });
                continue;
            }
            if let Some(last) = contents.last_mut() {
                if let Some(c) = re_cid.captures(line) {
                    last.content_id = u32::from_str_radix(&c[1], 16).unwrap_or(last.index);
                }
                if let Some(c) = re_enc.captures(line) {
                    last.encrypted = c[1].eq_ignore_ascii_case("YES");
                }
            }
        }
    }

    let (kind, kind_label, _tag, supports_cci) = classify_title_id(&title_id);
    let tmd_encrypted = contents.iter().any(|c| c.encrypted);
    let is_valid = !is_error && !title_id.is_empty();

    let is_encrypted = if !is_valid {
        false
    } else if kind == RomKind::Twl {
        tmd_encrypted
    } else {
        let ncch_none = !crypto_keys.is_empty()
            && crypto_keys
                .iter()
                .all(|k| k.to_ascii_lowercase().contains("none"));
        tmd_encrypted || !ncch_none || !all_cia_ncch_nocrypto(path)
    };

    let recommended_action = if !is_valid {
        "无效 CIA 文件".to_string()
    } else if supports_cci {
        if is_encrypted {
            "解密并转为 CCI".to_string()
        } else {
            "已解密（可直接转 CCI 或安装）".to_string()
        }
    } else if is_encrypted {
        "解密并保留 CIA".to_string()
    } else {
        "已解密（可直接安装到模拟器）".to_string()
    };

    ParsedCia {
        info: RomInfo {
            path: path.display().to_string(),
            file_name,
            extension: ".cia".to_string(),
            size_bytes,
            title_id,
            version_str,
            version_int,
            kind,
            kind_label: kind_label.to_string(),
            supports_cci,
            is_encrypted,
            is_valid,
            recommended_action,
            error_message: if is_valid {
                None
            } else {
                Some("CIA 头部解析失败，请确认文件完整".to_string())
            },
        },
        contents,
    }
}

async fn inspect_ncsd(tools: &ResolvedTools, path: &Path) -> RomInfo {
    let file_name = path
        .file_name()
        .and_then(|s| s.to_str())
        .unwrap_or("unknown.cci")
        .to_string();
    let ext = path
        .extension()
        .and_then(|s| s.to_str())
        .map(|s| format!(".{}", s.to_ascii_lowercase()))
        .unwrap_or_else(|| ".cci".to_string());
    let size_bytes = fs::metadata(path).map(|m| m.len()).unwrap_or(0);

    let Some(ctrtool) = &tools.ctrtool else {
        return RomInfo {
            path: path.display().to_string(),
            file_name,
            extension: ext,
            size_bytes,
            title_id: String::new(),
            version_str: "0.0.0".to_string(),
            version_int: 0,
            kind: RomKind::Game,
            kind_label: "卡带镜像".to_string(),
            supports_cci: true,
            is_encrypted: !all_ncsd_ncch_nocrypto(path),
            is_valid: true,
            recommended_action: "解密为 CCI".to_string(),
            error_message: None,
        };
    };

    let mut args = vec!["-t".to_string(), "ncsd".to_string()];
    if let Some(seeddb) = &tools.seeddb {
        args.push(format!("--seeddb={}", seeddb.display()));
    }
    args.push(path.display().to_string());

    let cwd = path.parent().unwrap_or_else(|| Path::new("."));
    let (rc, stdout, stderr) = match run_external(ctrtool, &args, cwd, None).await {
        Ok(res) => res,
        Err(err) => {
            return RomInfo {
                path: path.display().to_string(),
                file_name,
                extension: ext,
                size_bytes,
                title_id: String::new(),
                version_str: "0.0.0".to_string(),
                version_int: 0,
                kind: RomKind::Unknown,
                kind_label: "无效".to_string(),
                supports_cci: false,
                is_encrypted: false,
                is_valid: false,
                recommended_action: "无法处理".to_string(),
                error_message: Some(err),
            };
        }
    };

    let combined = format!("{stdout}\n{stderr}");
    let re_err = Regex::new(r"(?m)^\[?ERROR").unwrap();
    let is_error = rc != 0 || re_err.is_match(&combined);

    let re_tid = Regex::new(r"Title id:\s*([0-9a-fA-F]{16})").unwrap();
    let title_id = re_tid
        .captures(&stdout)
        .map(|c| c[1].to_ascii_lowercase())
        .unwrap_or_default();

    let is_valid = !is_error && !title_id.is_empty();
    let is_encrypted = if is_valid {
        !all_ncsd_ncch_nocrypto(path)
    } else {
        false
    };

    RomInfo {
        path: path.display().to_string(),
        file_name,
        extension: ext,
        size_bytes,
        title_id,
        version_str: "0.0.0".to_string(),
        version_int: 0,
        kind: RomKind::Game,
        kind_label: "卡带镜像".to_string(),
        supports_cci: true,
        is_encrypted,
        is_valid,
        recommended_action: if !is_valid {
            "无效卡带镜像".to_string()
        } else if is_encrypted {
            "解密并输出 CCI".to_string()
        } else {
            "已解密（可直接运行或转 CIA）".to_string()
        },
        error_message: if is_valid {
            None
        } else {
            Some("NCSD 头部解析失败，请确认文件完整".to_string())
        },
    }
}

pub async fn inspect_rom(tools: &ResolvedTools, path: &Path) -> RomInfo {
    match path
        .extension()
        .and_then(|s| s.to_str())
        .map(|s| s.to_ascii_lowercase())
        .as_deref()
    {
        Some("cia") => parse_cia_full(tools, path).await.info,
        Some("cci") | Some("3ds") => inspect_ncsd(tools, path).await,
        _ => RomInfo {
            path: path.display().to_string(),
            file_name: path
                .file_name()
                .and_then(|s| s.to_str())
                .unwrap_or("unknown")
                .to_string(),
            extension: String::new(),
            size_bytes: 0,
            title_id: String::new(),
            version_str: "0.0.0".to_string(),
            version_int: 0,
            kind: RomKind::Unknown,
            kind_label: "不支持".to_string(),
            supports_cci: false,
            is_encrypted: false,
            is_valid: false,
            recommended_action: "不支持的格式".to_string(),
            error_message: Some("仅支持 .cia / .cci / .3ds 文件".to_string()),
        },
    }
}

struct TempToolEnv {
    _dir: tempfile::TempDir,
    work_dir: PathBuf,
    ctrtool: PathBuf,
    makerom: PathBuf,
    decrypt: PathBuf,
}

fn prepare_temp_tool_env(tools: &ResolvedTools) -> Result<TempToolEnv, String> {
    let ctr_src = tools
        .ctrtool
        .as_ref()
        .ok_or_else(|| "缺少 ctrtool 可执行文件".to_string())?;
    let mk_src = tools
        .makerom
        .as_ref()
        .ok_or_else(|| "缺少 makerom 可执行文件".to_string())?;
    let dec_src = tools
        .decrypt
        .as_ref()
        .ok_or_else(|| "缺少 decrypt / ctrdecrypt 可执行文件".to_string())?;

    let tmp = tempfile::Builder::new()
        .prefix("3ds_toolbox_")
        .tempdir()
        .map_err(|e| format!("创建临时工作目录失败：{e}"))?;
    let work_dir = tmp.path().to_path_buf();
    let bin_dir = work_dir.join("bin");
    fs::create_dir_all(&bin_dir).map_err(|e| format!("创建临时 bin 目录失败：{e}"))?;

    let copy_bin = |src: &Path| -> Result<PathBuf, String> {
        let name = src
            .file_name()
            .ok_or_else(|| format!("无效工具路径：{}", src.display()))?;
        let dst = bin_dir.join(name);
        fs::copy(src, &dst).map_err(|e| format!("复制工具 {} 失败：{e}", src.display()))?;
        ensure_executable(&dst);
        Ok(dst)
    };

    let ctrtool = copy_bin(ctr_src)?;
    let makerom = copy_bin(mk_src)?;
    let decrypt = copy_bin(dec_src)?;

    if let Some(seeddb) = &tools.seeddb {
        if let Some(name) = seeddb.file_name() {
            let _ = fs::copy(seeddb, bin_dir.join(name));
            let _ = fs::copy(seeddb, work_dir.join(name));
        }
    }

    Ok(TempToolEnv {
        _dir: tmp,
        work_dir,
        ctrtool,
        makerom,
        decrypt,
    })
}

struct CleanupFilesGuard(Vec<PathBuf>);

impl Drop for CleanupFilesGuard {
    fn drop(&mut self) {
        for p in &self.0 {
            let _ = fs::remove_file(p);
        }
    }
}

fn list_ncch_in_dir(dir: &Path) -> Vec<PathBuf> {
    let mut found = Vec::new();
    if let Ok(entries) = fs::read_dir(dir) {
        for entry in entries.flatten() {
            let p = entry.path();
            if p.is_file()
                && p.extension()
                    .and_then(|s| s.to_str())
                    .map(|s| s.eq_ignore_ascii_case("ncch"))
                    .unwrap_or(false)
            {
                found.push(p);
            }
        }
    }
    found.sort();
    found
}

fn stage_input_in_workdir(source: &Path, work_dir: &Path) -> PathBuf {
    let Some(file_name) = source.file_name() else {
        return source.to_path_buf();
    };
    let staged = work_dir.join(file_name);

    #[cfg(unix)]
    {
        if std::os::unix::fs::symlink(source, &staged).is_ok() {
            return staged;
        }
    }

    #[cfg(not(unix))]
    {
        if fs::hard_link(source, &staged).is_ok() {
            return staged;
        }
    }

    source.to_path_buf()
}

async fn run_decryptor_collect_ncchs(
    env: &TempToolEnv,
    source: &Path,
) -> Result<(Vec<PathBuf>, CleanupFilesGuard), String> {
    let input_path = stage_input_in_workdir(source, &env.work_dir);
    let source_dir = source.parent().map(PathBuf::from);

    let pre_existing: HashSet<PathBuf> = source_dir
        .as_deref()
        .map(|d| list_ncch_in_dir(d).into_iter().collect())
        .unwrap_or_default();

    let dec_args = vec![input_path.display().to_string()];
    let (rc, dec_out, dec_err) =
        run_external(&env.decrypt, &dec_args, &env.work_dir, Some(b"\n")).await?;

    let mut source_dir_new = Vec::new();
    if let Some(ref dir) = source_dir {
        for p in list_ncch_in_dir(dir) {
            if !pre_existing.contains(&p) {
                source_dir_new.push(p);
            }
        }
    }
    let guard = CleanupFilesGuard(source_dir_new.clone());

    if rc != 0 {
        return Err(format!(
            "解密器返回错误（{}）：{}",
            rc,
            if dec_err.trim().is_empty() {
                dec_out.trim()
            } else {
                dec_err.trim()
            }
        ));
    }

    let mut ncchs = Vec::new();
    ncchs.extend(list_ncch_in_dir(&env.work_dir.join("bin")));
    ncchs.extend(list_ncch_in_dir(&env.work_dir));
    ncchs.extend(source_dir_new);
    ncchs.sort();
    ncchs.dedup();

    if ncchs.is_empty() {
        return Err("解密器执行完毕，但未生成任何 .ncch 分区文件".to_string());
    }

    Ok((ncchs, guard))
}

fn parse_cia_ncch_meta(
    file_name: &str,
    cid_map: &HashMap<u32, u32>,
    fallback_idx: u32,
) -> (u32, u32) {
    // ctrdecrypt format: <stem>.<index>.<content_id_hex>.ncch (e.g. game.0.00000005.ncch)
    let re_pair = Regex::new(r"(?i)\.(\d+)\.([0-9a-f]{8})\.ncch$").unwrap();
    if let Some(c) = re_pair.captures(file_name) {
        let idx = c[1].parse::<u32>().unwrap_or(fallback_idx);
        let cid_from_name = u32::from_str_radix(&c[2], 16).ok();
        let cid = cid_map.get(&idx).copied().or(cid_from_name).unwrap_or(idx);
        return (idx, cid);
    }

    // legacy decrypt.exe format: <stem>.<index>.ncch (e.g. game.0.ncch)
    let re_single = Regex::new(r"(?i)\.(\d+)\.ncch$").unwrap();
    if let Some(c) = re_single.captures(file_name) {
        let idx = c[1].parse::<u32>().unwrap_or(fallback_idx);
        let cid = cid_map.get(&idx).copied().unwrap_or(idx);
        return (idx, cid);
    }

    let cid = cid_map.get(&fallback_idx).copied().unwrap_or(fallback_idx);
    (fallback_idx, cid)
}

fn map_ncsd_partition_index(file_name: &str) -> Option<u32> {
    let lower = file_name.to_ascii_lowercase();
    if lower.ends_with(".main.ncch") {
        Some(0)
    } else if lower.ends_with(".manual.ncch") {
        Some(1)
    } else if lower.ends_with(".downloadplay.ncch") {
        Some(2)
    } else if lower.ends_with(".partition4.ncch") {
        Some(3)
    } else if lower.ends_with(".partition5.ncch") {
        Some(4)
    } else if lower.ends_with(".partition6.ncch") {
        Some(5)
    } else if lower.ends_with(".n3dsupdatedata.ncch") {
        Some(6)
    } else if lower.ends_with(".updatedata.ncch") {
        Some(7)
    } else {
        let re_pair = Regex::new(r"\.(\d+)\.[0-9a-f]{8}\.ncch$").unwrap();
        if let Some(c) = re_pair.captures(&lower) {
            return c[1].parse::<u32>().ok();
        }
        let re = Regex::new(r"\.(\d+)\.ncch$").unwrap();
        re.captures(&lower).and_then(|c| c[1].parse::<u32>().ok())
    }
}

async fn decrypt_cia_to_path(
    app: &AppHandle,
    tools: &ResolvedTools,
    source: &Path,
    parsed: &ParsedCia,
    dest_path: &Path,
) -> Result<(), String> {
    let env = prepare_temp_tool_env(tools)?;
    let kind = parsed.info.kind;
    let ver_int = parsed.info.version_int;

    if let Some(parent) = dest_path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("创建输出目录失败：{e}"))?;
    }

    if kind == RomKind::Twl {
        emit_log_coded(
            app,
            "info",
            Some("decrypting_twl"),
            Vec::new(),
            "正在提取 TWL/DSi 内容并重打包为已解密 CIA…",
        );
        let app_out = env.work_dir.join("bin").join("00000000.app");
        let args = vec![
            format!("--contents={}", app_out.display()),
            format!("--meta={}", app_out.display()),
            source.display().to_string(),
        ];
        let (rc, _out, err) = run_external(&env.ctrtool, &args, &env.work_dir, None).await?;
        if rc != 0 {
            return Err(format!("提取 TWL 内容失败：{}", err.trim()));
        }

        let mut app_file = None;
        if let Ok(entries) = fs::read_dir(env.work_dir.join("bin")) {
            for entry in entries.flatten() {
                let p = entry.path();
                if let Some(name) = p.file_name().and_then(|s| s.to_str()) {
                    if name.starts_with("00000000.app.0000.") {
                        app_file = Some(p);
                        break;
                    }
                }
            }
        }
        let srl_src = app_file.ok_or_else(|| "未找到提取后的 00000000.app.0000.* 文件".to_string())?;
        let mk_args = vec![
            "-srl".to_string(),
            srl_src.display().to_string(),
            "-f".to_string(),
            "cia".to_string(),
            "-ignoresign".to_string(),
            "-target".to_string(),
            "p".to_string(),
            "-o".to_string(),
            dest_path.display().to_string(),
            "-ver".to_string(),
            ver_int.to_string(),
        ];
        let (rc, out, err) = run_external(&env.makerom, &mk_args, &env.work_dir, None).await?;
        if rc != 0 || !dest_path.exists() {
            return Err(format!(
                "打包已解密 TWL CIA 失败：{}",
                if err.trim().is_empty() { out.trim() } else { err.trim() }
            ));
        }
        return Ok(());
    }

    emit_log_coded(
        app,
        "info",
        Some("decrypting_cia"),
        vec![kind.as_str().to_string()],
        format!("正在解密 {} 的 NCCH 分区（不修改源文件）…", parsed.info.kind_label),
    );
    let (ncchs, _cleanup_guard) = run_decryptor_collect_ncchs(&env, source).await?;

    let cid_map: HashMap<u32, u32> = parsed
        .contents
        .iter()
        .map(|c| (c.index, c.content_id))
        .collect();

    let mut indexed: Vec<(u32, u32, PathBuf)> = ncchs
        .into_iter()
        .enumerate()
        .map(|(fallback, p)| {
            let name = p.file_name().and_then(|s| s.to_str()).unwrap_or("");
            let (idx, cid) = parse_cia_ncch_meta(name, &cid_map, fallback as u32);
            (idx, cid, p)
        })
        .collect();
    indexed.sort_by_key(|(idx, _, _)| *idx);

    let mut mk_args = vec!["-f".to_string(), "cia".to_string()];
    if kind == RomKind::Dlc {
        mk_args.push("-dlc".to_string());
    }
    mk_args.extend([
        "-ignoresign".to_string(),
        "-target".to_string(),
        "p".to_string(),
        "-o".to_string(),
        dest_path.display().to_string(),
    ]);
    for (idx, cid, ncch_path) in &indexed {
        mk_args.push("-i".to_string());
        mk_args.push(format!("{}:{}:{}", ncch_path.display(), idx, cid));
    }
    mk_args.push("-ver".to_string());
    mk_args.push(ver_int.to_string());

    emit_log_coded(
        app,
        "info",
        Some("repacking_cia"),
        vec![parsed.info.version_str.clone(), ver_int.to_string()],
        format!(
            "正在重打包为已解密 CIA（保留版本 v{} / {}）…",
            parsed.info.version_str, ver_int
        ),
    );
    let (rc, mk_out, mk_err) = run_external(&env.makerom, &mk_args, &env.work_dir, None).await?;
    if rc != 0 || !dest_path.exists() {
        return Err(format!(
            "重打包 CIA 失败：{}",
            if mk_err.trim().is_empty() {
                mk_out.trim()
            } else {
                mk_err.trim()
            }
        ));
    }

    if !all_cia_ncch_nocrypto(dest_path) {
        return Err("输出 CIA 校验未通过：仍有分区未标记为 NoCrypto".to_string());
    }

    Ok(())
}

async fn decrypt_ncsd_to_cci(
    app: &AppHandle,
    tools: &ResolvedTools,
    source: &Path,
    dest_path: &Path,
) -> Result<(), String> {
    let env = prepare_temp_tool_env(tools)?;
    if let Some(parent) = dest_path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("创建输出目录失败：{e}"))?;
    }

    emit_log_coded(
        app,
        "info",
        Some("decrypting_ncsd"),
        Vec::new(),
        "正在解密 3DS/CCI 分区（不修改源文件）…",
    );
    let (ncchs, _cleanup_guard) = run_decryptor_collect_ncchs(&env, source).await?;

    let mut indexed: Vec<(u32, PathBuf)> = ncchs
        .into_iter()
        .enumerate()
        .map(|(fallback, p)| {
            let idx = p
                .file_name()
                .and_then(|s| s.to_str())
                .and_then(map_ncsd_partition_index)
                .unwrap_or(fallback as u32);
            (idx, p)
        })
        .collect();
    indexed.sort_by_key(|(idx, _)| *idx);

    let mut mk_args = vec![
        "-f".to_string(),
        "cci".to_string(),
        "-ignoresign".to_string(),
        "-target".to_string(),
        "p".to_string(),
        "-o".to_string(),
        dest_path.display().to_string(),
    ];
    for (idx, ncch_path) in &indexed {
        mk_args.push("-i".to_string());
        mk_args.push(format!("{}:{}:{}", ncch_path.display(), idx, idx));
    }

    emit_log_coded(app, "info", Some("packing_cci"), Vec::new(), "正在打包已解密 CCI…");
    let (rc, mk_out, mk_err) = run_external(&env.makerom, &mk_args, &env.work_dir, None).await?;
    if rc != 0 || !dest_path.exists() {
        return Err(format!(
            "打包已解密 CCI 失败：{}",
            if mk_err.trim().is_empty() {
                mk_out.trim()
            } else {
                mk_err.trim()
            }
        ));
    }

    Ok(())
}

async fn makerom_convert(
    tools: &ResolvedTools,
    flag: &str,
    input: &Path,
    dest_path: &Path,
) -> Result<(), String> {
    let makerom = tools
        .makerom
        .as_ref()
        .ok_or_else(|| "缺少 makerom 可执行文件".to_string())?;
    if let Some(parent) = dest_path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("创建输出目录失败：{e}"))?;
    }
    let cwd = dest_path.parent().unwrap_or_else(|| Path::new("."));
    let args = vec![
        flag.to_string(),
        input.display().to_string(),
        "-o".to_string(),
        dest_path.display().to_string(),
    ];
    let (rc, out, err) = run_external(makerom, &args, cwd, None).await?;
    if rc != 0 || !dest_path.exists() {
        return Err(format!(
            "makerom {} 转换失败：{}",
            flag,
            if err.trim().is_empty() {
                out.trim()
            } else {
                err.trim()
            }
        ));
    }
    Ok(())
}

async fn process_single_file(
    app: &AppHandle,
    tools: &ResolvedTools,
    source: &Path,
    mode: JobMode,
    output_dir: Option<&Path>,
) -> JobItemResult {
    let source_str = source.display().to_string();
    let stem = source
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("rom")
        .to_string();
    let ext = source
        .extension()
        .and_then(|s| s.to_str())
        .map(|s| s.to_ascii_lowercase())
        .unwrap_or_default();
    let target_dir = output_dir
        .map(PathBuf::from)
        .unwrap_or_else(|| source.parent().unwrap_or_else(|| Path::new(".")).to_path_buf());

    let effective_mode = if mode == JobMode::SmartAuto {
        if ext == "cia" {
            let parsed = parse_cia_full(tools, source).await;
            if !parsed.info.is_valid {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: parsed
                        .info
                        .error_message
                        .unwrap_or_else(|| "无效 CIA 文件".to_string()),
                };
            }
            if parsed.info.supports_cci {
                JobMode::CiaToDecryptedCci
            } else {
                JobMode::CiaDecrypt
            }
        } else {
            JobMode::CciDecrypt
        }
    } else {
        mode
    };

    match effective_mode {
        JobMode::CiaDecrypt => {
            if ext != "cia" {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: true,
                    message: "当前模式仅适用于 .cia 文件，已跳过".to_string(),
                };
            }
            let parsed = parse_cia_full(tools, source).await;
            if !parsed.info.is_valid {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: parsed
                        .info
                        .error_message
                        .unwrap_or_else(|| "无效 CIA 文件".to_string()),
                };
            }
            if !parsed.info.is_encrypted {
                return JobItemResult {
                    source_path: source_str,
                    output_path: Some(source.display().to_string()),
                    success: true,
                    skipped: true,
                    message: "该 CIA 已处于解密状态，可直接安装，已跳过".to_string(),
                };
            }
            let (_, _, tag, _) = classify_title_id(&parsed.info.title_id);
            let dest = target_dir.join(format!("{stem} {tag}-decrypted.cia"));
            match decrypt_cia_to_path(app, tools, source, &parsed, &dest).await {
                Ok(()) => JobItemResult {
                    source_path: source_str,
                    output_path: Some(dest.display().to_string()),
                    success: true,
                    skipped: false,
                    message: format!("已生成解密 CIA：{}", dest.display()),
                },
                Err(err) => JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: err,
                },
            }
        }
        JobMode::CiaToDecryptedCci | JobMode::CiaToCci => {
            if ext != "cia" {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: true,
                    message: "当前模式仅适用于 .cia 文件，已跳过".to_string(),
                };
            }
            let parsed = parse_cia_full(tools, source).await;
            if !parsed.info.is_valid {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: parsed
                        .info
                        .error_message
                        .unwrap_or_else(|| "无效 CIA 文件".to_string()),
                };
            }
            if !parsed.info.supports_cci {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: true,
                    message: format!(
                        "检测到 {}（{}），此类 CIA 不可转为 CCI，请改用「CIA 解密（保留 CIA）」或「自动智能处理」",
                        parsed.info.kind_label, parsed.info.title_id
                    ),
                };
            }

            let dest = target_dir.join(format!("{stem}-decrypted.cci"));
            if !parsed.info.is_encrypted {
                match makerom_convert(tools, "-ciatocci", source, &dest).await {
                    Ok(()) => {
                        return JobItemResult {
                            source_path: source_str,
                            output_path: Some(dest.display().to_string()),
                            success: true,
                            skipped: false,
                            message: format!("已转换为 CCI：{}", dest.display()),
                        };
                    }
                    Err(err) => {
                        return JobItemResult {
                            source_path: source_str,
                            output_path: None,
                            success: false,
                            skipped: false,
                            message: err,
                        };
                    }
                }
            }

            let Ok(tmp) = tempfile::Builder::new().prefix("3ds_cia2cci_").tempdir() else {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: "无法创建临时目录".to_string(),
                };
            };
            let temp_dec_cia = tmp.path().join(format!("{stem}-decrypted.cia"));
            if let Err(err) = decrypt_cia_to_path(app, tools, source, &parsed, &temp_dec_cia).await
            {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: err,
                };
            }

            emit_log_coded(
                app,
                "info",
                Some("converting_cia_to_cci"),
                Vec::new(),
                "正在将解密后的本体 CIA 转换为 CCI…",
            );
            match makerom_convert(tools, "-ciatocci", &temp_dec_cia, &dest).await {
                Ok(()) => JobItemResult {
                    source_path: source_str,
                    output_path: Some(dest.display().to_string()),
                    success: true,
                    skipped: false,
                    message: format!("已生成解密 CCI：{}", dest.display()),
                },
                Err(err) => JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: err,
                },
            }
        }
        JobMode::CciToCia => {
            if ext != "cci" && ext != "3ds" {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: true,
                    message: "当前模式仅适用于 .cci / .3ds 文件，已跳过".to_string(),
                };
            }
            let dest = target_dir.join(format!("{stem}.cia"));
            if all_ncsd_ncch_nocrypto(source) {
                match makerom_convert(tools, "-ccitocia", source, &dest).await {
                    Ok(()) => {
                        return JobItemResult {
                            source_path: source_str,
                            output_path: Some(dest.display().to_string()),
                            success: true,
                            skipped: false,
                            message: format!("已转换为 CIA：{}", dest.display()),
                        };
                    }
                    Err(err) => {
                        return JobItemResult {
                            source_path: source_str,
                            output_path: None,
                            success: false,
                            skipped: false,
                            message: err,
                        };
                    }
                }
            }

            let Ok(tmp) = tempfile::Builder::new().prefix("3ds_cci2cia_").tempdir() else {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: "无法创建临时目录".to_string(),
                };
            };
            let temp_dec_cci = tmp.path().join(format!("{stem}-decrypted.cci"));
            if let Err(err) = decrypt_ncsd_to_cci(app, tools, source, &temp_dec_cci).await {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: err,
                };
            }
            emit_log_coded(
                app,
                "info",
                Some("converting_cci_to_cia"),
                Vec::new(),
                "正在将解密后的 CCI 转换为 CIA…",
            );
            match makerom_convert(tools, "-ccitocia", &temp_dec_cci, &dest).await {
                Ok(()) => JobItemResult {
                    source_path: source_str,
                    output_path: Some(dest.display().to_string()),
                    success: true,
                    skipped: false,
                    message: format!("已生成解密 CIA：{}", dest.display()),
                },
                Err(err) => JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: err,
                },
            }
        }
        JobMode::CciDecrypt => {
            if ext != "cci" && ext != "3ds" {
                return JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: true,
                    message: "当前模式仅适用于 .cci / .3ds 文件，已跳过".to_string(),
                };
            }
            if all_ncsd_ncch_nocrypto(source) {
                return JobItemResult {
                    source_path: source_str,
                    output_path: Some(source.display().to_string()),
                    success: true,
                    skipped: true,
                    message: "该 CCI/3DS 已处于解密状态，无需再次解密，已跳过".to_string(),
                };
            }
            let dest = target_dir.join(format!("{stem}-decrypted.cci"));
            match decrypt_ncsd_to_cci(app, tools, source, &dest).await {
                Ok(()) => JobItemResult {
                    source_path: source_str,
                    output_path: Some(dest.display().to_string()),
                    success: true,
                    skipped: false,
                    message: format!("已生成解密 CCI：{}", dest.display()),
                },
                Err(err) => JobItemResult {
                    source_path: source_str,
                    output_path: None,
                    success: false,
                    skipped: false,
                    message: err,
                },
            }
        }
        JobMode::SmartAuto => unreachable!(),
    }
}

pub async fn run_batch(
    app: &AppHandle,
    tools: &ResolvedTools,
    paths: &[String],
    mode: JobMode,
    output_dir: Option<&Path>,
) -> BatchRunResult {
    let total = paths.len();
    let mut succeeded = 0usize;
    let mut skipped = 0usize;
    let mut failed = 0usize;
    let mut results = Vec::with_capacity(total);

    for (idx, raw) in paths.iter().enumerate() {
        let p = PathBuf::from(raw);
        let file_name = p
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or(raw)
            .to_string();

        emit_progress(app, idx, total, &file_name, "processing");
        emit_log_coded(
            app,
            "info",
            Some("item_start"),
            vec![(idx + 1).to_string(), total.to_string(), file_name.clone()],
            format!("({}/{}) 开始处理：{}", idx + 1, total, file_name),
        );

        let item = process_single_file(app, tools, &p, mode, output_dir).await;
        if item.skipped {
            skipped += 1;
            emit_log(app, "warn", format!("{}：{}", file_name, item.message));
        } else if item.success {
            succeeded += 1;
            emit_log(app, "success", format!("{}：{}", file_name, item.message));
        } else {
            failed += 1;
            emit_log(app, "error", format!("{}：{}", file_name, item.message));
        }
        results.push(item);
        emit_progress(app, idx + 1, total, &file_name, "done");
    }

    BatchRunResult {
        total,
        succeeded,
        skipped,
        failed,
        results,
    }
}
