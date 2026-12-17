export type JobMode =
  | "smart_auto"
  | "cia_decrypt"
  | "cia_to_decrypted_cci"
  | "cia_to_cci"
  | "cci_to_cia"
  | "cci_decrypt";

export type RomKind =
  | "game"
  | "patch"
  | "dlc"
  | "demo"
  | "system"
  | "twl"
  | "unknown";

export interface RomInfo {
  path: string;
  fileName: string;
  extension: string;
  sizeBytes: number;
  titleId: string;
  versionStr: string;
  versionInt: number;
  kind: RomKind;
  kindLabel: string;
  supportsCci: boolean;
  isEncrypted: boolean;
  isValid: boolean;
  recommendedAction: string;
  errorMessage?: string | null;
}

export interface ToolBinaryStatus {
  name: string;
  found: boolean;
  path?: string | null;
}

export interface ToolCheckResult {
  platform: string;
  ready: boolean;
  ctrtool: ToolBinaryStatus;
  makerom: ToolBinaryStatus;
  decrypt: ToolBinaryStatus;
  seeddb: ToolBinaryStatus;
  searchHint: string;
}

export interface JobItemResult {
  sourcePath: string;
  outputPath?: string | null;
  success: boolean;
  skipped: boolean;
  message: string;
}

export interface BatchRunResult {
  total: number;
  succeeded: number;
  skipped: number;
  failed: number;
  results: JobItemResult[];
}

export interface LogEventPayload {
  timestamp: string;
  level: "info" | "warn" | "error" | "success";
  message: string;
  code?: string | null;
  params?: string[];
}

export interface ProgressEventPayload {
  current: number;
  total: number;
  fileName: string;
  stage: string;
}
