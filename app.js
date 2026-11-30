(function startApp() {
  "use strict";

  const STORAGE_KEY = "kujiale-link-history-v1";
  const MAX_HISTORY = 8;

  const input = document.querySelector("#effect-url");
  const convertButton = document.querySelector("#convert-button");
  const pasteButton = document.querySelector("#paste-button");
  const clearButton = document.querySelector("#clear-button");
  const resultStatus = document.querySelector("#result-status");
  const resultPanel = document.querySelector("#result-panel");
  const emptyState = document.querySelector("#empty-state");
  const resultList = document.querySelector("#result-list");
  const errorBox = document.querySelector("#error-box");
  const historyPanel = document.querySelector("#history-panel");
  const historyList = document.querySelector("#history-list");
  const clearHistoryButton = document.querySelector("#clear-history-button");
  const installButton = document.querySelector("#install-button");
  const toast = document.querySelector("#toast");
  let toastTimer = null;
  let deferredInstallPrompt = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("visible");
    }, 1800);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }

    return new Promise((resolve, reject) => {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      const copied = document.execCommand("copy");
      helper.remove();
      copied ? resolve() : reject(new Error("copy failed"));
    });
  }

  function loadHistory() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
    } catch (_error) {
      return [];
    }
  }

  function saveHistory(history) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
  }

  function addHistory(designId, sourceUrl) {
    const history = loadHistory().filter((item) => item.designId !== designId);
    history.unshift({
      designId,
      sourceUrl,
      convertedAt: new Date().toISOString(),
    });
    saveHistory(history);
    renderHistory();
  }

  function formatHistoryTime(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? ""
      : new Intl.DateTimeFormat("zh-CN", {
          month: "numeric",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }).format(date);
  }

  function renderHistory() {
    const history = loadHistory();
    historyPanel.hidden = history.length === 0;
    historyList.replaceChildren();

    history.forEach((item) => {
      const row = document.createElement("div");
      row.className = "history-item";

      const link = document.createElement("a");
      link.className = "history-link";
      link.href = item.sourceUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.sourceUrl;
      link.title = item.sourceUrl;

      const time = document.createElement("span");
      time.className = "history-time";
      time.textContent = formatHistoryTime(item.convertedAt);

      row.append(link, time);
      historyList.appendChild(row);
    });
  }

  function buildResult(result) {
    const item = document.createElement("article");
    item.className = "result-item";

    const topLine = document.createElement("div");
    topLine.className = "result-topline";

    const identity = document.createElement("div");
    const designId = document.createElement("p");
    designId.className = "design-id";
    designId.textContent = result.designId;

    const meta = document.createElement("p");
    meta.className = "result-meta";
    meta.textContent = "已识别方案 ID";
    identity.append(designId, meta);

    const ready = document.createElement("span");
    ready.className = "status-pill success";
    ready.textContent = "转换成功";
    topLine.append(identity, ready);

    const link = document.createElement("a");
    link.className = "source-link";
    link.href = result.sourceUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = result.sourceUrl;
    link.title = result.sourceUrl;

    const actions = document.createElement("div");
    actions.className = "result-actions";

    const openButton = document.createElement("button");
    openButton.className = "primary-button";
    openButton.type = "button";
    openButton.textContent = "打开源文件";
    openButton.addEventListener("click", () => {
      window.open(result.sourceUrl, "_blank", "noopener,noreferrer");
    });

    const copyButton = document.createElement("button");
    copyButton.className = "secondary-button";
    copyButton.type = "button";
    copyButton.textContent = "复制链接";
    copyButton.addEventListener("click", () => {
      copyText(result.sourceUrl)
        .then(() => showToast("源文件链接已复制"))
        .catch(() => showToast("复制失败，请手动选择链接"));
    });

    actions.append(openButton, copyButton);
    item.append(topLine, link, actions);
    return item;
  }

  function renderResults(validResults) {
    resultList.replaceChildren();
    validResults.forEach((result) => {
      resultList.appendChild(buildResult(result));
      addHistory(result.designId, result.sourceUrl);
    });

    resultList.hidden = validResults.length === 0;
    emptyState.hidden = validResults.length > 0;
    resultStatus.className =
      validResults.length > 0 ? "status-pill success" : "status-pill";
    resultStatus.textContent =
      validResults.length > 0
        ? `${validResults.length} 条已转换`
        : "等待输入";
  }

  function showError(message) {
    resultList.hidden = true;
    resultList.replaceChildren();
    emptyState.hidden = true;
    errorBox.hidden = false;
    errorBox.textContent = message;
    resultStatus.className = "status-pill error";
    resultStatus.textContent = "无法识别";
    resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  function convertCurrentInput() {
    clearError();
    const rawInputs = window.KujialeLink.parseInputs(input.value);

    if (rawInputs.length === 0) {
      showError("请先粘贴酷家乐效果图或 3D 全景链接。");
      input.focus();
      return;
    }

    const converted = rawInputs.map((raw) => window.KujialeLink.convert(raw));
    const validResults = converted.filter((result) => result.valid);
    const invalidCount = converted.length - validResults.length;
    const uniqueResults = Array.from(
      new Map(validResults.map((result) => [result.designId, result])).values(),
    );

    if (uniqueResults.length === 0) {
      showError(
        "没有识别到方案 ID。请确认链接中包含类似 3FO37T2Y45MO 的 12 位酷家乐方案编号。",
      );
      return;
    }

    renderResults(uniqueResults);
    if (invalidCount > 0) {
      showToast(`成功 ${uniqueResults.length} 条，未识别 ${invalidCount} 条`);
    }
  }

  convertButton.addEventListener("click", convertCurrentInput);
  input.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      convertCurrentInput();
    }
  });

  pasteButton.addEventListener("click", async () => {
    try {
      input.value = await navigator.clipboard.readText();
      input.focus();
    } catch (_error) {
      showToast("浏览器未允许读取剪贴板，请直接粘贴");
    }
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    clearError();
    renderResults([]);
    input.focus();
  });

  clearHistoryButton.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    renderHistory();
    showToast("最近记录已清除");
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    installButton.hidden = true;
    showToast("已安装到桌面");
  });

  installButton.addEventListener("click", async () => {
    if (deferredInstallPrompt) {
      await deferredInstallPrompt.prompt();
      deferredInstallPrompt = null;
      installButton.hidden = true;
      return;
    }

    const isIos =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !window.MSStream;
    showToast(
      isIos
        ? "点浏览器分享按钮，再选“添加到主屏幕”"
        : "请使用浏览器菜单中的“安装应用”或“添加到主屏幕”",
    );
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js?v=3").catch(() => {
        // Offline caching is optional; the converter still works without it.
      });
    });
  }

  const isIosStandalone = Boolean(navigator.standalone);
  const isIosDevice = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIosDevice && !isIosStandalone) {
    installButton.hidden = false;
  }

  renderHistory();
})();
