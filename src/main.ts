import "./styles.css";
import {
  checkTools,
  inspectPaths,
  isTauriRuntime,
  openPathInExplorer,
  pickFolder,
  pickRomFiles,
  runConversionJobs,
  subscribeEvents,
} from "./tauri-api";
import type { JobMode, LogEventPayload, RomInfo, ToolCheckResult } from "./types";

const MODE_HINTS: Record<JobMode, string> = {
  smart_auto:
    "自动分流：游戏本体 CIA → 解密 CCI；更新/汉化补丁与 DLC → 解密并保留 CIA；.3ds/.cci → 解密 CCI。",
  cia_decrypt:
    "仅解密并保留 .cia 格式（完整保留版本号与 ContentId），适用于 Azahar / Citra 安装汉化补丁、升级补丁和 DLC。",
  cia_to_decrypted_cci:
    "仅适用于游戏本体 CIA；如队列中包含补丁或 DLC，会自动跳过并提示。",
  cia_to_cci: "直接将 CIA 转为 CCI；若原文件已加密则自动先解密再转换。",
  cci_to_cia: "直接将 CCI 转为 CIA；若原文件已加密则自动先解密再转换。",
  cci_decrypt: "解密加密状态的 .cci / .3ds 镜像，输出已解密的 .cci。",
};

const state: {
  queue: RomInfo[];
  running: boolean;
  outputDir: string | null;
  lastOutputDir: string | null;
  toolStatus: ToolCheckResult | null;
} = {
  queue: [],
  running: false,
  outputDir: null,
  lastOutputDir: null,
  toolStatus: null,
};

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
};

const elDropZone = $<HTMLFieldSetElement>("drop-zone");
const elQueueTbody = $<HTMLTableSectionElement>("queue-tbody");
const elQueueSummary = $<HTMLSpanElement>("queue-summary");
const elModeSelect = $<HTMLSelectElement>("mode-select");
const elModeHint = $<HTMLDivElement>("mode-hint");
const elOutputDir = $<HTMLInputElement>("output-dir");
const elToolCell = $<HTMLSpanElement>("tool-status-cell");
const elStatusLeft = $<HTMLSpanElement>("status-left");
const elPreviewBanner = $<HTMLDivElement>("preview-banner");
const elProgressPercent = $<HTMLSpanElement>("progress-percent");
const elProgressFill = $<HTMLDivElement>("progress-fill");
const elLogOutput = $<HTMLDivElement>("log-output");

const btnAddFiles = $<HTMLButtonElement>("btn-add-files");
const btnAddFolder = $<HTMLButtonElement>("btn-add-folder");
const btnClearQueue = $<HTMLButtonElement>("btn-clear-queue");
const btnCheckTools = $<HTMLButtonElement>("btn-check-tools");
const btnPickOutput = $<HTMLButtonElement>("btn-pick-output");
const btnClearOutput = $<HTMLButtonElement>("btn-clear-output");
const btnStart = $<HTMLButtonElement>("btn-start");
const btnOpenOutput = $<HTMLButtonElement>("btn-open-output");
const btnClearLog = $<HTMLButtonElement>("btn-clear-log");

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value >= 100 ? 0 : 2)} ${units[unitIndex]}`;
}

function nowTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

function appendLog(entry: LogEventPayload): void {
  const line = document.createElement("div");
  line.className = `log-line log-${entry.level}`;
  const tagMap: Record<LogEventPayload["level"], string> = {
    info: "信息",
    warn: "警告",
    error: "错误",
    success: "完成",
  };
  line.textContent = `[${entry.timestamp}] [${tagMap[entry.level]}] ${entry.message}`;
  elLogOutput.appendChild(line);
  while (elLogOutput.childElementCount > 1000) {
    elLogOutput.firstElementChild?.remove();
  }
  elLogOutput.scrollTop = elLogOutput.scrollHeight;
}

function setProgress(current: number, total: number, statusText: string): void {
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
  elStatusLeft.textContent = statusText;
  elProgressPercent.textContent = `${pct}%`;
  elProgressFill.style.width = `${pct}%`;
}

function renderModeHint(): void {
  const mode = elModeSelect.value as JobMode;
  elModeHint.textContent = MODE_HINTS[mode] ?? "";
}

function renderToolStatus(status: ToolCheckResult): void {
  state.toolStatus = status;
  if (status.ready) {
    elToolCell.className = "status-cell status-tools ok";
    elToolCell.textContent = `工具已就绪 (${status.platform})`;
    elToolCell.title = [
      `ctrtool: ${status.ctrtool.path ?? "已找到"}`,
      `makerom: ${status.makerom.path ?? "已找到"}`,
      `decrypt: ${status.decrypt.path ?? "已找到"}`,
      `seeddb: ${status.seeddb.found ? status.seeddb.path : "未找到"}`,
    ].join("\n");
  } else {
    const missing = [status.ctrtool, status.makerom, status.decrypt]
      .filter((t) => !t.found)
      .map((t) => t.name)
      .join(" / ");
    elToolCell.className = "status-cell status-tools missing";
    elToolCell.textContent = `缺少工具: ${missing}`;
    elToolCell.title = status.searchHint;
  }
  syncButtons();
}

function syncButtons(): void {
  const hasValid = state.queue.some((item) => item.isValid);
  const toolsReady = state.toolStatus?.ready ?? false;
  btnStart.disabled = state.running || !hasValid || !toolsReady;
  btnAddFiles.disabled = state.running;
  btnAddFolder.disabled = state.running;
  btnClearQueue.disabled = state.running || state.queue.length === 0;
  btnPickOutput.disabled = state.running;
  btnClearOutput.disabled = state.running;
  elModeSelect.disabled = state.running;
  btnOpenOutput.disabled = !(state.outputDir || state.lastOutputDir);
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderQueue(): void {
  if (state.queue.length === 0) {
    elQueueSummary.textContent = "共 0 个文件";
    elQueueTbody.innerHTML = `
      <tr class="empty-row">
        <td colspan="6">暂无文件，点击上方按钮或直接将文件拖到此窗口中。</td>
      </tr>
    `;
    syncButtons();
    return;
  }

  const encryptedCount = state.queue.filter((x) => x.isValid && x.isEncrypted).length;
  elQueueSummary.textContent = `共 ${state.queue.length} 个文件（其中 ${encryptedCount} 个已加密）`;

  elQueueTbody.innerHTML = state.queue
    .map((item, idx) => {
      const kindCls =
        item.kind === "patch" || item.kind === "dlc" ? "kind-patch" : "kind-game";

      const stateHtml = !item.isValid
        ? `<span class="state-err" title="${escapeHtml(item.errorMessage ?? "")}">无效</span>`
        : item.isEncrypted
          ? `<span class="state-enc">已加密</span>`
          : `<span class="state-dec">已解密</span>`;

      const idVer = item.isValid
        ? `${item.titleId || "-"} / v${item.versionStr}`
        : item.errorMessage ?? "无法解析";

      return `
        <tr class="${item.isValid ? "" : "row-invalid"}">
          <td title="${escapeHtml(item.path)}">${escapeHtml(item.fileName)}</td>
          <td class="${kindCls}">${escapeHtml(item.kindLabel)}</td>
          <td class="mono" title="${escapeHtml(idVer)}">${escapeHtml(idVer)}</td>
          <td>${stateHtml}</td>
          <td class="mono">${formatBytes(item.sizeBytes)}</td>
          <td class="col-act">
            <button
              class="link-remove"
              type="button"
              data-remove-index="${idx}"
              ${state.running ? "disabled" : ""}
            >移除</button>
          </td>
        </tr>
      `;
    })
    .join("");

  elQueueTbody.querySelectorAll<HTMLButtonElement>("[data-remove-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = Number(btn.dataset.removeIndex);
      if (!Number.isNaN(index)) {
        state.queue.splice(index, 1);
        renderQueue();
      }
    });
  });

  syncButtons();
}

async function addPathsToQueue(paths: string[]): Promise<void> {
  if (paths.length === 0 || state.running) return;
  elStatusLeft.textContent = "正在扫描文件…";
  appendLog({
    timestamp: nowTime(),
    level: "info",
    message: `正在扫描并解析 ${paths.length} 个路径…`,
  });

  try {
    const inspected = await inspectPaths(paths);
    const existing = new Set(state.queue.map((x) => x.path));
    let added = 0;
    for (const item of inspected) {
      if (!existing.has(item.path)) {
        state.queue.push(item);
        existing.add(item.path);
        added += 1;
      }
    }
    elStatusLeft.textContent = added > 0 ? `已添加 ${added} 个文件，就绪` : "未发现新文件";
    appendLog({
      timestamp: nowTime(),
      level: added > 0 ? "success" : "warn",
      message: added > 0 ? `已加入队列 ${added} 个 ROM 文件。` : "未发现新的 .cia / .cci / .3ds 文件。",
    });
    renderQueue();
  } catch (err) {
    elStatusLeft.textContent = "解析失败";
    appendLog({
      timestamp: nowTime(),
      level: "error",
      message: `解析文件失败：${String(err)}`,
    });
  }
}

async function refreshTools(): Promise<void> {
  elToolCell.className = "status-cell status-tools";
  elToolCell.textContent = "工具状态：正在检测…";
  try {
    const status = await checkTools();
    renderToolStatus(status);
    if (!status.ready) {
      appendLog({
        timestamp: nowTime(),
        level: "warn",
        message: `缺少底层工具，请检查：${status.searchHint}`,
      });
    }
  } catch (err) {
    appendLog({
      timestamp: nowTime(),
      level: "error",
      message: `检测工具失败：${String(err)}`,
    });
  }
}

async function startJobs(): Promise<void> {
  const validItems = state.queue.filter((x) => x.isValid);
  if (validItems.length === 0 || state.running) return;

  const mode = elModeSelect.value as JobMode;
  state.running = true;
  syncButtons();
  setProgress(0, validItems.length, `准备处理 ${validItems.length} 个文件…`);

  appendLog({
    timestamp: nowTime(),
    level: "info",
    message: `开始执行任务（共 ${validItems.length} 项，模式：${elModeSelect.selectedOptions[0]?.textContent ?? mode}）`,
  });

  try {
    const result = await runConversionJobs(
      validItems.map((x) => x.path),
      mode,
      state.outputDir,
    );

    const firstOut = result.results.find((r) => r.outputPath)?.outputPath;
    if (firstOut) {
      const sep = firstOut.includes("\\") ? "\\" : "/";
      const idx = firstOut.lastIndexOf(sep);
      if (idx > 0) state.lastOutputDir = firstOut.slice(0, idx);
    }

    setProgress(
      result.total,
      result.total,
      `处理完成：成功 ${result.succeeded}，跳过 ${result.skipped}，失败 ${result.failed}`,
    );
    appendLog({
      timestamp: nowTime(),
      level: result.failed > 0 ? "warn" : "success",
      message: `全部结束 — 成功 ${result.succeeded} / 跳过 ${result.skipped} / 失败 ${result.failed}`,
    });
  } catch (err) {
    setProgress(0, 1, "执行发生错误");
    appendLog({
      timestamp: nowTime(),
      level: "error",
      message: `批量执行异常：${String(err)}`,
    });
  } finally {
    state.running = false;
    syncButtons();
  }
}

async function init(): Promise<void> {
  renderModeHint();
  renderQueue();

  elModeSelect.addEventListener("change", renderModeHint);

  btnAddFiles.addEventListener("click", async () => {
    const files = await pickRomFiles();
    await addPathsToQueue(files);
  });

  btnAddFolder.addEventListener("click", async () => {
    const folder = await pickFolder("选择包含 3DS ROM 的文件夹");
    if (folder) await addPathsToQueue([folder]);
  });

  btnClearQueue.addEventListener("click", () => {
    state.queue = [];
    setProgress(0, 1, "就绪");
    renderQueue();
  });

  btnCheckTools.addEventListener("click", () => {
    void refreshTools();
  });

  btnPickOutput.addEventListener("click", async () => {
    const folder = await pickFolder("选择输出目录");
    if (folder) {
      state.outputDir = folder;
      elOutputDir.value = folder;
      syncButtons();
    }
  });

  btnClearOutput.addEventListener("click", () => {
    state.outputDir = null;
    elOutputDir.value = "";
    syncButtons();
  });

  btnStart.addEventListener("click", () => {
    void startJobs();
  });

  btnOpenOutput.addEventListener("click", () => {
    const target = state.outputDir || state.lastOutputDir;
    if (target) void openPathInExplorer(target);
  });

  btnClearLog.addEventListener("click", () => {
    elLogOutput.innerHTML = "";
  });

  if (!isTauriRuntime()) {
    elPreviewBanner.classList.remove("hidden");
    await refreshTools();
    await addPathsToQueue(["preview"]);
    return;
  }

  await subscribeEvents({
    onLog: (payload) => appendLog(payload),
    onProgress: (p) =>
      setProgress(p.current, p.total, `${p.stage} (${p.current}/${p.total})：${p.fileName}`),
    onDropFiles: (paths) => void addPathsToQueue(paths),
    onDragHover: (hovering) => elDropZone.classList.toggle("drag-over", hovering),
  });

  appendLog({
    timestamp: nowTime(),
    level: "info",
    message: "就绪。拖入 .cia / .cci / .3ds 文件或文件夹即可开始处理。",
  });
  await refreshTools();
}

void init();
