import "./styles.css";
import {
  LOCALE_OPTIONS,
  TRANSLATIONS,
  detectInitialLocale,
  formatBackendLog,
  saveLocale,
  type LocaleCode,
  type Messages,
} from "./i18n";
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

const state: {
  locale: LocaleCode;
  queue: RomInfo[];
  running: boolean;
  outputDir: string | null;
  lastOutputDir: string | null;
  toolStatus: ToolCheckResult | null;
} = {
  locale: detectInitialLocale(),
  queue: [],
  running: false,
  outputDir: null,
  lastOutputDir: null,
  toolStatus: null,
};

const t = (): Messages => TRANSLATIONS[state.locale];

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
};

const elAppTitle = $<HTMLSpanElement>("app-title");
const elLangSelect = $<HTMLSelectElement>("lang-select");
const elDropZone = $<HTMLElement>("drop-zone");
const elQueueGroupTitle = $<HTMLDivElement>("queue-group-title");
const elQueueTbody = $<HTMLTableSectionElement>("queue-tbody");
const elQueueSummary = $<HTMLSpanElement>("queue-summary");
const elThName = $<HTMLTableCellElement>("th-name");
const elThKind = $<HTMLTableCellElement>("th-kind");
const elThId = $<HTMLTableCellElement>("th-id");
const elThState = $<HTMLTableCellElement>("th-state");
const elThSize = $<HTMLTableCellElement>("th-size");
const elThAct = $<HTMLTableCellElement>("th-act");
const elOptionsGroupTitle = $<HTMLDivElement>("options-group-title");
const elLabelMode = $<HTMLLabelElement>("label-mode");
const elLabelOutputDir = $<HTMLLabelElement>("label-output-dir");
const elModeSelect = $<HTMLSelectElement>("mode-select");
const elModeHint = $<HTMLDivElement>("mode-hint");
const elOutputDir = $<HTMLInputElement>("output-dir");
const elLogGroupTitle = $<HTMLDivElement>("log-group-title");
const elLogHint = $<HTMLSpanElement>("log-hint");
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
  const m = t();
  const line = document.createElement("div");
  line.className = `log-line log-${entry.level}`;
  const text = formatBackendLog(m, entry.code, entry.params, entry.message);
  line.textContent = `[${entry.timestamp}] [${m.logLevel[entry.level]}] ${text}`;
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
  elModeHint.textContent = t().modes[mode]?.hint ?? "";
}

function renderToolStatus(status: ToolCheckResult): void {
  state.toolStatus = status;
  const m = t();
  if (status.ready) {
    elToolCell.className = "status-cell status-tools ok";
    elToolCell.textContent = m.toolsReady(status.platform);
    elToolCell.title = [
      `ctrtool: ${status.ctrtool.path ?? m.toolsFoundFallback}`,
      `makerom: ${status.makerom.path ?? m.toolsFoundFallback}`,
      `decrypt: ${status.decrypt.path ?? m.toolsFoundFallback}`,
      `seeddb: ${status.seeddb.found ? status.seeddb.path : m.seeddbMissing}`,
    ].join("\n");
  } else {
    const missing = [status.ctrtool, status.makerom, status.decrypt]
      .filter((item) => !item.found)
      .map((item) => item.name)
      .join(" / ");
    elToolCell.className = "status-cell status-tools missing";
    elToolCell.textContent = m.toolsMissing(missing);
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
  elLangSelect.disabled = state.running;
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
  const m = t();
  if (state.queue.length === 0) {
    elQueueSummary.textContent = m.queueCountZero;
    elQueueTbody.innerHTML = `
      <tr class="empty-row">
        <td colspan="6">${escapeHtml(m.queueEmpty)}</td>
      </tr>
    `;
    syncButtons();
    return;
  }

  const encryptedCount = state.queue.filter((x) => x.isValid && x.isEncrypted).length;
  elQueueSummary.textContent = m.queueSummary(state.queue.length, encryptedCount);

  elQueueTbody.innerHTML = state.queue
    .map((item, idx) => {
      const kindCls =
        item.kind === "patch" || item.kind === "dlc" ? "kind-patch" : "kind-game";
      const kindLabel = m.kinds[item.kind] ?? item.kindLabel;

      const stateHtml = !item.isValid
        ? `<span class="state-err" title="${escapeHtml(item.errorMessage ?? "")}">${escapeHtml(m.stateInvalid)}</span>`
        : item.isEncrypted
          ? `<span class="state-enc">${escapeHtml(m.stateEncrypted)}</span>`
          : `<span class="state-dec">${escapeHtml(m.stateDecrypted)}</span>`;

      const idVer = item.isValid
        ? `${item.titleId || "-"} / v${item.versionStr}`
        : item.errorMessage ?? m.parseErrorFallback;

      return `
        <tr class="${item.isValid ? "" : "row-invalid"}">
          <td title="${escapeHtml(item.path)}">${escapeHtml(item.fileName)}</td>
          <td class="${kindCls}">${escapeHtml(kindLabel)}</td>
          <td class="mono" title="${escapeHtml(idVer)}">${escapeHtml(idVer)}</td>
          <td>${stateHtml}</td>
          <td class="mono">${formatBytes(item.sizeBytes)}</td>
          <td class="col-act">
            <button
              class="link-remove"
              type="button"
              data-remove-index="${idx}"
              ${state.running ? "disabled" : ""}
            >${escapeHtml(m.remove)}</button>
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

function applyLocale(locale: LocaleCode): void {
  state.locale = locale;
  saveLocale(locale);
  const m = t();

  document.documentElement.lang = locale;
  document.title = m.docTitle;
  elAppTitle.textContent = m.appTitle;
  btnCheckTools.textContent = m.checkTools;
  elPreviewBanner.textContent = m.previewNotice;

  elQueueGroupTitle.textContent = m.queueGroupTitle;
  btnAddFiles.textContent = m.addFiles;
  btnAddFolder.textContent = m.addFolder;
  btnClearQueue.textContent = m.clearList;

  elThName.textContent = m.colName;
  elThKind.textContent = m.colKind;
  elThId.textContent = m.colIdVer;
  elThState.textContent = m.colState;
  elThSize.textContent = m.colSize;
  elThAct.textContent = m.colAction;

  elOptionsGroupTitle.textContent = m.optionsGroupTitle;
  elLabelMode.textContent = m.modeLabel;
  elLabelOutputDir.textContent = m.outputDirLabel;
  elOutputDir.placeholder = m.outputDirPlaceholder;
  btnPickOutput.textContent = m.browse;
  btnClearOutput.textContent = m.sameDir;

  for (const opt of Array.from(elModeSelect.options)) {
    const modeKey = opt.value as JobMode;
    if (m.modes[modeKey]) {
      opt.textContent = m.modes[modeKey].label;
    }
  }
  renderModeHint();

  btnStart.textContent = m.startBtn;
  btnOpenOutput.textContent = m.openOutputBtn;

  elLogGroupTitle.textContent = m.logGroupTitle;
  elLogHint.textContent = m.logHint;
  btnClearLog.textContent = m.clearLog;

  if (!state.running) {
    elStatusLeft.textContent = m.statusReady;
  }

  if (state.toolStatus) {
    renderToolStatus(state.toolStatus);
  } else {
    elToolCell.textContent = m.toolsChecking;
  }

  renderQueue();
}

async function addPathsToQueue(paths: string[]): Promise<void> {
  if (paths.length === 0 || state.running) return;
  const m = t();
  elStatusLeft.textContent = m.statusScanning;
  appendLog({
    timestamp: nowTime(),
    level: "info",
    message: m.logScanningPaths(paths.length),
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
    elStatusLeft.textContent = added > 0 ? m.statusAdded(added) : m.statusNoNewFiles;
    appendLog({
      timestamp: nowTime(),
      level: added > 0 ? "success" : "warn",
      message: added > 0 ? m.logAddedToQueue(added) : m.logNoNewRoms,
    });
    renderQueue();
  } catch (err) {
    elStatusLeft.textContent = m.statusParseFailed;
    appendLog({
      timestamp: nowTime(),
      level: "error",
      message: m.logParseFailed(String(err)),
    });
  }
}

async function refreshTools(): Promise<void> {
  const m = t();
  elToolCell.className = "status-cell status-tools";
  elToolCell.textContent = m.toolsChecking;
  try {
    const status = await checkTools();
    renderToolStatus(status);
    if (!status.ready) {
      appendLog({
        timestamp: nowTime(),
        level: "warn",
        message: t().logToolsMissing(status.searchHint),
      });
    }
  } catch (err) {
    appendLog({
      timestamp: nowTime(),
      level: "error",
      message: t().logToolsCheckFailed(String(err)),
    });
  }
}

async function startJobs(): Promise<void> {
  const validItems = state.queue.filter((x) => x.isValid);
  if (validItems.length === 0 || state.running) return;

  const m = t();
  const mode = elModeSelect.value as JobMode;
  state.running = true;
  syncButtons();
  setProgress(0, validItems.length, m.statusPreparing(validItems.length));

  appendLog({
    timestamp: nowTime(),
    level: "info",
    message: m.logBatchStart(validItems.length, m.modes[mode].label),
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

    const cur = t();
    setProgress(
      result.total,
      result.total,
      cur.statusFinished(result.succeeded, result.skipped, result.failed),
    );
    appendLog({
      timestamp: nowTime(),
      level: result.failed > 0 ? "warn" : "success",
      message: cur.logBatchDone(result.succeeded, result.skipped, result.failed),
    });
  } catch (err) {
    const cur = t();
    setProgress(0, 1, cur.statusRunError);
    appendLog({
      timestamp: nowTime(),
      level: "error",
      message: cur.logBatchError(String(err)),
    });
  } finally {
    state.running = false;
    syncButtons();
  }
}

async function init(): Promise<void> {
  for (const opt of LOCALE_OPTIONS) {
    const el = document.createElement("option");
    el.value = opt.code;
    el.textContent = opt.nativeName;
    elLangSelect.appendChild(el);
  }
  elLangSelect.value = state.locale;
  elLangSelect.addEventListener("change", () => {
    applyLocale(elLangSelect.value as LocaleCode);
  });

  applyLocale(state.locale);

  elModeSelect.addEventListener("change", renderModeHint);

  btnAddFiles.addEventListener("click", async () => {
    const m = t();
    const files = await pickRomFiles(m.dialogPickFilesTitle, m.dialogFilterRom);
    await addPathsToQueue(files);
  });

  btnAddFolder.addEventListener("click", async () => {
    const folder = await pickFolder(t().dialogPickFolderTitle);
    if (folder) await addPathsToQueue([folder]);
  });

  btnClearQueue.addEventListener("click", () => {
    state.queue = [];
    setProgress(0, 1, t().statusReady);
    renderQueue();
  });

  btnCheckTools.addEventListener("click", () => {
    void refreshTools();
  });

  btnPickOutput.addEventListener("click", async () => {
    const folder = await pickFolder(t().dialogPickOutputTitle);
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
    onProgress: (p) => {
      const m = t();
      const stageText =
        p.stage === "processing"
          ? m.stageProcessing
          : p.stage === "done"
            ? m.stageDone
            : p.stage;
      setProgress(p.current, p.total, m.statusProgress(stageText, p.current, p.total, p.fileName));
    },
    onDropFiles: (paths) => void addPathsToQueue(paths),
    onDragHover: (hovering) => elDropZone.classList.toggle("drag-over", hovering),
  });

  appendLog({
    timestamp: nowTime(),
    level: "info",
    message: t().logStartupReady,
  });
  await refreshTools();
}

void init();
