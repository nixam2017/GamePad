/* GamePad Silent Local Telemetry Engine (Shute Stealth Assessment / ECD)
 * Zero external requests · Zero PII · Zero in-game UI shown to kids.
 * All records stay strictly on-device in localStorage (gamepad_telemetry_v1).
 * Adult Administrator / Educator view lives separately in admin.html.
 */
(function () {
  "use strict";

  const STORE_KEY = "gamepad_telemetry_v1";
  const CFG_KEY = "gamepad_admin_cfg_v1";
  const MAX_SESSIONS = 250;
  const MAX_RT_SAMPLES = 120;
  const GAP_CHAIN_MS = 3 * 60 * 1000;

  const TARGETS = {
    "critter-clues": {
      title: "Critter Clues!",
      domain: "Deductive Logic & Working Memory",
      brainProfiles: "All · High-Calibre (zero-guess proofs) · Dyslexia-friendly (zero-text)",
      aim: "Reduce Proof-Guard wobbles and hint reliance while maintaining brisk, accurate chain deductions.",
      primaryLabel: "Self-Reliance Score",
      primaryUnit: "%",
      higherIsBetter: true,
      secondaryLabel: "Avg Solve Time",
      secondaryUnit: "s",
      compute(s) {
        const m = s.metrics || {};
        const wob = Number(m.wobbles || 0);
        const hints = Number(m.hints || 0);
        const solved = Number(m.solved || 0);
        const steps = Math.max(1, Number(m.flips || 1));
        const penalty = Math.min(80, wob * 12 + hints * 18);
        const primary = solved > 0 ? Math.max(10, Math.round(100 - penalty)) : Math.max(0, Math.round(100 - Math.min(100, (wob * 16 + hints * 22) * (6 / steps))));
        const sec = m.lastSolveMs ? Math.round((m.lastSolveMs / 1000) * 10) / 10 : null;
        return { primaryScore: primary, secondaryMetric: sec, errRate: (wob + hints) / steps };
      },
      extraFlags(s) {
        const f = [];
        const m = s.metrics || {};
        if ((m.solved || 0) >= 1 && (m.wobbles || 0) === 0 && (m.hints || 0) === 0 && (m.maxSize || 3) >= 4) f.push("ceiling_mastery");
        if ((m.wobbles || 0) >= 5) f.push("retry_burst");
        return f;
      }
    },
    "bento-belt": {
      title: "Bento Belt!",
      domain: "Selective Attention & Task Switching",
      brainProfiles: "All · ADHD (crisp Go/Bell timing) · Social 2P co-regulation",
      aim: "Increase Golden Bell timing precision and packing accuracy while recovering cleanly from mistakes.",
      primaryLabel: "Packing Accuracy",
      primaryUnit: "%",
      higherIsBetter: true,
      secondaryLabel: "Bell Hit Rate",
      secondaryUnit: "%",
      compute(s) {
        const m = s.metrics || {};
        const ok = Number(m.packsOk || 0);
        const err = Number(m.packsErr || 0);
        const total = ok + err;
        const primary = total > 0 ? Math.round((ok / total) * 100) : null;
        const boxes = Number(m.boxes || 0);
        const bells = Number(m.bells || 0);
        const sec = boxes > 0 ? Math.round((bells / boxes) * 100) : null;
        return { primaryScore: primary, secondaryMetric: sec, errRate: total > 0 ? err / total : 0 };
      },
      extraFlags(s) {
        const f = [];
        const m = s.metrics || {};
        if ((m.boxes || 0) >= 8 && (m.packsErr || 0) <= 1 && (m.bells || 0) >= 4) f.push("ceiling_mastery");
        if ((m.packsErr || 0) >= 6) f.push("retry_burst");
        return f;
      }
    },
    "boing-putt": {
      title: "Boing Putt!",
      domain: "Spatial Projection & Precision Inhibition",
      brainProfiles: "All · STEM Spatial (Uttal g=0.47) · High-Calibre bank chains",
      aim: "Lower strokes relative to par while using deliberate mid-air re-slings and bank angles accurately.",
      primaryLabel: "Course Efficiency",
      primaryUnit: "%",
      higherIsBetter: true,
      secondaryLabel: "Avg Par Delta",
      secondaryUnit: "",
      compute(s) {
        const m = s.metrics || {};
        const holes = Number(m.holesCleared || 0);
        const shots = Number(m.shots || 0);
        const parSum = Number(m.parSum || holes * 3);
        const water = Number(m.waterResets || 0);
        if (holes === 0 && shots === 0) return { primaryScore: null, secondaryMetric: null, errRate: 0 };
        const delta = holes > 0 ? (shots - parSum) / holes : shots;
        const eff = Math.max(0, Math.min(100, Math.round(80 - delta * 15 - water * 4 + Number(m.bankHits || 0) * 3)));
        return { primaryScore: eff, secondaryMetric: Math.round(delta * 10) / 10, errRate: shots > 0 ? water / shots : 0 };
      },
      extraFlags(s) {
        const f = [];
        const m = s.metrics || {};
        if ((m.threeStars || 0) >= 2 && (m.waterResets || 0) === 0) f.push("ceiling_mastery");
        if ((m.waterResets || 0) >= 5) f.push("retry_burst");
        return f;
      }
    },
    "pebble-isle": {
      title: "Pebble Isle",
      domain: "Mental Rotation & Calm Self-Regulation",
      brainProfiles: "All · Autism/Sensory-Friendly (calm pacing) · Spatial Planning",
      aim: "Boost hex edge-match efficiency (/6) with purposeful rotations and low-stress Undo planning.",
      primaryLabel: "Match Quality",
      primaryUnit: "%",
      higherIsBetter: true,
      secondaryLabel: "Perfect Rate",
      secondaryUnit: "%",
      compute(s) {
        const m = s.metrics || {};
        const tiles = Number(m.tilesPlaced || 0);
        const touched = Number(m.touchedSum || 0);
        const matched = Number(m.matchedSum || 0);
        const perfect = Number(m.perfectTiles || 0);
        const primary = touched > 0 ? Math.round((matched / touched) * 100) : null;
        const sec = tiles > 0 ? Math.round((perfect / tiles) * 100) : null;
        return { primaryScore: primary, secondaryMetric: sec, errRate: touched > 0 ? Math.max(0, (touched - matched) / touched) : 0 };
      },
      extraFlags(s) {
        const f = [];
        const m = s.metrics || {};
        if ((m.tilesPlaced || 0) >= 10 && (m.perfectTiles || 0) >= 4) f.push("ceiling_mastery");
        return f;
      }
    },
    "sprout-lab": {
      title: "SproutLab",
      domain: "Divergent Creativity & Hypothesis Testing",
      brainProfiles: "High-Calibre / 2e · Curiosity-Driven · Autism Systems Thinking",
      aim: "Expand unique brush combinations, emergent reaction discoveries, and intentional Undo experiments.",
      primaryLabel: "Exploration Breadth",
      primaryUnit: "%",
      higherIsBetter: true,
      secondaryLabel: "Discoveries",
      secondaryUnit: "",
      compute(s) {
        const m = s.metrics || {};
        const uniq = Number(m.uniqueBrushCount || 0);
        const disc = Number(m.newSecrets || 0) + Number(m.newPhenom || 0);
        const vis = Number(m.visitorsDone || 0);
        const strokes = Number(m.strokes || 0);
        if (strokes === 0 && uniq === 0 && disc === 0) return { primaryScore: null, secondaryMetric: null, errRate: 0 };
        const primary = Math.min(100, Math.round(uniq * 8 + disc * 18 + vis * 20));
        return { primaryScore: primary, secondaryMetric: disc + vis, errRate: 0 };
      },
      extraFlags(s) {
        const f = [];
        const m = s.metrics || {};
        if ((m.newSecrets || 0) + (m.newPhenom || 0) >= 3 || (m.uniqueBrushCount || 0) >= 10) f.push("ceiling_mastery");
        return f;
      }
    },
    "owlbeam": {
      title: "Owlbeam!",
      domain: "Dual-Task Inhibition, Switching & Attention",
      brainProfiles: "Future-View Flagship · ADHD (Go/No-Go) · Dyslexia (zero-text L→R) · Autism (Calm Mode) · Gifted/2e (Rule Depth)",
      aim: "Hold steady Go/No-Go inhibition and low switch latency while climbing structural rule depth—even with Calm Mode on.",
      primaryLabel: "Inhibition Control",
      primaryUnit: "%",
      higherIsBetter: true,
      secondaryLabel: "Switch Latency",
      secondaryUnit: "ms",
      compute(s) {
        const m = s.metrics || {};
        const gh = Number(m.goHits || 0);
        const gt = Number(m.goTotal || 0);
        const fa = Number(m.noGoFalseAlarms || 0);
        const nt = Number(m.noGoTotal || 0);
        if (gt === 0 && nt === 0) return { primaryScore: null, secondaryMetric: null, errRate: 0 };
        const goAcc = gt > 0 ? gh / gt : 1;
        const faRate = nt > 0 ? fa / nt : 0;
        const primary = Math.round(100 * (0.6 * goAcc + 0.4 * (1 - faRate)));
        const sec = m.switchLatencyMs ? Math.round(Number(m.switchLatencyMs)) : null;
        return { primaryScore: Math.max(0, Math.min(100, primary)), secondaryMetric: sec, errRate: faRate };
      },
      extraFlags(s) {
        const f = [];
        const m = s.metrics || {};
        const gt = Number(m.goTotal || 0);
        const nt = Number(m.noGoTotal || 0);
        const goAcc = gt > 0 ? Number(m.goHits || 0) / gt : 0;
        const faRate = nt > 0 ? Number(m.noGoFalseAlarms || 0) / nt : 1;
        if (Number(m.maxTier || 1) >= 3 && goAcc >= 0.85 && faRate <= 0.12) f.push("ceiling_mastery");
        if (Number(m.blankTaps || 0) >= 12) f.push("retry_burst");
        return f;
      }
    }
  };

  let memorySessions = [];
  let memoryCfg = null;
  let active = null;
  let listenersBound = false;

  function hashPin(pin) {
    const str = "gp_salt_v1::" + String(pin || "");
    let h1 = 0x811c9dc5;
    let h2 = 5381;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = (Math.imul(h2, 33) ^ c) >>> 0;
    }
    return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
  }

  function defaultCfg() {
    return {
      passHash: null,
      activeProfile: "Player A",
      profiles: ["Player A"],
      dailyLimitMins: 30,
      continuousLimitMins: 20,
      retentionDays: 90
    };
  }

  function loadCfg() {
    try {
      const raw = window.localStorage.getItem(CFG_KEY);
      if (raw) return Object.assign(defaultCfg(), JSON.parse(raw));
    } catch (_) {}
    return memoryCfg ? Object.assign(defaultCfg(), memoryCfg) : defaultCfg();
  }

  function saveCfg(cfg) {
    memoryCfg = Object.assign(defaultCfg(), cfg);
    try { window.localStorage.setItem(CFG_KEY, JSON.stringify(memoryCfg)); } catch (_) {}
    return memoryCfg;
  }

  function loadSessions() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          memorySessions = parsed;
          return parsed;
        }
      }
    } catch (_) {}
    return memorySessions.slice();
  }

  function saveSessions(list) {
    const cfg = loadCfg();
    const cutoff = Date.now() - Math.max(7, cfg.retentionDays || 90) * 86400000;
    const pruned = list
      .filter((s) => s && (s.sample || (s.startedAt || 0) >= cutoff))
      .slice(-MAX_SESSIONS);
    memorySessions = pruned;
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(pruned)); } catch (_) {}
    return pruned;
  }

  function median(arr) {
    if (!arr || !arr.length) return null;
    const sorted = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }

  function iqr(arr) {
    if (!arr || arr.length < 4) return null;
    const sorted = arr.slice().sort((a, b) => a - b);
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    return Math.round(q3 - q1);
  }

  function computeDerived(s, allPrev) {
    const rt = Array.isArray(s.rtSamples) ? s.rtSamples.filter((v) => v >= 80 && v <= 20000) : [];
    const rtMed = median(rt);
    const rtSpread = iqr(rt);
    let fatigueDriftPct = null;
    if (rt.length >= 6) {
      const half = Math.floor(rt.length / 2);
      const early = median(rt.slice(0, half));
      const late = median(rt.slice(half));
      if (early && early > 0) fatigueDriftPct = Math.round(((late - early) / early) * 100);
    }

    const spec = TARGETS[s.gameId];
    const calc = spec && typeof spec.compute === "function" ? spec.compute(s) : { primaryScore: null, secondaryMetric: null, errRate: 0 };
    const flags = [];
    const cfg = loadCfg();
    const contLimitMs = Math.max(5, cfg.continuousLimitMins || 20) * 60000;

    // Continuous play chain across recent non-sample sessions
    let chainMs = Math.max(0, s.durationMs || 0);
    let prevStart = s.startedAt || 0;
    const prevSorted = (allPrev || [])
      .filter((x) => !x.sample && x.profile === s.profile && x.endedAt <= prevStart)
      .sort((a, b) => b.endedAt - a.endedAt);
    for (let i = 0; i < prevSorted.length; i++) {
      if (prevStart - prevSorted[i].endedAt <= GAP_CHAIN_MS) {
        chainMs += Math.max(0, prevSorted[i].durationMs || 0);
        prevStart = prevSorted[i].startedAt || prevStart;
      } else break;
    }
    if (chainMs >= contLimitMs) flags.push("prolonged_block");
    if (fatigueDriftPct !== null && fatigueDriftPct >= 22) flags.push("fatigue_drift");
    if (spec && typeof spec.extraFlags === "function") {
      spec.extraFlags(s).forEach((fl) => { if (!flags.includes(fl)) flags.push(fl); });
    }

    return {
      rtMedianMs: rtMed,
      rtIqrMs: rtSpread,
      fatigueDriftPct,
      primaryScore: calc.primaryScore,
      secondaryMetric: calc.secondaryMetric,
      continuousMs: chainMs,
      flags
    };
  }

  function flushActive(isFinal) {
    if (!active) return null;
    const now = Date.now();
    const durationMs = Math.max(0, now - active.startedAt);
    // Skip accidental <2s bounces with zero events
    if (durationMs < 2000 && !active._hasEvent) {
      if (isFinal) active = null;
      return null;
    }
    const list = loadSessions().filter((x) => x.id !== active.id);
    const snapshot = {
      id: active.id,
      gameId: active.gameId,
      profile: active.profile,
      mode: active.mode || "default",
      startedAt: active.startedAt,
      endedAt: now,
      durationMs,
      sample: false,
      calmMode: !!active.calmMode,
      metrics: Object.assign({}, active.metrics),
      rtSamples: active.rtSamples.slice(0, MAX_RT_SAMPLES)
    };
    snapshot.derived = computeDerived(snapshot, list);
    list.push(snapshot);
    saveSessions(list);
    if (isFinal) active = null;
    return snapshot;
  }

  function bindLifecycle() {
    if (listenersBound || typeof window === "undefined") return;
    listenersBound = true;
    const onHide = () => { if (active) flushActive(false); };
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") onHide();
      });
    }
    if (window.addEventListener) {
      window.addEventListener("pagehide", () => flushActive(true));
      window.addEventListener("beforeunload", () => flushActive(true));
    }
  }

  function registerTarget(gameId, spec) {
    if (gameId && spec) TARGETS[gameId] = spec;
  }

  function startSession(gameId, mode, meta) {
    if (!gameId) return null;
    bindLifecycle();
    if (active) flushActive(true);
    const cfg = loadCfg();
    const now = Date.now();
    active = {
      id: "ses_" + now.toString(36) + "_" + Math.floor(Math.random() * 1e6).toString(36),
      gameId: String(gameId),
      profile: (meta && meta.profile) || cfg.activeProfile || "Player A",
      mode: String(mode || "default"),
      startedAt: now,
      calmMode: !!(meta && meta.calmMode),
      metrics: {},
      rtSamples: [],
      _hasEvent: false,
      _sets: {}
    };
    return active.id;
  }

  function setMode(mode) {
    if (active && mode) active.mode = String(mode);
  }

  function setCalmMode(flag) {
    if (active) active.calmMode = !!flag;
  }

  function inc(key, amount) {
    if (!active || !key) return;
    active._hasEvent = true;
    active.metrics[key] = (Number(active.metrics[key]) || 0) + (amount === undefined ? 1 : Number(amount));
  }

  function setMetric(key, val) {
    if (!active || !key) return;
    active._hasEvent = true;
    active.metrics[key] = val;
  }

  function maxMetric(key, val) {
    if (!active || !key) return;
    active._hasEvent = true;
    const prev = Number(active.metrics[key]);
    active.metrics[key] = isNaN(prev) ? Number(val) : Math.max(prev, Number(val));
  }

  function addUnique(setKey, value, countKey) {
    if (!active || !setKey || value === undefined || value === null) return;
    active._hasEvent = true;
    if (!active._sets[setKey]) active._sets[setKey] = new Set();
    active._sets[setKey].add(String(value));
    active.metrics[countKey || (setKey + "Count")] = active._sets[setKey].size;
  }

  function recordRt(ms) {
    if (!active) return;
    const val = Math.round(Number(ms));
    if (!isFinite(val) || val < 60 || val > 25000) return;
    active._hasEvent = true;
    if (active.rtSamples.length < MAX_RT_SAMPLES) {
      active.rtSamples.push(val);
    } else {
      // Strided replacement keeps early & late coverage bounded
      active.rtSamples[active.rtSamples.length - 1] = val;
    }
  }

  function record(eventName, payload) {
    if (!active) return;
    active._hasEvent = true;
    const p = payload || {};
    if (eventName === "rt" && p.ms !== undefined) recordRt(p.ms);
    else if (eventName === "inc" && p.key) inc(p.key, p.by);
    else if (eventName === "set" && p.key) setMetric(p.key, p.value);
    else if (eventName === "max" && p.key) maxMetric(p.key, p.value);
    else if (eventName === "unique" && p.key) addUnique(p.key, p.value, p.countKey);
    else if (eventName === "calm") setCalmMode(p.enabled);
    else if (p && typeof p === "object") {
      Object.keys(p).forEach((k) => {
        if (k === "rtMs") recordRt(p[k]);
        else if (typeof p[k] === "number") inc(k, p[k]);
      });
    }
  }

  function endSession(reason) {
    if (!active) return null;
    if (reason) active.metrics.endReason = String(reason);
    return flushActive(true);
  }

  function getSessions(opts) {
    const o = opts || {};
    const list = loadSessions();
    return list.filter((s) => {
      if (!o.includeSample && s.sample) return false;
      if (o.onlySample && !s.sample) return false;
      if (o.gameId && o.gameId !== "all" && s.gameId !== o.gameId) return false;
      if (o.profile && o.profile !== "all" && s.profile !== o.profile) return false;
      if (o.sinceMs && (s.startedAt || 0) < o.sinceMs) return false;
      return true;
    }).sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0));
  }

  function computeTrend(sessions, spec) {
    const scored = sessions.filter((s) => s.derived && s.derived.primaryScore !== null && s.derived.primaryScore !== undefined);
    const n = scored.length;
    if (n === 0) return { status: "empty", baseline: null, recent: null, delta: null, series: [] };
    const series = scored.map((s) => ({ t: s.startedAt, v: s.derived.primaryScore, id: s.id, sample: !!s.sample, drift: s.derived.fatigueDriftPct }));
    if (n === 1) return { status: "baseline_only", baseline: series[0].v, recent: series[0].v, delta: 0, series };
    const k = Math.min(3, Math.floor(n / 2));
    const baseSlice = scored.slice(0, k).map((s) => s.derived.primaryScore);
    const recSlice = scored.slice(-k).map((s) => s.derived.primaryScore);
    const baseline = Math.round((baseSlice.reduce((a, b) => a + b, 0) / baseSlice.length) * 10) / 10;
    const recent = Math.round((recSlice.reduce((a, b) => a + b, 0) / recSlice.length) * 10) / 10;
    const delta = Math.round((recent - baseline) * 10) / 10;
    const dir = spec && spec.higherIsBetter === false ? -delta : delta;
    const status = dir >= 4 ? "improving" : (dir <= -6 ? "watch" : "steady");
    return { status, baseline, recent, delta, series };
  }

  function getSummary(opts) {
    const o = opts || {};
    const sessions = getSessions(o);
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const todayMs = sessions.filter((s) => (s.startedAt || 0) >= todayStart.getTime()).reduce((a, s) => a + (s.durationMs || 0), 0);
    const totalMs = sessions.reduce((a, s) => a + (s.durationMs || 0), 0);
    const durList = sessions.map((s) => s.durationMs || 0);
    const prolongedCount = sessions.filter((s) => s.derived && s.derived.flags && s.derived.flags.includes("prolonged_block")).length;
    const driftCount = sessions.filter((s) => s.derived && s.derived.flags && s.derived.flags.includes("fatigue_drift")).length;
    const ceilingCount = sessions.filter((s) => s.derived && s.derived.flags && s.derived.flags.includes("ceiling_mastery")).length;
    const retryBurstCount = sessions.filter((s) => s.derived && s.derived.flags && s.derived.flags.includes("retry_burst")).length;
    const calmPct = sessions.length ? Math.round((sessions.filter((s) => s.calmMode).length / sessions.length) * 100) : 0;

    const byGame = {};
    Object.keys(TARGETS).forEach((gid) => {
      const gSessions = sessions.filter((s) => s.gameId === gid);
      const spec = TARGETS[gid];
      const trend = computeTrend(gSessions, spec);
      const secVals = gSessions.map((s) => s.derived && s.derived.secondaryMetric).filter((v) => v !== null && v !== undefined);
      const rtVals = gSessions.map((s) => s.derived && s.derived.rtMedianMs).filter((v) => v !== null && v !== undefined);
      const iqrVals = gSessions.map((s) => s.derived && s.derived.rtIqrMs).filter((v) => v !== null && v !== undefined);
      byGame[gid] = {
        gameId: gid,
        spec,
        sessions: gSessions.length,
        totalMins: Math.round((gSessions.reduce((a, s) => a + (s.durationMs || 0), 0) / 60000) * 10) / 10,
        avgRtMs: rtVals.length ? median(rtVals) : null,
        avgRtIqrMs: iqrVals.length ? median(iqrVals) : null,
        recentSecondary: secVals.length ? secVals[secVals.length - 1] : null,
        flags: {
          prolonged: gSessions.filter((s) => (s.derived.flags || []).includes("prolonged_block")).length,
          drift: gSessions.filter((s) => (s.derived.flags || []).includes("fatigue_drift")).length,
          ceiling: gSessions.filter((s) => (s.derived.flags || []).includes("ceiling_mastery")).length,
          retryBurst: gSessions.filter((s) => (s.derived.flags || []).includes("retry_burst")).length
        },
        trend
      };
    });

    const cfg = loadCfg();
    return {
      totalSessions: sessions.length,
      totalMins: Math.round((totalMs / 60000) * 10) / 10,
      medianSessionMins: durList.length ? Math.round((median(durList) / 60000) * 10) / 10 : 0,
      todayMins: Math.round((todayMs / 60000) * 10) / 10,
      dailyLimitAlert: todayMs >= (cfg.dailyLimitMins || 30) * 60000,
      prolongedCount,
      driftCount,
      ceilingCount,
      retryBurstCount,
      calmPct,
      hasSample: loadSessions().some((s) => s.sample),
      byGame,
      sessions
    };
  }

  function exportJSON(opts) {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      schema: "gamepad_telemetry_v1",
      note: "Local in-game behavioral proxies only. Not clinical/medical assessments.",
      config: { activeProfile: loadCfg().activeProfile, profiles: loadCfg().profiles },
      sessions: getSessions(opts || { includeSample: true })
    }, null, 2);
  }

  function csvCell(v) {
    const str = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  }

  function exportCSV(opts) {
    const rows = getSessions(opts || { includeSample: true });
    const head = ["session_id", "game_id", "profile", "mode", "started_iso", "duration_sec", "calm_mode", "sample", "primary_score", "secondary_metric", "rt_median_ms", "rt_iqr_ms", "fatigue_drift_pct", "flags"];
    const lines = [head.join(",")];
    rows.forEach((s) => {
      const d = s.derived || {};
      lines.push([
        s.id, s.gameId, s.profile, s.mode,
        new Date(s.startedAt).toISOString(),
        Math.round((s.durationMs || 0) / 1000),
        s.calmMode ? "1" : "0",
        s.sample ? "1" : "0",
        d.primaryScore, d.secondaryMetric, d.rtMedianMs, d.rtIqrMs, d.fatigueDriftPct,
        (d.flags || []).join("|")
      ].map(csvCell).join(","));
    });
    return lines.join("\n");
  }

  function clearAll() {
    active = null;
    memorySessions = [];
    try { window.localStorage.removeItem(STORE_KEY); } catch (_) {}
  }

  function clearSamplePreview() {
    const kept = loadSessions().filter((s) => !s.sample);
    saveSessions(kept);
    return kept.length;
  }

  function loadSamplePreview() {
    const base = loadSessions().filter((s) => !s.sample);
    const now = Date.now();
    const day = 86400000;
    const prof = loadCfg().activeProfile || "Player A";
    const specs = [
      { gid: "critter-clues", mode: "daily", pts: [58, 66, 74, 82, 88, 94], secs: [92, 84, 73, 66, 59, 51], rts: [[1480, 1520, 1590, 1660, 1780, 1900], [1180, 1210, 1220, 1260, 1240, 1290]] },
      { gid: "bento-belt", mode: "1p", pts: [64, 71, 76, 83, 86, 91], secs: [30, 42, 50, 58, 67, 75], rts: [[980, 1020, 1100, 1250, 1340, 1490], [790, 810, 800, 830, 820, 860]] },
      { gid: "boing-putt", mode: "daily", pts: [52, 60, 68, 72, 80, 86], secs: [2.1, 1.5, 1.0, 0.5, 0.0, -0.3], rts: [[1750, 1800, 1900, 2000, 2050, 2100], [1390, 1420, 1440, 1410, 1480, 1460]] },
      { gid: "pebble-isle", mode: "daily", pts: [61, 68, 72, 79, 83, 89], secs: [12, 20, 26, 33, 41, 50], rts: [[2400, 2300, 2500, 2600, 2450, 2550], [2100, 2050, 2080, 2120, 2090, 2150]] },
      { gid: "sprout-lab", mode: "meadow", pts: [38, 48, 56, 68, 76, 88], secs: [1, 2, 2, 3, 4, 5], rts: [[1800, 1900, 2000, 1950, 2100, 2050], [1600, 1650, 1620, 1700, 1680, 1660]] },
      { gid: "owlbeam", mode: "daily", pts: [62, 69, 75, 81, 87, 93], secs: [1180, 1090, 1010, 920, 840, 770], rts: [[940, 980, 1050, 1210, 1300, 1410], [720, 740, 735, 765, 755, 780]] }
    ];
    const samples = [];
    for (let i = 0; i < 6; i++) {
      specs.forEach((sp, j) => {
        const start = now - (6 - i) * day + j * 14 * 60000;
        const dur = (5 + (i % 3) * 2) * 60000;
        const rtSamples = i < 2 ? sp.rts[0].slice() : sp.rts[1].slice();
        const flags = [];
        if (i === 5 && sp.gid === "critter-clues") flags.push("ceiling_mastery");
        if (i === 1 && sp.gid === "bento-belt") flags.push("fatigue_drift");
        if (i === 4 && j === 0) flags.push("prolonged_block");
        const s = {
          id: `sample_${sp.gid}_${i}`,
          gameId: sp.gid,
          profile: prof,
          mode: sp.mode,
          startedAt: start,
          endedAt: start + dur,
          durationMs: dur,
          sample: true,
          calmMode: sp.gid === "pebble-isle" || (i === 4 && j === 5),
          metrics: { sampleIndex: i + 1 },
          rtSamples,
          derived: {
            rtMedianMs: median(rtSamples),
            rtIqrMs: iqr(rtSamples),
            fatigueDriftPct: i === 1 && sp.gid === "bento-belt" ? 28 : (i < 2 ? 12 : 4),
            primaryScore: sp.pts[i],
            secondaryMetric: sp.secs[i],
            continuousMs: i === 4 && j === 0 ? 24 * 60000 : dur,
            flags
          }
        };
        samples.push(s);
      });
    }
    saveSessions(base.concat(samples));
    return samples.length;
  }

  window.GamePadTelemetry = {
    STORE_KEY,
    CFG_KEY,
    TARGETS,
    registerTarget,
    startSession,
    setMode,
    setCalmMode,
    inc,
    setMetric,
    maxMetric,
    addUnique,
    recordRt,
    record,
    endSession,
    getSessions,
    getSummary,
    exportJSON,
    exportCSV,
    clearAll,
    loadSamplePreview,
    clearSamplePreview,
    getConfig: loadCfg,
    setConfig: (patch) => saveCfg(Object.assign(loadCfg(), patch || {})),
    hasPasscode: () => !!loadCfg().passHash,
    setPasscode: (pin) => {
      const clean = String(pin || "").trim();
      if (clean.length < 4) return false;
      saveCfg(Object.assign(loadCfg(), { passHash: hashPin(clean) }));
      return true;
    },
    verifyPasscode: (pin) => {
      const cfg = loadCfg();
      if (!cfg.passHash) return false;
      return hashPin(String(pin || "").trim()) === cfg.passHash;
    }
  };
})();
