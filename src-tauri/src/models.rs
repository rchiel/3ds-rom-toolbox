use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum JobMode {
    SmartAuto,
    CiaDecrypt,
    CiaToDecryptedCci,
    CiaToCci,
    CciToCia,
    CciDecrypt,
}

#[derive(Debug, Clone, Copy, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum RomKind {
    Game,
    Patch,
    Dlc,
    Demo,
    System,
    Twl,
    Unknown,
}

impl RomKind {
    pub fn as_str(self) -> &'static str {
        match self {
            RomKind::Game => "game",
            RomKind::Patch => "patch",
            RomKind::Dlc => "dlc",
            RomKind::Demo => "demo",
            RomKind::System => "system",
            RomKind::Twl => "twl",
            RomKind::Unknown => "unknown",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RomInfo {
    pub path: String,
    pub file_name: String,
    pub extension: String,
    pub size_bytes: u64,
    pub title_id: String,
    pub version_str: String,
    pub version_int: u32,
    pub kind: RomKind,
    pub kind_label: String,
    pub supports_cci: bool,
    pub is_encrypted: bool,
    pub is_valid: bool,
    pub recommended_action: String,
    pub error_message: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ToolBinaryStatus {
    pub name: String,
    pub found: bool,
    pub path: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ToolCheckResult {
    pub platform: String,
    pub ready: bool,
    pub ctrtool: ToolBinaryStatus,
    pub makerom: ToolBinaryStatus,
    pub decrypt: ToolBinaryStatus,
    pub seeddb: ToolBinaryStatus,
    pub search_hint: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct JobItemResult {
    pub source_path: String,
    pub output_path: Option<String>,
    pub success: bool,
    pub skipped: bool,
    pub message: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BatchRunResult {
    pub total: usize,
    pub succeeded: usize,
    pub skipped: usize,
    pub failed: usize,
    pub results: Vec<JobItemResult>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LogEventPayload {
    pub timestamp: String,
    pub level: String,
    pub message: String,
    pub code: Option<String>,
    pub params: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProgressEventPayload {
    pub current: usize,
    pub total: usize,
    pub file_name: String,
    pub stage: String,
}
