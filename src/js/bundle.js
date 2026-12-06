// Auto-bundled for direct browser & file:// compatibility
(() => {
function computeLineDiff(leftText = "", rightText = "") {
  const leftLines = String(leftText).split(/\r?\n/);
  const rightLines = String(rightText).split(/\r?\n/);
  const n = leftLines.length;
  const m = rightLines.length;

  // LCS DP table
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (leftLines[i] === rightLines[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const hunks = [];
  let i = 0;
  let j = 0;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  while (i < n && j < m) {
    if (leftLines[i] === rightLines[j]) {
      hunks.push({ type: "equal", leftNum: i + 1, rightNum: j + 1, text: leftLines[i] });
      unchanged++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      hunks.push({ type: "remove", leftNum: i + 1, rightNum: null, text: leftLines[i] });
      removed++;
      i++;
    } else {
      hunks.push({ type: "add", leftNum: null, rightNum: j + 1, text: rightLines[j] });
      added++;
      j++;
    }
  }

  while (i < n) {
    hunks.push({ type: "remove", leftNum: i + 1, rightNum: null, text: leftLines[i] });
    removed++;
    i++;
  }

  while (j < m) {
    hunks.push({ type: "add", leftNum: null, rightNum: j + 1, text: rightLines[j] });
    added++;
    j++;
  }

  return { hunks, stats: { added, removed, unchanged } };
}

const REGEX_PRESETS = [
  {
    name: "Email Address",
    pattern: "([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})",
    flags: "g",
    sample: "Contact us at elif@pulseapi.dev or support@company.com.tr for details."
  },
  {
    name: "Semantic Version",
    pattern: "v?(\\d+)\\.(\\d+)\\.(\\d+)(?:-([0-9A-Za-z-]+))?",
    flags: "g",
    sample: "Released v1.4.2 and v2.0.0-beta1 (deprecated 0.9.8)."
  },
  {
    name: "ISO 8601 Date",
    pattern: "(\\d{4})-(\\d{2})-(\\d{2})",
    flags: "g",
    sample: "Sprint started 2026-11-20 and ends on 2026-12-06."
  },
  {
    name: "URLs (HTTPS)",
    pattern: "https:\\/\\/([\\w.-]+)(\\/[^\\s]*)?",
    flags: "gi",
    sample: "Docs: https://developer.mozilla.org/en-US/docs/Web and https://github.com/octocat"
  }
];

function evaluateRegex(pattern, flags = "g", text = "") {
  if (!pattern) {
    return { valid: true, error: null, matches: [] };
  }

  let regex;
  try {
    regex = new RegExp(pattern, flags);
  } catch (err) {
    return { valid: false, error: err.message, matches: [] };
  }

  const matches = [];
  if (flags.includes("g")) {
    let m;
    let guard = 0;
    while ((m = regex.exec(text)) !== null && guard < 500) {
      guard++;
      matches.push({
        fullMatch: m[0],
        index: m.index,
        endIndex: m.index + m[0].length,
        groups: m.slice(1)
      });
      if (m[0].length === 0) regex.lastIndex++;
    }
  } else {
    const m = regex.exec(text);
    if (m) {
      matches.push({
        fullMatch: m[0],
        index: m.index,
        endIndex: m.index + m[0].length,
        groups: m.slice(1)
      });
    }
  }

  return { valid: true, error: null, matches };
}


const SAMPLE_LEFT = `function fetchUser(id) {
  const url = "/api/users/" + id;
  return fetch(url)
    .then(res => res.json())
    .catch(err => console.log(err));
}`;

const SAMPLE_RIGHT = `async function fetchUser(id) {
  const url = \`/api/v2/users/\${id}\`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}`;

const state = {
  mode: "diff",
  theme: "dark",
  leftText: SAMPLE_LEFT,
  rightText: SAMPLE_RIGHT,
  pattern: REGEX_PRESETS[0].pattern,
  flags: { g: true, i: false, m: false },
  regexText: REGEX_PRESETS[0].sample
};

const els = {
  tabDiff: document.getElementById("tabDiff"),
  tabRegex: document.getElementById("tabRegex"),
  diffPanel: document.getElementById("diffPanel"),
  regexPanel: document.getElementById("regexPanel"),
  themeBtn: document.getElementById("themeBtn"),
  leftInput: document.getElementById("leftInput"),
  rightInput: document.getElementById("rightInput"),
  swapBtn: document.getElementById("swapBtn"),
  sampleDiffBtn: document.getElementById("sampleDiffBtn"),
  diffStats: document.getElementById("diffStats"),
  diffOutput: document.getElementById("diffOutput"),
  regexPattern: document.getElementById("regexPattern"),
  regexInputText: document.getElementById("regexInputText"),
  flagBtns: document.querySelectorAll("[data-flag]"),
  presetBar: document.getElementById("presetBar"),
  regexStatus: document.getElementById("regexStatus"),
  regexHighlighted: document.getElementById("regexHighlighted"),
  regexGroupsBody: document.getElementById("regexGroupsBody")
};

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function applyTheme() {
  document.documentElement.classList.toggle("dark", state.theme === "dark");
  els.themeBtn.textContent = state.theme === "dark" ? "Light Mode" : "Dark Mode";
}

function renderDiff() {
  const { hunks, stats } = computeLineDiff(state.leftText, state.rightText);
  els.diffStats.innerHTML = `
    <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 font-semibold">+${stats.added} added</span>
    <span class="px-2 py-0.5 rounded bg-rose-500/15 text-rose-500 dark:text-rose-400 font-semibold">-${stats.removed} removed</span>
    <span class="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500">${stats.unchanged} unchanged</span>
  `;

  els.diffOutput.innerHTML = hunks.map((h) => {
    const bg = h.type === "add"
      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      : h.type === "remove"
        ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
        : "text-slate-600 dark:text-slate-300";
    const sign = h.type === "add" ? "+" : h.type === "remove" ? "-" : " ";
    return `
      <div class="flex font-mono text-xs leading-6 px-2 ${bg}">
        <span class="w-8 shrink-0 text-slate-400 select-none text-right pr-2">${h.leftNum ?? ""}</span>
        <span class="w-8 shrink-0 text-slate-400 select-none text-right pr-2">${h.rightNum ?? ""}</span>
        <span class="w-4 shrink-0 select-none font-bold">${sign}</span>
        <span class="whitespace-pre-wrap break-all flex-1">${escapeHtml(h.text)}</span>
      </div>
    `;
  }).join("");
}

function renderRegex() {
  const activeFlags = Object.entries(state.flags).filter(([, v]) => v).map(([k]) => k).join("");
  const res = evaluateRegex(state.pattern, activeFlags, state.regexText);

  if (!res.valid) {
    els.regexStatus.textContent = `Error: ${res.error}`;
    els.regexStatus.className = "text-xs px-2.5 py-1 rounded bg-rose-500/15 text-rose-500 dark:text-rose-400 font-medium";
    els.regexHighlighted.textContent = state.regexText;
    els.regexGroupsBody.innerHTML = "";
    return;
  }

  els.regexStatus.textContent = `${res.matches.length} match${res.matches.length === 1 ? "" : "es"}`;
  els.regexStatus.className = "text-xs px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-medium";

  let html = "";
  let cursor = 0;
  res.matches.forEach((m, idx) => {
    html += escapeHtml(state.regexText.slice(cursor, m.index));
    const color = idx % 2 === 0
      ? "bg-indigo-500/30 border-b-2 border-indigo-400 text-indigo-950 dark:text-white"
      : "bg-amber-500/30 border-b-2 border-amber-400 text-amber-950 dark:text-white";
    html += `<mark class="${color} rounded-sm px-0.5">${escapeHtml(m.fullMatch)}</mark>`;
    cursor = m.endIndex;
  });
  html += escapeHtml(state.regexText.slice(cursor));
  els.regexHighlighted.innerHTML = html || `<span class="text-slate-400">Enter test string...</span>`;

  els.regexGroupsBody.innerHTML = res.matches.length === 0
    ? `<tr><td colspan="4" class="py-4 text-center text-xs text-slate-500">No matches found.</td></tr>`
    : res.matches.map((m, idx) => `
        <tr class="border-b border-slate-200 dark:border-slate-800/70">
          <td class="py-1.5 px-3 text-xs text-slate-500">#${idx + 1}</td>
          <td class="py-1.5 px-3 text-xs font-mono text-indigo-500 dark:text-indigo-400">${escapeHtml(m.fullMatch)}</td>
          <td class="py-1.5 px-3 text-xs font-mono text-slate-500">${m.index}..${m.endIndex}</td>
          <td class="py-1.5 px-3 text-xs font-mono">${m.groups.length ? m.groups.map((g, gi) => `<span class="inline-block mr-1.5 px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">$${gi + 1}: ${escapeHtml(g ?? "undefined")}</span>`).join("") : "<span class='text-slate-400'>None</span>"}</td>
        </tr>
      `).join("");
}

function renderPresets() {
  els.presetBar.innerHTML = REGEX_PRESETS.map((p, idx) => `
    <button type="button" data-preset="${idx}" class="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-indigo-500 text-xs font-medium transition-colors">${p.name}</button>
  `).join("");
}

function switchMode(mode) {
  state.mode = mode;
  const isDiff = mode === "diff";
  els.diffPanel.classList.toggle("hidden", !isDiff);
  els.regexPanel.classList.toggle("hidden", isDiff);
  els.tabDiff.className = isDiff
    ? "px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white"
    : "px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800";
  els.tabRegex.className = !isDiff
    ? "px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white"
    : "px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800";
}

function bindEvents() {
  els.tabDiff.addEventListener("click", () => switchMode("diff"));
  els.tabRegex.addEventListener("click", () => switchMode("regex"));
  els.themeBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  });

  els.leftInput.addEventListener("input", (e) => { state.leftText = e.target.value; renderDiff(); });
  els.rightInput.addEventListener("input", (e) => { state.rightText = e.target.value; renderDiff(); });
  els.swapBtn.addEventListener("click", () => {
    [state.leftText, state.rightText] = [state.rightText, state.leftText];
    els.leftInput.value = state.leftText;
    els.rightInput.value = state.rightText;
    renderDiff();
  });
  els.sampleDiffBtn.addEventListener("click", () => {
    state.leftText = SAMPLE_LEFT;
    state.rightText = SAMPLE_RIGHT;
    els.leftInput.value = SAMPLE_LEFT;
    els.rightInput.value = SAMPLE_RIGHT;
    renderDiff();
  });

  els.regexPattern.addEventListener("input", (e) => { state.pattern = e.target.value; renderRegex(); });
  els.regexInputText.addEventListener("input", (e) => { state.regexText = e.target.value; renderRegex(); });

  els.flagBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.flag;
      state.flags[f] = !state.flags[f];
      btn.className = state.flags[f]
        ? "px-2.5 py-1 rounded text-xs font-mono font-bold bg-indigo-600 text-white"
        : "px-2.5 py-1 rounded text-xs font-mono bg-slate-200 dark:bg-slate-800 text-slate-500";
      renderRegex();
    });
  });

  els.presetBar.addEventListener("click", (e) => {
    const idx = e.target.dataset.preset;
    if (idx === undefined) return;
    const p = REGEX_PRESETS[Number(idx)];
    state.pattern = p.pattern;
    state.regexText = p.sample;
    state.flags = { g: p.flags.includes("g"), i: p.flags.includes("i"), m: p.flags.includes("m") };
    els.regexPattern.value = state.pattern;
    els.regexInputText.value = state.regexText;
    els.flagBtns.forEach((btn) => {
      const f = btn.dataset.flag;
      btn.className = state.flags[f]
        ? "px-2.5 py-1 rounded text-xs font-mono font-bold bg-indigo-600 text-white"
        : "px-2.5 py-1 rounded text-xs font-mono bg-slate-200 dark:bg-slate-800 text-slate-500";
    });
    renderRegex();
  });
}

applyTheme();
els.leftInput.value = state.leftText;
els.rightInput.value = state.rightText;
els.regexPattern.value = state.pattern;
els.regexInputText.value = state.regexText;
renderPresets();
bindEvents();
renderDiff();
renderRegex();
})();
