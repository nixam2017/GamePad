(function () {
  "use strict";

  const T = window.GamePadTelemetry;
  const $ = (id) => document.getElementById(id);

  const authGate = $("auth-gate");
  const consoleMain = $("console-main");
  const unlockedActions = $("unlocked-actions");
  const gateTitle = $("gate-title");
  const gateDesc = $("gate-desc");
  const gateForm = $("gate-form");
  const gateInput = $("gate-input");
  const gateConfirm = $("gate-confirm");
  const gateSubmit = $("gate-submit");
  const gateError = $("gate-error");
  const gateResetLink = $("gate-reset-link");

  const profileSelect = $("profile-select");
  const addProfileBtn = $("add-profile-btn");
  const lockBtn = $("lock-btn");
  const sampleBanner = $("sample-banner");
  const clearSampleTop = $("clear-sample-top");
  const kpiStrip = $("kpi-strip");
  const gameGrid = $("game-grid");
  const logFilter = $("log-filter");
  const logBody = $("log-body");
  const sampleBtn = $("sample-btn");
  const exportCsvBtn = $("export-csv-btn");
  const exportJsonBtn = $("export-json-btn");
  const contLimitInput = $("cont-limit");
  const dailyLimitInput = $("daily-limit");
  const saveCfgBtn = $("save-cfg-btn");
  const wipeBtn = $("wipe-btn");

  let unlocked = false;

  function esc(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function showGate() {
    unlocked = false;
    authGate.classList.remove("hidden");
    consoleMain.classList.add("hidden");
    unlockedActions.classList.add("hidden");
    gateInput.value = "";
    gateConfirm.value = "";
    gateError.textContent = "";

    const configured = T.hasPasscode();
    if (configured) {
      gateTitle.textContent = "Administrator Passcode Required";
      gateDesc.textContent = "Enter your local kid-guard passcode to view session telemetry and export reports.";
      gateConfirm.classList.add("hidden");
      gateConfirm.required = false;
      gateSubmit.textContent = "Unlock Console";
      gateResetLink.classList.remove("hidden");
    } else {
      gateTitle.textContent = "Set Administrator Kid-Guard PIN";
      gateDesc.textContent = "Choose a 4+ character passcode stored locally as a salted hash so young players stay in the arcade while adults can review trends.";
      gateConfirm.classList.remove("hidden");
      gateConfirm.required = true;
      gateSubmit.textContent = "Save & Open Console";
      gateResetLink.classList.add("hidden");
    }
  }

  function showConsole() {
    unlocked = true;
    authGate.classList.add("hidden");
    consoleMain.classList.remove("hidden");
    unlockedActions.classList.remove("hidden");
    populateControls();
    renderAll();
  }

  function populateControls() {
    const cfg = T.getConfig();
    profileSelect.innerHTML = (cfg.profiles || ["Player A"]).map((p) =>
      `<option value="${esc(p)}" ${p === cfg.activeProfile ? "selected" : ""}>${esc(p)}</option>`
    ).join("");
    contLimitInput.value = String(cfg.continuousLimitMins || 20);
    dailyLimitInput.value = String(cfg.dailyLimitMins || 30);

    const prev = logFilter.value || "all";
    logFilter.innerHTML = `<option value="all">All tracked games</option>` +
      Object.keys(T.TARGETS).map((gid) => `<option value="${esc(gid)}">${esc(T.TARGETS[gid].title)}</option>`).join("");
    logFilter.value = prev;
  }

  function sparkSvg(series) {
    if (!series || series.length < 2) {
      return `<svg class="ad-spark-svg" viewBox="0 0 148 46" aria-hidden="true"><line x1="8" y1="23" x2="140" y2="23" stroke="#cbd5e1" stroke-dasharray="4 4" stroke-width="2"/></svg>`;
    }
    const vals = series.map((p) => p.v);
    const min = Math.min(...vals, 0);
    const max = Math.max(...vals, 100);
    const span = Math.max(10, max - min);
    const pts = vals.map((v, i) => {
      const x = 8 + (i / (vals.length - 1)) * 132;
      const y = 38 - ((v - min) / span) * 30;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
    const last = vals[vals.length - 1];
    const lx = 140;
    const ly = (38 - ((last - min) / span) * 30).toFixed(1);
    const stroke = last >= vals[0] ? "#059669" : "#dc2626";
    return `<svg class="ad-spark-svg" viewBox="0 0 148 46" aria-hidden="true">` +
      `<polyline fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>` +
      `<circle cx="${lx}" cy="${ly}" r="3.6" fill="${stroke}"/></svg>`;
  }

  function flagBadges(flags) {
    const out = [];
    if (flags.prolonged > 0) out.push(`<span class="ad-flag prolonged">Prolonged ×${flags.prolonged}</span>`);
    if (flags.drift > 0) out.push(`<span class="ad-flag drift">Fatigue Drift ×${flags.drift}</span>`);
    if (flags.retryBurst > 0) out.push(`<span class="ad-flag retry">Retry Burst ×${flags.retryBurst}</span>`);
    if (flags.ceiling > 0) out.push(`<span class="ad-flag ceiling">Stretch Ready ×${flags.ceiling}</span>`);
    if (out.length === 0) out.push(`<span class="ad-flag ok">No Alerts</span>`);
    return out.join("");
  }

  function renderAll() {
    const cfg = T.getConfig();
    const prof = profileSelect.value || cfg.activeProfile || "Player A";
    const summary = T.getSummary({ includeSample: true, profile: prof });
    const hasSample = summary.hasSample;
    sampleBanner.classList.toggle("hidden", !hasSample);
    sampleBtn.textContent = hasSample ? "Refresh Sample Data" : "Preview Sample Data";

    const kpis = [
      { label: "Sessions Logged", val: summary.totalSessions, note: `${summary.totalMins} total min` },
      { label: "Today Playtime", val: `${summary.todayMins}m`, note: `Target cap: ${cfg.dailyLimitMins || 30}m`, alert: summary.dailyLimitAlert },
      { label: "Median Session", val: `${summary.medianSessionMins}m`, note: `Goldilocks zone: 5–15m` },
      { label: "Prolonged Blocks", val: summary.prolongedCount, note: `≥${cfg.continuousLimitMins || 20}m continuous`, alert: summary.prolongedCount > 0 },
      { label: "Fatigue Drift", val: summary.driftCount, note: `Late RT ≥ +22% slower`, alert: summary.driftCount > 0 },
      { label: "Calm Mode Use", val: `${summary.calmPct}%`, note: `${summary.ceilingCount} ceiling stretch flags` }
    ];
    kpiStrip.innerHTML = kpis.map((k) =>
      `<div class="ad-kpi ${k.alert ? "alert" : ""}">` +
      `<div class="ad-kpi-label">${esc(k.label)}</div>` +
      `<div class="ad-kpi-val">${esc(k.val)}</div>` +
      `<div class="ad-kpi-note">${esc(k.note)}</div></div>`
    ).join("");

    const labelMap = {
      improving: "Improving",
      steady: "Steady",
      watch: "Watch",
      baseline_only: "Baseline Set",
      empty: "No Sessions"
    };

    gameGrid.innerHTML = Object.keys(summary.byGame).map((gid) => {
      const g = summary.byGame[gid];
      const sp = g.spec;
      const tr = g.trend;
      const deltaStr = tr.delta === null ? "—" : `${tr.delta > 0 ? "+" : ""}${tr.delta}${esc(sp.primaryUnit)}`;
      const baseRec = tr.baseline === null ? "Play 2+ sessions" : `${tr.baseline}${esc(sp.primaryUnit)} → ${tr.recent}${esc(sp.primaryUnit)}`;
      const secVal = g.recentSecondary === null ? "—" : `${g.recentSecondary}${esc(sp.secondaryUnit)}`;
      const rtStr = g.avgRtMs === null ? "—" : `${g.avgRtMs}ms`;
      const iqrStr = g.avgRtIqrMs === null ? "—" : `±${g.avgRtIqrMs}`;

      return `<article class="ad-card">` +
        `<div class="ad-card-top"><div><h3>${esc(sp.title)}</h3><div class="ad-domain">${esc(sp.domain)}</div></div>` +
        `<span class="ad-pill ${esc(tr.status)}">${esc(labelMap[tr.status] || tr.status)}</span></div>` +
        `<p class="ad-aim">${esc(sp.aim)}</p>` +
        `<p class="ad-profiles"><strong>Profiles:</strong> ${esc(sp.brainProfiles)}</p>` +
        `<div class="ad-spark-box"><div><div class="ad-metric-big">${esc(deltaStr)}</div>` +
        `<div class="ad-metric-sub">${esc(sp.primaryLabel)} (${esc(baseRec)})</div></div>${sparkSvg(tr.series)}</div>` +
        `<div class="ad-stats-row">` +
        `<div class="ad-mini-stat">${esc(sp.secondaryLabel)}<strong>${esc(secVal)}</strong></div>` +
        `<div class="ad-mini-stat">RT Med / IQR<strong>${esc(rtStr)} ${esc(iqrStr)}</strong></div>` +
        `<div class="ad-mini-stat">Sessions / Min<strong>${g.sessions} / ${g.totalMins}m</strong></div>` +
        `</div>` +
        `<div class="ad-flags">${flagBadges(g.flags)}</div>` +
        `</article>`;
    }).join("");

    // Log table
    const filt = logFilter.value || "all";
    const rows = summary.sessions
      .filter((s) => filt === "all" || s.gameId === filt)
      .slice(-40)
      .reverse();

    if (rows.length === 0) {
      logBody.innerHTML = `<tr><td colspan="10" style="text-align:center;color:#64748b;padding:24px;">No sessions recorded yet for this profile. Play any highlighted game (or click <strong>Preview Sample Data</strong> above to inspect the dashboard layout).</td></tr>`;
    } else {
      logBody.innerHTML = rows.map((s) => {
        const sp = T.TARGETS[s.gameId] || { title: s.gameId, primaryUnit: "", secondaryUnit: "" };
        const d = s.derived || {};
        const dt = new Date(s.startedAt);
        const when = `${dt.toLocaleDateString(undefined, { month: "short", day: "numeric" })} ${dt.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
        const mins = `${Math.floor((s.durationMs || 0) / 60000)}m ${Math.round(((s.durationMs || 0) % 60000) / 1000)}s`;
        const pri = d.primaryScore === null || d.primaryScore === undefined ? "—" : `${d.primaryScore}${esc(sp.primaryUnit)}`;
        const sec = d.secondaryMetric === null || d.secondaryMetric === undefined ? "—" : `${d.secondaryMetric}${esc(sp.secondaryUnit)}`;
        const rt = d.rtMedianMs ? `${d.rtMedianMs} / ${d.rtIqrMs || "—"}` : "—";
        const drift = d.fatigueDriftPct === null || d.fatigueDriftPct === undefined ? "—" : `${d.fatigueDriftPct > 0 ? "+" : ""}${d.fatigueDriftPct}%`;
        const sigs = (d.flags || []).length ? d.flags.map((f) => esc(f.replace("_", " "))).join(", ") : "ok";
        return `<tr>` +
          `<td>${esc(when)}${s.sample ? `<span class="ad-tag-sample">SAMPLE</span>` : ""}</td>` +
          `<td><strong>${esc(sp.title)}</strong></td>` +
          `<td>${esc(s.mode)}</td>` +
          `<td>${esc(mins)}</td>` +
          `<td>${pri}</td>` +
          `<td>${sec}</td>` +
          `<td>${esc(rt)}</td>` +
          `<td>${esc(drift)}</td>` +
          `<td>${s.calmMode ? "Calm" : "Std"}</td>` +
          `<td>${sigs}</td></tr>`;
      }).join("");
    }
  }

  function downloadFile(name, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Event bindings
  gateForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = gateInput.value.trim();
    if (val.length < 4) { gateError.textContent = "Passcode must be at least 4 characters."; return; }
    if (!T.hasPasscode()) {
      if (val !== gateConfirm.value.trim()) { gateError.textContent = "Passcodes do not match."; return; }
      T.setPasscode(val);
      showConsole();
    } else if (T.verifyPasscode(val)) {
      showConsole();
    } else {
      gateError.textContent = "Incorrect passcode.";
    }
  });

  gateResetLink.addEventListener("click", () => {
    if (!window.confirm("Reset local passcode AND wipe all on-device telemetry sessions?")) return;
    T.clearAll();
    try { window.localStorage.removeItem(T.CFG_KEY); } catch (_e) {}
    showGate();
  });

  lockBtn.addEventListener("click", showGate);
  profileSelect.addEventListener("change", () => {
    T.setConfig({ activeProfile: profileSelect.value });
    renderAll();
  });
  addProfileBtn.addEventListener("click", () => {
    const cfg = T.getConfig();
    const nextName = `Player ${String.fromCharCode(65 + (cfg.profiles.length % 26))}`;
    if (!cfg.profiles.includes(nextName)) cfg.profiles.push(nextName);
    cfg.activeProfile = nextName;
    T.setConfig(cfg);
    populateControls();
    renderAll();
  });
  logFilter.addEventListener("change", renderAll);
  sampleBtn.addEventListener("click", () => { T.loadSamplePreview(); renderAll(); });
  clearSampleTop.addEventListener("click", () => { T.clearSamplePreview(); renderAll(); });
  exportCsvBtn.addEventListener("click", () => downloadFile("gamepad-telemetry.csv", T.exportCSV({ includeSample: true }), "text/csv"));
  exportJsonBtn.addEventListener("click", () => downloadFile("gamepad-telemetry.json", T.exportJSON({ includeSample: true }), "application/json"));
  saveCfgBtn.addEventListener("click", () => {
    T.setConfig({
      continuousLimitMins: Math.max(5, Math.min(90, Number(contLimitInput.value) || 20)),
      dailyLimitMins: Math.max(10, Math.min(180, Number(dailyLimitInput.value) || 30))
    });
    renderAll();
  });
  wipeBtn.addEventListener("click", () => {
    if (!window.confirm("Delete all on-device telemetry sessions (real + sample)?")) return;
    T.clearAll();
    renderAll();
  });

  showGate();
})();
