import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { open } from "@tauri-apps/plugin-dialog";
import type {
  BatchRunResult,
  JobMode,
  LogEventPayload,
  ProgressEventPayload,
  RomInfo,
  ToolCheckResult,
} from "./types";

declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
  }
}

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export async function checkTools(): Promise<ToolCheckResult> {
  if (!isTauriRuntime()) {
    return {
      platform: "browser-preview",
      ready: true,
      ctrtool: { name: "ctrtool", found: true, path: "resources/bin/ctrtool" },
      makerom: { name: "makerom", found: true, path: "resources/bin/makerom" },
      decrypt: { name: "ctrdecrypt / decrypt", found: true, path: "resources/bin/ctrdecrypt" },
      seeddb: { name: "seeddb.bin", found: true, path: "resources/bin/seeddb.bin" },
      searchHint: "浏览器预览模式",
    };
  }
  return invoke<ToolCheckResult>("check_tools");
}

export async function inspectPaths(paths: string[]): Promise<RomInfo[]> {
  if (!isTauriRuntime()) {
    return [
      {
        path: "/Demo/MHXX (Japan).cia",
        fileName: "MHXX (Japan).cia",
        extension: ".cia",
        sizeBytes: 2_330_896_704,
        titleId: "0004000000197100",
        versionStr: "0.0.0",
        versionInt: 0,
        kind: "game",
        kindLabel: "游戏本体",
        supportsCci: true,
        isEncrypted: true,
        isValid: true,
        recommendedAction: "解密并转为 CCI",
      },
      {
        path: "/Demo/MHXX 1.40 ACGHH-0188-AGQJ_update.cia",
        fileName: "MHXX 1.40 ACGHH-0188-AGQJ_update.cia",
        extension: ".cia",
        sizeBytes: 52_783_424,
        titleId: "0004000e00197100",
        versionStr: "4.8.0",
        versionInt: 4224,
        kind: "patch",
        kindLabel: "更新/汉化补丁",
        supportsCci: false,
        isEncrypted: true,
        isValid: true,
        recommendedAction: "解密并保留 CIA",
      },
    ];
  }
  return invoke<RomInfo[]>("inspect_paths", { paths });
}

export async function runConversionJobs(
  paths: string[],
  mode: JobMode,
  outputDir: string | null,
): Promise<BatchRunResult> {
  if (!isTauriRuntime()) {
    return {
      total: paths.length,
      succeeded: paths.length,
      skipped: 0,
      failed: 0,
      results: paths.map((p) => ({
        sourcePath: p,
        outputPath: p,
        success: true,
        skipped: false,
        message: "预览模式模拟成功",
      })),
    };
  }
  return invoke<BatchRunResult>("run_jobs", { paths, mode, outputDir });
}

export async function openPathInExplorer(path: string): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke("open_folder", { path });
}

export async function pickRomFiles(title: string, filterName: string): Promise<string[]> {
  if (!isTauriRuntime()) return [];
  const selected = await open({
    title,
    multiple: true,
    filters: [{ name: filterName, extensions: ["cia", "cci", "3ds"] }],
  });
  if (!selected) return [];
  return Array.isArray(selected) ? selected : [selected];
}

export async function pickFolder(title: string): Promise<string | null> {
  if (!isTauriRuntime()) return null;
  const selected = await open({
    title,
    directory: true,
    multiple: false,
  });
  if (!selected || Array.isArray(selected)) return null;
  return selected;
}

export async function subscribeEvents(handlers: {
  onLog: (payload: LogEventPayload) => void;
  onProgress: (payload: ProgressEventPayload) => void;
  onDropFiles: (paths: string[]) => void;
  onDragHover: (hovering: boolean) => void;
}): Promise<UnlistenFn[]> {
  if (!isTauriRuntime()) return [];

  const unlisteners: UnlistenFn[] = [];
  unlisteners.push(
    await listen<LogEventPayload>("converter-log", (event) => {
      handlers.onLog(event.payload);
    }),
  );
  unlisteners.push(
    await listen<ProgressEventPayload>("converter-progress", (event) => {
      handlers.onProgress(event.payload);
    }),
  );

  const webview = getCurrentWebview();
  unlisteners.push(
    await webview.onDragDropEvent((event) => {
      const payload = event.payload;
      if (payload.type === "enter" || payload.type === "over") {
        handlers.onDragHover(true);
      } else if (payload.type === "leave") {
        handlers.onDragHover(false);
      } else if (payload.type === "drop") {
        handlers.onDragHover(false);
        if (payload.paths && payload.paths.length > 0) {
          handlers.onDropFiles(payload.paths);
        }
      }
    }),
  );

  return unlisteners;
}
