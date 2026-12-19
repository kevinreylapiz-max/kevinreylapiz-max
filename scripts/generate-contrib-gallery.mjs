import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OWNER = process.env.GH_OWNER || "kevinreylapiz-max";
const DATA_PATH = path.join(ROOT, "data", "contributions.json");
const OUT_DIR = path.join(ROOT, "assets", "gallery");
const GALLERY_MD = path.join(ROOT, "docs", "CONTRIBUTION_GALLERY.md");
const INDEX_MD = path.join(ROOT, "docs", "INDEX.md");
const args = new Set(process.argv.slice(2));

const PAL = {
  dark: {
    bg: "#080B12", panel: "#0E1420", card: "#141C2B", grid: "#1B2436",
    border: "#222E44", borderHi: "#334566", ink: "#F0F6FC", ink2: "#C6D3E3",
    mute: "#8A9BB5", cyan: "#38BDF8", cyanBg: "#0C2438", indigo: "#818CF8", green: "#34D399"
  },
  light: {
    bg: "#F7F9FC", panel: "#FFFFFF", card: "#EEF2F8", grid: "#E2E8F0",
    border: "#CBD5E1", borderHi: "#94A3B8", ink: "#0F172A", ink2: "#334155",
    mute: "#475569", cyan: "#0284C7", cyanBg: "#E0F2FE", indigo: "#4F46E5", green: "#059669"
  }
};

const GRAPHQL_QUERY = "query($login:String!) { user(login:$login) { login repositories(ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC, first:100) { totalCount nodes { name stargazerCount primaryLanguage { name } } } contributionsCollection { totalCommitContributions totalPullRequestContributions totalIssueContributions totalRepositoryContributions restrictedContributionsCount contributionCalendar { totalContributions weeks { contributionDays { date contributionCount weekday } } } } } }";

async function fetchLiveData() {
  const payload = JSON.stringify({ query: GRAPHQL_QUERY, variables: { login: OWNER } });
  if (args.has("--fetch-env")) {
    const tok = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN || "";
    if (!tok) throw new Error("Missing GH_STATS_TOKEN / GITHUB_TOKEN for --fetch-env.");
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: "bearer " + tok, "Content-Type": "application/json", "User-Agent": "kevinreylapiz-gallery-bot" },
      body: payload
    });
    if (!res.ok) throw new Error("GraphQL HTTP " + res.status);
    const j = await res.json();
    if (j.errors && j.errors.length) throw new Error("GraphQL errors: " + JSON.stringify(j.errors));
    return normalizePayload(j.data.user);
  }
  if (args.has("--fetch-gh")) {
    const tmp = path.join(os.tmpdir(), "gh-gallery-" + Date.now() + ".json");
    fs.writeFileSync(tmp, payload, "utf8");
    try {
      const raw = execFileSync("gh", ["api", "graphql", "--input", tmp], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
      const idx = raw.indexOf("{");
      const j = JSON.parse(raw.slice(idx));
      if (j.errors && j.errors.length) throw new Error("GraphQL errors: " + JSON.stringify(j.errors));
      return normalizePayload(j.data.user);
    } finally {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    }
  }
  if (!fs.existsSync(DATA_PATH)) throw new Error("Missing " + DATA_PATH + "; run with --fetch-gh or --fetch-env.");
  return JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
}

function normalizePayload(usr) {
  const cc = usr.contributionsCollection;
  const cal = cc.contributionCalendar;
  const langCounts = {};
  let stars = 0;
  for (const nd of usr.repositories.nodes || []) {
    stars += Number(nd.stargazerCount || 0);
    const ln = nd.primaryLanguage && nd.primaryLanguage.name;
    if (ln) langCounts[ln] = (langCounts[ln] || 0) + 1;
  }
  const topLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, repos]) => ({ name, repos }));
  return {
    login: usr.login,
    fetchedAt: new Date().toISOString(),
    totals: {
      total: Number(cal.totalContributions || 0),
      commits: Number(cc.totalCommitContributions || 0),
      prs: Number(cc.totalPullRequestContributions || 0),
      issues: Number(cc.totalIssueContributions || 0),
      reposCreated: Number(cc.totalRepositoryContributions || 0),
      restricted: Number(cc.restrictedContributionsCount || 0),
      publicRepos: Number(usr.repositories.totalCount || 0),
      stars
    },
    topLangs,
    weeks: cal.weeks.map((w) => ({ days: w.contributionDays.map((d) => ({ date: d.date, count: Number(d.contributionCount || 0), weekday: Number(d.weekday) })) }))
  };
}

function derive(data) {
  const weeks = data.weeks || [];
  const days = [];
  weeks.forEach((w, wi) => w.days.forEach((d) => days.push({ ...d, wi })));
  const nonZero = days.filter((d) => d.count > 0).map((d) => d.count).sort((a, b) => a - b);
  const pct = (arr, q) => arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * q))] : 1;
  const q1 = Math.max(1, pct(nonZero, 0.25));
  const q2 = Math.max(q1 + 1, pct(nonZero, 0.55));
  const q3 = Math.max(q2 + 1, pct(nonZero, 0.85));
  const level = (c) => (c <= 0 ? 0 : c <= q1 ? 1 : c <= q2 ? 2 : c <= q3 ? 3 : 4);

  let activeDays = 0, run = 0, longestStreak = 0, runStart = 0;
  let peak = { date: "", count: 0, wi: 0, weekday: 0, idx: 0 };
  const streakRuns = [];
  days.forEach((d, idx) => {
    if (d.count > 0) {
      activeDays++;
      if (run === 0) runStart = idx;
      run++;
      if (run > longestStreak) longestStreak = run;
      if (d.count >= peak.count) peak = { date: d.date, count: d.count, wi: d.wi, weekday: d.weekday, idx };
    } else if (run > 0) {
      streakRuns.push({ start: days[runStart].date, end: days[idx - 1].date, len: run, sIdx: runStart, eIdx: idx - 1 });
      run = 0;
    }
  });
  if (run > 0) streakRuns.push({ start: days[runStart].date, end: days[days.length - 1].date, len: run, sIdx: runStart, eIdx: days.length - 1 });

  let curStreak = 0;
  let endIdx = days.length - 1;
  if (endIdx >= 0 && days[endIdx].count === 0) endIdx--;
  for (let i = endIdx; i >= 0; i--) { if (days[i].count > 0) curStreak++; else break; }

  const weeklyTotals = weeks.map((w) => w.days.reduce((s, d) => s + d.count, 0));
  const weeklyMax = Math.max(1, ...weeklyTotals);
  const rolling4 = weeklyTotals.map((_, i) => {
    const lo = Math.max(0, i - 3);
    let sum = 0; for (let j = lo; j <= i; j++) sum += weeklyTotals[j];
    return sum / (i - lo + 1);
  });
  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  const weekdayActive = [0, 0, 0, 0, 0, 0, 0];
  days.forEach((d) => { weekdayTotals[d.weekday] += d.count; if (d.count > 0) weekdayActive[d.weekday]++; });

  const mNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const mMap = new Map();
  days.forEach((d) => {
    const key = d.date.slice(0, 7);
    const cur = mMap.get(key) || { key, label: mNames[Number(key.slice(5, 7)) - 1] + " " + key.slice(2, 4), count: 0, days: 0, active: 0 };
    cur.count += d.count; cur.days++; if (d.count > 0) cur.active++;
    mMap.set(key, cur);
  });
  const monthlyTotals = Array.from(mMap.values());
  const cumWeekly = []; let acc = 0;
  weeklyTotals.forEach((v) => { acc += v; cumWeekly.push(acc); });

  return {
    login: data.login,
    fetchedAt: data.fetchedAt,
    span: (days[0] ? days[0].date : "") + " to " + (days[days.length - 1] ? days[days.length - 1].date : ""),
    totals: data.totals,
    topLangs: data.topLangs || [],
    weeks, days, level, q1, q2, q3,
    activeDays, curStreak, longestStreak, peak, streakRuns,
    weeklyTotals, weeklyMax, rolling4, cumWeekly,
    weekdayTotals, weekdayActive, monthlyTotals
  };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = (n) => Number(n).toLocaleString("en-US");
const f1 = (n) => Number(n).toFixed(1);
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
const SANS = "Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif";

function tx(x, y, txt, fill, size = 12, weight = 600, anchor = "start", font = MONO, extra = "") {
  const sz = Math.max(11.5, size);
  return "<text x=\"" + f1(x) + "\" y=\"" + f1(y) + "\" fill=\"" + fill + "\" font-family=\"" + font + "\" font-size=\"" + sz + "\" font-weight=\"" + weight + "\" text-anchor=\"" + anchor + "\"" + (extra ? " " + extra : "") + ">" + esc(txt) + "</text>";
}

function cellColor(p, lv) {
  if (lv === 0) return { f: p.grid, o: "1" };
  if (lv === 1) return { f: p.cyanBg, o: "1" };
  if (lv === 2) return { f: p.indigo, o: "0.55" };
  if (lv === 3) return { f: p.cyan, o: "0.74" };
  return { f: p.cyan, o: "1" };
}

function tierAccent(p, tier) {
  if (tier === "Common") return p.mute;
  if (tier === "Uncommon") return p.ink2;
  if (tier === "Rare") return p.cyan;
  if (tier === "Epic") return p.indigo;
  if (tier === "Legendary") return p.green;
  return p.cyan;
}

function svgWrap(spec, p, d, body, css = "", h = 260, footL = "", footR = "") {
  const W = 920;
  const hasMotion = css.includes("@keyframes");
  const reduced = hasMotion ? "@media (prefers-reduced-motion: reduce){.m,.mp,.ms,.mr,.mt,.mx{animation:none!important;stroke-dashoffset:0!important;opacity:1!important}}" : "";
  const styleBlock = (css || reduced) ? ("<style>" + css + reduced + "</style>") : "";
  const accent = tierAccent(p, spec.tier);
  const pillTxt = spec.tier.toUpperCase() + "  ·  " + (spec.motion ? "MOTION" : "STATIC");
  const pillW = Math.max(126, pillTxt.length * 7.6 + 22);
  const fl = footL || (d.login + " · " + d.span);
  const fr = footR || (fmt(d.totals.total) + " total · " + d.curStreak + "d streak · peak " + d.peak.count);
  const out = [
    "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 " + W + " " + h + "\" width=\"" + W + "\" height=\"" + h + "\" role=\"img\" aria-label=\"" + esc(spec.title + " - " + spec.desc) + "\">",
    styleBlock,
    "<rect x=\"1\" y=\"1\" width=\"" + (W - 2) + "\" height=\"" + (h - 2) + "\" rx=\"14\" fill=\"" + p.bg + "\" stroke=\"" + p.border + "\" stroke-width=\"1.5\"/>",
    "<rect x=\"14\" y=\"12\" width=\"" + (W - 28) + "\" height=\"" + (h - 24) + "\" rx=\"10\" fill=\"" + p.panel + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>",
    tx(30, 36, spec.id + " · " + spec.title, p.ink, 14.5, 700, "start", SANS),
    tx(30, 54, spec.origin + " - " + spec.desc, p.mute, 11.5, 500, "start", SANS),
    "<rect x=\"" + (W - 30 - pillW) + "\" y=\"22\" width=\"" + f1(pillW) + "\" height=\"24\" rx=\"12\" fill=\"" + p.card + "\" stroke=\"" + accent + "\" stroke-width=\"1\"/>",
    tx(W - 30 - pillW / 2, 38, pillTxt, accent, 11.5, 700, "middle", MONO),
    "<line x1=\"28\" y1=\"64\" x2=\"" + (W - 28) + "\" y2=\"64\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>",
    body,
    "<line x1=\"28\" y1=\"" + (h - 36) + "\" x2=\"" + (W - 28) + "\" y2=\"" + (h - 36) + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>",
    tx(30, h - 19, fl, p.mute, 11.5, 500, "start", MONO),
    tx(W - 30, h - 19, fr, p.ink2, 11.5, 600, "end", MONO),
    "</svg>"
  ].filter(Boolean).join("\n");
  return out + "\n";
}

function baseGridCoords(d, x0 = 56, y0 = 84, step = 15.6, size = 12.2) {
  const out = [];
  d.weeks.forEach((w, wi) => w.days.forEach((dy) => {
    out.push({ x: x0 + wi * step, y: y0 + dy.weekday * step, wi, wd: dy.weekday, count: dy.count, date: dy.date, lv: d.level(dy.count), size });
  }));
  return out;
}

function monthTicksPal(d, p, x0, step, y) {
  const mShort = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  let lastM = ""; const parts = [];
  d.weeks.forEach((w, wi) => {
    if (!w.days.length) return;
    const m = w.days[0].date.slice(5, 7);
    if (m !== lastM) {
      if (wi === 0 || wi < d.weeks.length - 2) parts.push(tx(x0 + wi * step, y, mShort[Number(m) - 1], p.mute, 11.5, 500, "start", MONO));
      lastM = m;
    }
  });
  return parts.join("");
}

function renderGridLegend(p, x, y) {
  let s = tx(x, y + 10, "Less", p.mute, 11.5, 500, "start", MONO);
  for (let i = 0; i < 5; i++) {
    const c = cellColor(p, i);
    s += "<rect x=\"" + (x + 36 + i * 16) + "\" y=\"" + y + "\" width=\"12\" height=\"12\" rx=\"3\" fill=\"" + c.f + "\" fill-opacity=\"" + c.o + "\" stroke=\"" + p.border + "\" stroke-width=\"0.6\"/>";
  }
  s += tx(x + 120, y + 10, "More", p.mute, 11.5, 500, "start", MONO);
  return s;
}

const SPECS = [
  { id: "01", slug: "01-signal-heatmap", tier: "Common", motion: false, origin: "Native Theme", title: "AI Lab Signal Heatmap", desc: "Classic 53x7 calendar mapped to strict v5 luminance buckets.", render: (p, d) => {
    const cells = baseGridCoords(d, 58, 92, 15.6, 12.2);
    let b = monthTicksPal(d, p, 58, 15.6, 84) + tx(48, 102, "Sun", p.mute, 11.5, 500, "end") + tx(48, 133, "Tue", p.mute, 11.5, 500, "end") + tx(48, 164, "Thu", p.mute, 11.5, 500, "end") + tx(48, 196, "Sat", p.mute, 11.5, 500, "end");
    cells.forEach((c) => { const cl = cellColor(p, c.lv); b += "<rect x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + c.size + "\" height=\"" + c.size + "\" rx=\"3\" fill=\"" + cl.f + "\" fill-opacity=\"" + cl.o + "\" stroke=\"" + (c.date === d.peak.date ? p.green : p.border) + "\" stroke-width=\"" + (c.date === d.peak.date ? "1.6" : "0.5") + "\"/>"; });
    b += renderGridLegend(p, 730, 206);
    return { b, css: "" };
  }},
  { id: "02", slug: "02-cyan-cobalt-mono", tier: "Common", motion: false, origin: "Color Theme", title: "Neural Cyan-Cobalt Ramp", desc: "Monochrome cyan intensity steps with crisp active outlines.", render: (p, d) => {
    const cells = baseGridCoords(d, 58, 92, 15.6, 12.2);
    let b = monthTicksPal(d, p, 58, 15.6, 84) + tx(30, 146, "M-W", p.mute, 11.5, 500, "start");
    const ops = ["1", "0.24", "0.48", "0.74", "1"];
    cells.forEach((c) => {
      const fl = c.lv === 0 ? p.card : p.cyan;
      b += "<rect x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + c.size + "\" height=\"" + c.size + "\" rx=\"2\" fill=\"" + fl + "\" fill-opacity=\"" + ops[c.lv] + "\" stroke=\"" + (c.lv >= 4 ? p.ink : p.border) + "\" stroke-width=\"" + (c.lv >= 4 ? "1" : "0.5") + "\"/>";
    });
    b += tx(58, 214, "Adaptive cutoffs: q1=" + d.q1 + " · q2=" + d.q2 + " · q3=" + d.q3 + " · peak=" + d.peak.count, p.mute, 11.5, 500, "start");
    return { b, css: "" };
  }},
  { id: "03", slug: "03-minimal-dot-matrix", tier: "Common", motion: false, origin: "Color Theme", title: "Precision Dot Matrix", desc: "Sqrt-scaled circles on an architectural blueprint grid.", render: (p, d) => {
    const cells = baseGridCoords(d, 64, 98, 15.6, 12);
    let b = monthTicksPal(d, p, 58, 15.6, 82);
    cells.forEach((c) => {
      const r = c.count === 0 ? 1.8 : Math.min(6.4, 2.5 + Math.sqrt(c.count / Math.max(1, d.peak.count)) * 4.4);
      const fl = c.count === 0 ? p.borderHi : (c.lv >= 4 ? p.green : (c.lv >= 3 ? p.cyan : p.indigo));
      b += "<circle cx=\"" + f1(c.x) + "\" cy=\"" + f1(c.y) + "\" r=\"" + f1(r) + "\" fill=\"" + fl + "\" fill-opacity=\"" + (c.count === 0 ? "0.45" : "0.92") + "\"/>";
    });
    b += tx(58, 214, "Radius proportional to sqrt(daily commits) · Green dot = peak day (" + d.peak.date + ")", p.mute, 11.5, 500, "start");
    return { b, css: "" };
  }},
  { id: "04", slug: "04-binary-ledger", tier: "Common", motion: false, origin: "Original", title: "Binary Commit Barcode", desc: "371-day continuity ledger exposing active runs vs gaps.", render: (p, d) => {
    const x0 = 36, bw = 848 / Math.max(1, d.days.length);
    let b = "<rect x=\"36\" y=\"96\" width=\"848\" height=\"78\" rx=\"4\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>";
    d.days.forEach((dy, i) => {
      const lv = d.level(dy.count);
      if (lv === 0) return;
      const hh = 24 + lv * 13;
      const fl = dy.date === d.peak.date ? p.green : (lv >= 3 ? p.cyan : p.indigo);
      b += "<rect x=\"" + f1(x0 + i * bw) + "\" y=\"" + f1(174 - hh) + "\" width=\"" + f1(Math.max(1.5, bw + 0.3)) + "\" height=\"" + hh + "\" fill=\"" + fl + "\" fill-opacity=\"" + (0.45 + lv * 0.13).toFixed(2) + "\"/>";
    });
    const density = ((d.activeDays / Math.max(1, d.days.length)) * 100).toFixed(1);
    b += tx(36, 202, "ACTIVE DAYS: " + d.activeDays + " / " + d.days.length + " (" + density + "%)", p.ink2, 12, 700, "start");
    b += tx(884, 202, "CURRENT RUN: " + d.curStreak + "d · LONGEST: " + d.longestStreak + "d", p.cyan, 12, 700, "end");
    return { b, css: "" };
  }},
  { id: "05", slug: "05-monthly-pill-ribbon", tier: "Common", motion: false, origin: "Original", title: "Monthly Aggregate Ribbon", desc: "13 capsule gauges comparing total monthly output.", render: (p, d) => {
    const ms = d.monthlyTotals.slice(-13);
    const mx = Math.max(1, ...ms.map((m) => m.count));
    const gap = 8, cw = (856 - gap * (ms.length - 1)) / Math.max(1, ms.length);
    let b = "";
    ms.forEach((m, i) => {
      const x = 32 + i * (cw + gap);
      const fh = Math.max(6, (m.count / mx) * 104);
      const fl = m.count === mx ? p.green : (m.count > 0 ? p.cyan : p.border);
      b += "<rect x=\"" + f1(x) + "\" y=\"86\" width=\"" + f1(cw) + "\" height=\"104\" rx=\"10\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>";
      b += "<rect x=\"" + f1(x + 4) + "\" y=\"" + f1(188 - fh) + "\" width=\"" + f1(cw - 8) + "\" height=\"" + f1(fh) + "\" rx=\"7\" fill=\"" + fl + "\" fill-opacity=\"" + (m.count === 0 ? "0.2" : "0.85") + "\"/>";
      b += tx(x + cw / 2, 208, m.label.slice(0, 3), p.mute, 11.5, 600, "middle");
      b += tx(x + cw / 2, 80, String(m.count), m.count === mx ? p.green : p.ink2, 11.5, 700, "middle");
    });
    return { b, css: "" };
  }},
  { id: "06", slug: "06-weekday-radar", tier: "Uncommon", motion: false, origin: "Analytical", title: "Weekday Cadence Bars", desc: "Distribution of engineering output by day of week.", render: (p, d) => {
    const names = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    const mx = Math.max(1, ...d.weekdayTotals);
    let b = "";
    names.forEach((nm, i) => {
      const y = 78 + i * 20.5;
      const val = d.weekdayTotals[i];
      const w = (val / mx) * 570;
      const share = d.totals.total ? ((val / d.totals.total) * 100).toFixed(1) : "0.0";
      const fl = val === mx ? p.green : (i === 0 || i === 6 ? p.indigo : p.cyan);
      b += tx(70, y + 12, nm, p.ink2, 12, 700, "end");
      b += "<rect x=\"84\" y=\"" + f1(y) + "\" width=\"570\" height=\"14\" rx=\"4\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"0.8\"/>";
      b += "<rect x=\"84\" y=\"" + f1(y) + "\" width=\"" + f1(Math.max(4, w)) + "\" height=\"14\" rx=\"4\" fill=\"" + fl + "\" fill-opacity=\"0.86\"/>";
      b += tx(668, y + 12, val + "  (" + share + "%) · " + d.weekdayActive[i] + " active", p.ink2, 11.5, 600, "start");
    });
    return { b, css: "" };
  }},
  { id: "07", slug: "07-cumulative-curve", tier: "Uncommon", motion: false, origin: "Analytical", title: "YTD Cumulative Growth Curve", desc: "Running contribution sum across all 53 weeks.", render: (p, d) => {
    const x0 = 60, y0 = 198, cw = 820, ch = 114;
    const mx = Math.max(1, d.cumWeekly[d.cumWeekly.length - 1] || 1);
    const pts = d.cumWeekly.map((v, i) => [x0 + (i / Math.max(1, d.cumWeekly.length - 1)) * cw, y0 - (v / mx) * ch]);
    const lineD = pts.map((pt, i) => (i === 0 ? "M" : "L") + f1(pt[0]) + "," + f1(pt[1])).join(" ");
    const areaD = lineD + " L" + f1(x0 + cw) + "," + y0 + " L" + x0 + "," + y0 + " Z";
    let b = "<defs><linearGradient id=\"s07g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"" + p.cyan + "\" stop-opacity=\"0.4\"/><stop offset=\"100%\" stop-color=\"" + p.cyan + "\" stop-opacity=\"0.03\"/></linearGradient></defs>";
    for (let g = 0; g <= 3; g++) { const gy = y0 - (g / 3) * ch; b += "<line x1=\"" + x0 + "\" y1=\"" + f1(gy) + "\" x2=\"" + (x0 + cw) + "\" y2=\"" + f1(gy) + "\" stroke=\"" + p.grid + "\" stroke-width=\"1\"/>" + tx(x0 - 8, gy + 4, String(Math.round((mx * g) / 3)), p.mute, 11.5, 500, "end"); }
    b += "<path d=\"" + areaD + "\" fill=\"url(#s07g)\"/><path d=\"" + lineD + "\" fill=\"none\" stroke=\"" + p.cyan + "\" stroke-width=\"2.6\"/>";
    const last = pts[pts.length - 1];
    b += "<circle cx=\"" + f1(last[0]) + "\" cy=\"" + f1(last[1]) + "\" r=\"5\" fill=\"" + p.green + "\" stroke=\"" + p.panel + "\" stroke-width=\"1.8\"/>";
    b += tx(last[0] - 10, last[1] - 12, fmt(mx) + " YTD", p.green, 12, 700, "end");
    b += monthTicksPal(d, p, x0, cw / Math.max(1, d.weeks.length), 216);
    return { b, css: "" };
  }},
  { id: "08", slug: "08-stacked-activity", tier: "Uncommon", motion: false, origin: "Analytical", title: "Contribution Mix Telemetry", desc: "Public vs private breakdown from live GraphQL.", render: (p, d) => {
    const items = [
      { k: "Private", v: d.totals.restricted, c: p.cyan },
      { k: "Commits", v: d.totals.commits, c: p.indigo },
      { k: "Pull Requests", v: d.totals.prs, c: p.green },
      { k: "Repos Created", v: d.totals.reposCreated, c: p.ink2 },
      { k: "Issues", v: d.totals.issues, c: p.mute }
    ];
    const sum = Math.max(1, items.reduce((s, it) => s + it.v, 0));
    let cx = 34, b = "";
    items.forEach((it) => {
      const sw = it.v > 0 ? Math.max(8, (it.v / sum) * 852) : 0;
      if (sw > 0) { b += "<rect x=\"" + f1(cx) + "\" y=\"86\" width=\"" + f1(Math.min(sw, 886 - cx)) + "\" height=\"34\" rx=\"4\" fill=\"" + it.c + "\" fill-opacity=\"0.9\"/>"; cx += sw; }
    });
    const cw = 164, gap = 8;
    items.forEach((it, i) => {
      const x = 34 + i * (cw + gap);
      const pct = ((it.v / sum) * 100).toFixed(1);
      b += "<rect x=\"" + x + "\" y=\"138\" width=\"" + cw + "\" height=\"68\" rx=\"8\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>";
      b += "<rect x=\"" + (x + 12) + "\" y=\"150\" width=\"10\" height=\"10\" rx=\"2\" fill=\"" + it.c + "\"/>";
      b += tx(x + 28, 159, it.k, p.mute, 11.5, 500, "start");
      b += tx(x + 12, 188, fmt(it.v), p.ink, 19, 700, "start");
      b += tx(x + cw - 12, 188, pct + "%", it.c, 12, 700, "end");
    });
    return { b, css: "" };
  }},
  { id: "09", slug: "09-weekly-bars", tier: "Uncommon", motion: false, origin: "Analytical", title: "53-Week Velocity Histogram", desc: "Weekly bar chart with 4-week rolling average trend.", render: (p, d) => {
    const x0 = 56, y0 = 196, cw = 830, ch = 112;
    const step = cw / Math.max(1, d.weeklyTotals.length);
    let b = "<line x1=\"" + x0 + "\" y1=\"" + y0 + "\" x2=\"" + (x0 + cw) + "\" y2=\"" + y0 + "\" stroke=\"" + p.border + "\"/>";
    b += tx(x0 - 8, y0 - ch + 5, String(d.weeklyMax), p.mute, 11.5, 500, "end") + tx(x0 - 8, y0 + 4, "0", p.mute, 11.5, 500, "end");
    d.weeklyTotals.forEach((v, i) => {
      const bh = v === 0 ? 2 : Math.max(4, (v / d.weeklyMax) * ch);
      b += "<rect x=\"" + f1(x0 + i * step + 1) + "\" y=\"" + f1(y0 - bh) + "\" width=\"" + f1(Math.max(4, step - 3)) + "\" height=\"" + f1(bh) + "\" rx=\"2\" fill=\"" + (v === d.weeklyMax ? p.green : p.cyan) + "\" fill-opacity=\"" + (v === 0 ? "0.25" : "0.72") + "\"/>";
    });
    const rPts = d.rolling4.map((v, i) => (i === 0 ? "M" : "L") + f1(x0 + i * step + step / 2) + "," + f1(y0 - (v / d.weeklyMax) * ch)).join(" ");
    b += "<path d=\"" + rPts + "\" fill=\"none\" stroke=\"" + p.indigo + "\" stroke-width=\"2.4\"/>";
    b += tx(884, 86, "Indigo line = 4-week rolling avg", p.indigo, 11.5, 600, "end");
    b += monthTicksPal(d, p, x0, step, 214);
    return { b, css: "" };
  }},
  { id: "10", slug: "10-streak-timeline", tier: "Uncommon", motion: false, origin: "Original", title: "Streak & Spike Timeline", desc: "Chronological spans of continuous coding runs.", render: (p, d) => {
    const x0 = 40, cw = 840, totalD = Math.max(1, d.days.length - 1);
    let b = "<line x1=\"" + x0 + "\" y1=\"138\" x2=\"" + (x0 + cw) + "\" y2=\"138\" stroke=\"" + p.borderHi + "\" stroke-width=\"2\"/>";
    d.streakRuns.forEach((sr) => {
      const sx = x0 + (sr.sIdx / totalD) * cw;
      const ex = x0 + (sr.eIdx / totalD) * cw;
      const isMax = sr.len === d.longestStreak;
      b += "<rect x=\"" + f1(sx) + "\" y=\"" + (isMax ? 116 : 128) + "\" width=\"" + f1(Math.max(4, ex - sx)) + "\" height=\"" + (isMax ? 44 : 20) + "\" rx=\"6\" fill=\"" + (isMax ? p.green : p.cyan) + "\" fill-opacity=\"" + (isMax ? "0.95" : "0.65") + "\"/>";
      if (isMax) b += tx((sx + ex) / 2, 108, "LONGEST: " + sr.len + "d", p.green, 12, 700, "middle");
    });
    const px = x0 + (d.peak.idx / totalD) * cw;
    b += "<line x1=\"" + f1(px) + "\" y1=\"86\" x2=\"" + f1(px) + "\" y2=\"174\" stroke=\"" + p.indigo + "\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/>";
    b += tx(Math.min(860, px), 192, "PEAK " + d.peak.count + " (" + d.peak.date + ")", p.indigo, 11.5, 700, "end");
    b += tx(40, 210, "Active streak runs >= 1 day: " + d.streakRuns.length, p.mute, 11.5, 500, "start");
    return { b, css: "" };
  }},
  { id: "11", slug: "11-equalizer-bars", tier: "Rare", motion: true, origin: "Open-Source Inspired (contribution-fx)", title: "Live Audio Equalizer", desc: "Weekly spectrum bars pulsing with staggered CSS phase.", render: (p, d) => {
    const x0 = 40, cw = 840, mid = 148, maxH = 62;
    const step = cw / Math.max(1, d.weeklyTotals.length);
    let b = "";
    d.weeklyTotals.forEach((v, i) => {
      const h = v === 0 ? 4 : Math.max(8, (v / d.weeklyMax) * maxH);
      const x = x0 + i * step + 1;
      const cls = v > 0 ? "m" : "";
      const fl = v === d.weeklyMax ? p.green : (v > d.weeklyMax * 0.4 ? p.cyan : p.indigo);
      b += "<rect class=\"" + cls + "\" x=\"" + f1(x) + "\" y=\"" + f1(mid - h) + "\" width=\"" + f1(Math.max(4, step - 3)) + "\" height=\"" + f1(h * 2) + "\" rx=\"3\" fill=\"" + fl + "\" fill-opacity=\"" + (v === 0 ? "0.25" : "0.88") + "\" style=\"transform-origin:" + f1(x + 4) + "px " + mid + "px;animation-delay:" + ((i % 10) * 0.11).toFixed(2) + "s\"/>";
    });
    const css = "@keyframes eq{0%,100%{transform:scaleY(1)}50%{transform:scaleY(0.72)}}.m{animation:eq 2.8s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "12", slug: "12-candlestick-fx", tier: "Rare", motion: true, origin: "Open-Source Inspired (contribution-fx)", title: "OHLC Candlestick Feed", desc: "Each week mapped as min/max wick and open/close candle.", render: (p, d) => {
    const x0 = 56, y0 = 198, cw = 828, ch = 116;
    const step = cw / Math.max(1, d.weeks.length);
    const dMax = Math.max(1, d.peak.count);
    let b = "<line x1=\"" + x0 + "\" y1=\"" + y0 + "\" x2=\"" + (x0 + cw) + "\" y2=\"" + y0 + "\" stroke=\"" + p.border + "\"/>";
    b += tx(x0 - 8, y0 - ch + 5, String(dMax), p.mute, 11.5, 500, "end") + tx(x0 - 8, y0 + 4, "0", p.mute, 11.5, 500, "end");
    d.weeks.forEach((w, i) => {
      const vals = w.days.map((dy) => dy.count);
      const hi = Math.max(...vals), lo = Math.min(...vals), op = vals[0] || 0, cl = vals[vals.length - 1] || 0;
      const cx = x0 + i * step + step / 2;
      const bull = cl >= op;
      const color = hi === 0 ? p.border : (bull ? p.green : p.cyan);
      b += "<line x1=\"" + f1(cx) + "\" y1=\"" + f1(y0 - (hi / dMax) * ch) + "\" x2=\"" + f1(cx) + "\" y2=\"" + f1(y0 - (lo / dMax) * ch) + "\" stroke=\"" + color + "\" stroke-width=\"1.4\"/>";
      const top = y0 - (Math.max(op, cl) / dMax) * ch;
      const bh = Math.max(3, (Math.abs(cl - op) / dMax) * ch);
      b += "<rect x=\"" + f1(cx - 4) + "\" y=\"" + f1(top - (hi > 0 && op === cl ? 2 : 0)) + "\" width=\"8\" height=\"" + f1(bh) + "\" rx=\"1.5\" fill=\"" + color + "\"/>";
    });
    b += "<rect class=\"mx\" x=\"" + x0 + "\" y=\"78\" width=\"34\" height=\"124\" fill=\"" + p.cyan + "\" fill-opacity=\"0.12\"/>";
    const css = "@keyframes scan{0%{transform:translateX(0)}100%{transform:translateX(794px)}}.mx{animation:scan 6s linear infinite}";
    return { b, css };
  }},
  { id: "13", slug: "13-ripple-grid", tier: "Rare", motion: true, origin: "Open-Source Inspired (contribution-fx)", title: "Peak-Origin Ripple Wave", desc: "CSS phase wave radiating from your highest commit day.", render: (p, d) => {
    const cells = baseGridCoords(d, 58, 92, 15.6, 12.2);
    let b = monthTicksPal(d, p, 58, 15.6, 84);
    cells.forEach((c) => {
      const cl = cellColor(p, c.lv);
      const dist = Math.hypot(c.wi - d.peak.wi, c.wd - d.peak.weekday);
      b += "<rect class=\"" + (c.lv > 0 ? "m" : "") + "\" x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + c.size + "\" height=\"" + c.size + "\" rx=\"3\" fill=\"" + (c.date === d.peak.date ? p.green : cl.f) + "\" fill-opacity=\"" + cl.o + "\" style=\"animation-delay:" + ((dist % 12) * 0.14).toFixed(2) + "s\"/>";
    });
    const css = "@keyframes rip{0%,100%{opacity:1}50%{opacity:0.38}}.m{animation:rip 3.2s ease-in-out infinite}";
    b += tx(58, 214, "Epicenter: " + d.peak.date + " (" + d.peak.count + " contributions)", p.green, 11.5, 600, "start");
    return { b, css };
  }},
  { id: "14", slug: "14-neon-shimmer", tier: "Rare", motion: true, origin: "Open-Source Inspired (contribution-fx)", title: "Diagonal Phase Shimmer", desc: "Real grid lit by soft diagonal cyan-indigo sweeps.", render: (p, d) => {
    const cells = baseGridCoords(d, 58, 92, 15.6, 12.2);
    let b = monthTicksPal(d, p, 58, 15.6, 84);
    cells.forEach((c) => {
      const cl = cellColor(p, c.lv);
      const del = ((c.wi + c.wd) * 0.06).toFixed(2);
      const col = c.lv >= 4 ? p.green : (c.lv >= 2 ? p.cyan : cl.f);
      b += "<rect class=\"" + (c.lv > 0 ? "m" : "") + "\" x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + c.size + "\" height=\"" + c.size + "\" rx=\"3\" fill=\"" + col + "\" fill-opacity=\"" + cl.o + "\" stroke=\"" + (c.lv >= 3 ? p.cyan : p.border) + "\" stroke-width=\"" + (c.lv >= 3 ? "1.1" : "0.4") + "\" style=\"animation-delay:" + del + "s\"/>";
    });
    const css = "@keyframes shm{0%,100%{filter:brightness(1)}50%{filter:brightness(1.38)}}.m{animation:shm 3.6s ease-in-out infinite}";
    b += renderGridLegend(p, 730, 206);
    return { b, css };
  }},
  { id: "15", slug: "15-splitflap-kpi", tier: "Rare", motion: true, origin: "Open-Source Inspired (contribution-fx)", title: "Split-Flap Telemetry Board", desc: "Airport-style monospace flip tiles synced to live totals.", render: (p, d) => {
    const cards = [
      { lbl: "TOTAL YTD", val: fmt(d.totals.total), sub: "contributions", c: p.cyan },
      { lbl: "STREAK", val: d.curStreak + "d", sub: "max " + d.longestStreak + "d", c: p.green },
      { lbl: "ACTIVE", val: String(d.activeDays), sub: "of " + d.days.length + " days", c: p.indigo },
      { lbl: "PEAK DAY", val: String(d.peak.count), sub: d.peak.date.slice(5), c: p.cyan },
      { lbl: "PRs / REPOS", val: d.totals.prs + " / " + d.totals.publicRepos, sub: d.totals.stars + " stars", c: p.green }
    ];
    let b = "";
    cards.forEach((cd, i) => {
      const x = 32 + i * 173;
      b += "<rect x=\"" + x + "\" y=\"88\" width=\"162\" height=\"108\" rx=\"10\" fill=\"" + p.card + "\" stroke=\"" + p.borderHi + "\" stroke-width=\"1.2\"/>";
      b += "<line x1=\"" + x + "\" y1=\"142\" x2=\"" + (x + 162) + "\" y2=\"142\" stroke=\"" + p.bg + "\" stroke-width=\"2\"/>";
      b += tx(x + 81, 109, cd.lbl, p.mute, 11.5, 700, "middle");
      b += "<g class=\"m\" style=\"animation-delay:" + (i * 0.35).toFixed(2) + "s\">" + tx(x + 81, 152, cd.val, cd.c, 28, 700, "middle") + "</g>";
      b += tx(x + 81, 182, cd.sub, p.ink2, 11.5, 500, "middle");
    });
    const css = "@keyframes flp{0%,86%,100%{opacity:1}92%{opacity:0.45}}.m{animation:flp 4.2s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "16", slug: "16-classic-snake", tier: "Rare", motion: true, origin: "Open-Source Inspired (Platane/snk)", title: "Classic Snake Trace", desc: "Iconic snake sweep across real activity (benchmark vs #32).", render: (p, d) => {
    const cells = baseGridCoords(d, 58, 92, 15.6, 12.2);
    let b = monthTicksPal(d, p, 58, 15.6, 84);
    cells.forEach((c) => { const cl = cellColor(p, c.lv); b += "<rect x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + c.size + "\" height=\"" + c.size + "\" rx=\"3\" fill=\"" + cl.f + "\" fill-opacity=\"" + cl.o + "\"/>"; });
    const pathPts = [];
    for (let wi = 0; wi < d.weeks.length; wi++) {
      const yTop = 98, yBot = 98 + 6 * 15.6;
      const x = 64 + wi * 15.6;
      if (wi % 2 === 0) { pathPts.push("L" + f1(x) + "," + f1(yTop), "L" + f1(x) + "," + f1(yBot)); }
      else { pathPts.push("L" + f1(x) + "," + f1(yBot), "L" + f1(x) + "," + f1(yTop)); }
    }
    const dPath = "M64,98 " + pathPts.slice(1).join(" ");
    b += "<path class=\"ms\" d=\"" + dPath + "\" fill=\"none\" stroke=\"" + p.green + "\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-dasharray=\"90 1200\"/>";
    const css = "@keyframes snk{0%{stroke-dashoffset:0}100%{stroke-dashoffset:-1290}}.ms{animation:snk 9s linear infinite}";
    b += tx(58, 214, "Note: original Platane/snk workflow remains intact on output branch for comparison.", p.mute, 11.5, 500, "start");
    return { b, css };
  }},
  { id: "17", slug: "17-isometric-skyline", tier: "Epic", motion: true, origin: "Open-Source Inspired (3d-contrib)", title: "3D Isometric Skyline", desc: "Real 53x7 calendar extruded into an isometric cityscape.", render: (p, d) => {
    const ox = 150, oy = 166;
    const tw = 12, th = 6.1;
    const mx = Math.max(1, d.peak.count);
    let b = "";
    for (let wi = 0; wi < d.weeks.length; wi += 2) {
      for (let wd = 0; wd < 7; wd++) {
        const dayA = d.weeks[wi].days[wd];
        const dayB = (d.weeks[wi + 1] && d.weeks[wi + 1].days[wd]) ? d.weeks[wi + 1].days[wd] : { count: 0 };
        const cnt = (dayA ? dayA.count : 0) + dayB.count;
        const col = Math.floor(wi / 2);
        const sx = ox + (col - wd) * tw;
        const sy = oy + (col + wd) * th * 0.42 - col * 3.4;
        const ht = cnt === 0 ? 3 : Math.min(82, 8 + Math.sqrt(cnt / mx) * 74);
        const topCol = cnt === 0 ? p.grid : (ht > 46 ? p.green : (ht > 24 ? p.cyan : p.indigo));
        b += "<polygon points=\"" + f1(sx) + "," + f1(sy - ht) + " " + f1(sx + tw) + "," + f1(sy - th - ht) + " " + f1(sx + tw * 2) + "," + f1(sy - ht) + " " + f1(sx + tw) + "," + f1(sy + th - ht) + "\" fill=\"" + topCol + "\" stroke=\"" + p.bg + "\" stroke-width=\"0.5\"/>";
        b += "<polygon points=\"" + f1(sx) + "," + f1(sy - ht) + " " + f1(sx + tw) + "," + f1(sy + th - ht) + " " + f1(sx + tw) + "," + f1(sy + th) + " " + f1(sx) + "," + f1(sy) + "\" fill=\"" + p.card + "\" stroke=\"" + p.bg + "\" stroke-width=\"0.4\"/>";
        b += "<polygon points=\"" + f1(sx + tw) + "," + f1(sy + th - ht) + " " + f1(sx + tw * 2) + "," + f1(sy - ht) + " " + f1(sx + tw * 2) + "," + f1(sy) + " " + f1(sx + tw) + "," + f1(sy + th) + "\" fill=\"" + p.border + "\" stroke=\"" + p.bg + "\" stroke-width=\"0.4\"/>";
      }
    }
    b += "<g class=\"m\">" + tx(884, 92, "27x7 Isometric Extrusion", p.cyan, 12, 700, "end") + "</g>";
    b += tx(884, 110, "Height ~ sqrt(bi-weekly volume)", p.mute, 11.5, 500, "end");
    const css = "@keyframes glow{0%,100%{opacity:1}50%{opacity:0.55}}.m{animation:glow 3.5s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "18", slug: "18-game-of-life", tier: "Epic", motion: true, origin: "Open-Source Inspired (contribution-life)", title: "Conway Game of Life B3/S23", desc: "Real commit seed evolving across 3 automaton generations.", render: (p, d) => {
    const Wg = 53, Hg = 7;
    const g0 = Array.from({ length: Hg }, (_, r) => Array.from({ length: Wg }, (__, c) => ((d.weeks[c] && d.weeks[c].days[r] && d.weeks[c].days[r].count > 0) ? 1 : 0)));
    const stepLife = (g) => g.map((row, r) => row.map((v, c) => {
      let n = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; n += g[(r + dr + Hg) % Hg][(c + dc + Wg) % Wg]; }
      return (n === 3 || (v && n === 2)) ? 1 : 0;
    }));
    const g1 = stepLife(g0), g2 = stepLife(g1);
    const x0 = 58, y0 = 92, st = 15.6;
    let b = "";
    for (let r = 0; r < Hg; r++) for (let c = 0; c < Wg; c++) {
      const x = x0 + c * st, y = y0 + r * st;
      b += "<rect x=\"" + f1(x) + "\" y=\"" + f1(y) + "\" width=\"12\" height=\"12\" rx=\"2\" fill=\"" + p.grid + "\"/>";
      if (g0[r][c]) b += "<rect class=\"m\" x=\"" + f1(x) + "\" y=\"" + f1(y) + "\" width=\"12\" height=\"12\" rx=\"2\" fill=\"" + p.cyan + "\" style=\"animation-delay:0s\"/>";
      if (g1[r][c]) b += "<rect class=\"m\" x=\"" + f1(x) + "\" y=\"" + f1(y) + "\" width=\"12\" height=\"12\" rx=\"2\" fill=\"" + p.indigo + "\" fill-opacity=\"0.85\" style=\"animation-delay:1.8s\"/>";
      if (g2[r][c]) b += "<rect class=\"m\" x=\"" + f1(x) + "\" y=\"" + f1(y) + "\" width=\"12\" height=\"12\" rx=\"2\" fill=\"" + p.green + "\" fill-opacity=\"0.85\" style=\"animation-delay:3.6s\"/>";
    }
    const cnt = (g) => g.flat().reduce((a, x) => a + x, 0);
    b += tx(58, 214, "B3/S23 populations: Gen0=" + cnt(g0) + " (cyan) · Gen1=" + cnt(g1) + " (indigo) · Gen2=" + cnt(g2) + " (green)", p.ink2, 11.5, 600, "start");
    const css = "@keyframes gol{0%,33%{opacity:1}34%,100%{opacity:0.08}}.m{animation:gol 5.4s linear infinite}";
    return { b, css };
  }},
  { id: "19", slug: "19-constellation-map", tier: "Epic", motion: true, origin: "Open-Source Inspired (contribution-fx)", title: "Commit Constellation Map", desc: "Top active days linked as star nodes with CSS twinkle.", render: (p, d) => {
    const stars = d.days.map((dy, i) => ({ ...dy, x: 46 + (dy.wi / Math.max(1, d.weeks.length - 1)) * 828, y: 84 + dy.weekday * 18 + Math.sin(i * 1.7) * 5 })).filter((s) => s.count > 0).sort((a, b) => b.count - a.count).slice(0, 34);
    let b = "";
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        if (Math.hypot(stars[i].x - stars[j].x, stars[i].y - stars[j].y) < 92) {
          b += "<line x1=\"" + f1(stars[i].x) + "\" y1=\"" + f1(stars[i].y) + "\" x2=\"" + f1(stars[j].x) + "\" y2=\"" + f1(stars[j].y) + "\" stroke=\"" + p.borderHi + "\" stroke-width=\"1\" stroke-opacity=\"0.7\"/>";
        }
      }
    }
    stars.forEach((s, i) => {
      const r = Math.min(7.5, 2.5 + Math.sqrt(s.count / Math.max(1, d.peak.count)) * 5);
      const fl = s.date === d.peak.date ? p.green : (i < 8 ? p.cyan : p.indigo);
      b += "<circle class=\"m\" cx=\"" + f1(s.x) + "\" cy=\"" + f1(s.y) + "\" r=\"" + f1(r) + "\" fill=\"" + fl + "\" style=\"animation-delay:" + ((i % 7) * 0.4).toFixed(2) + "s\"/>";
    });
    b += tx(46, 214, "Top " + stars.length + " commit nights linked by proximity (<92px) · brightest = peak " + d.peak.count, p.mute, 11.5, 500, "start");
    const css = "@keyframes twk{0%,100%{opacity:1}50%{opacity:0.35}}.m{animation:twk 3s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "20", slug: "20-circuit-pcb", tier: "Epic", motion: true, origin: "Open-Source Inspired (contribution-fx)", title: "PCB Circuit Signal Trace", desc: "High-activity weeks routed as orthogonal circuit pulses.", render: (p, d) => {
    const x0 = 56, y0 = 92, st = 15.6;
    const cells = baseGridCoords(d, x0, y0, st, 11.8);
    let b = "";
    const activeWeeks = [];
    d.weeklyTotals.forEach((v, i) => { if (v > 0) activeWeeks.push({ i, v, x: x0 + i * st + 6 }); });
    if (activeWeeks.length > 1) {
      const tr = activeWeeks.map((aw, idx) => (idx === 0 ? "M" : "L") + f1(aw.x) + "," + f1(y0 + 18 + (idx % 4) * 18)).join(" ");
      b += "<path d=\"" + tr + "\" fill=\"none\" stroke=\"" + p.borderHi + "\" stroke-width=\"2\"/>";
      b += "<path class=\"ms\" d=\"" + tr + "\" fill=\"none\" stroke=\"" + p.cyan + "\" stroke-width=\"2.4\" stroke-dasharray=\"40 240\"/>";
    }
    cells.forEach((c) => { const cl = cellColor(p, c.lv); b += "<rect x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + c.size + "\" height=\"" + c.size + "\" rx=\"2\" fill=\"" + cl.f + "\" fill-opacity=\"" + (c.lv === 0 ? "0.6" : "0.95") + "\" stroke=\"" + (c.lv >= 4 ? p.green : p.border) + "\" stroke-width=\"0.6\"/>"; });
    b += tx(56, 214, "Signal traces active across " + activeWeeks.length + " / " + d.weeks.length + " weeks", p.cyan, 11.5, 600, "start");
    const css = "@keyframes pcb{0%{stroke-dashoffset:280}100%{stroke-dashoffset:0}}.ms{animation:pcb 4s linear infinite}";
    return { b, css };
  }},
  { id: "21", slug: "21-radar-sweep", tier: "Epic", motion: true, origin: "Original", title: "Polar Year Radar Dial", desc: "371-day polar plot swept by a rotating CSS beam.", render: (p, d) => {
    const cx = 240, cy = 144, R = 64;
    let b = "<circle cx=\"" + cx + "\" cy=\"" + cy + "\" r=\"" + R + "\" fill=\"" + p.card + "\" stroke=\"" + p.borderHi + "\" stroke-width=\"1\"/>";
    [22, 44].forEach((rr) => { b += "<circle cx=\"" + cx + "\" cy=\"" + cy + "\" r=\"" + rr + "\" fill=\"none\" stroke=\"" + p.border + "\" stroke-width=\"0.8\"/>"; });
    b += "<line x1=\"" + (cx - R) + "\" y1=\"" + cy + "\" x2=\"" + (cx + R) + "\" y2=\"" + cy + "\" stroke=\"" + p.border + "\"/><line x1=\"" + cx + "\" y1=\"" + (cy - R) + "\" x2=\"" + cx + "\" y2=\"" + (cy + R) + "\" stroke=\"" + p.border + "\"/>";
    d.days.forEach((dy, i) => {
      if (dy.count === 0) return;
      const ang = (i / Math.max(1, d.days.length)) * Math.PI * 2 - Math.PI / 2;
      const rad = 14 + Math.sqrt(dy.count / Math.max(1, d.peak.count)) * (R - 18);
      b += "<circle cx=\"" + f1(cx + Math.cos(ang) * rad) + "\" cy=\"" + f1(cy + Math.sin(ang) * rad) + "\" r=\"" + (dy.date === d.peak.date ? "4.5" : "2.6") + "\" fill=\"" + (dy.date === d.peak.date ? p.green : p.cyan) + "\"/>";
    });
    b += "<g class=\"mr\" style=\"transform-origin:" + cx + "px " + cy + "px\"><line x1=\"" + cx + "\" y1=\"" + cy + "\" x2=\"" + cx + "\" y2=\"" + (cy - R) + "\" stroke=\"" + p.green + "\" stroke-width=\"2\"/></g>";
    b += tx(360, 108, "ANGULAR AXIS", p.mute, 11.5, 600) + tx(360, 128, "360° = " + d.days.length + " calendar days", p.ink, 14, 700);
    b += tx(360, 158, "RADIAL DISTANCE", p.mute, 11.5, 600) + tx(360, 178, "Sqrt-scaled daily intensity · Peak " + d.peak.count, p.cyan, 14, 700);
    const css = "@keyframes rad{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.mr{animation:rad 8s linear infinite}";
    return { b, css };
  }},
  { id: "22", slug: "22-ridgeline-elevation", tier: "Epic", motion: true, origin: "Original", title: "Topographic Ridgeline", desc: "Overlapping monthly commit terrain waves.", render: (p, d) => {
    const ms = d.monthlyTotals.slice(-8);
    const mx = Math.max(1, d.peak.count);
    let b = "";
    ms.forEach((m, mi) => {
      const by = 104 + mi * 14;
      const mDays = d.days.filter((dy) => dy.date.startsWith(m.key));
      const pts = mDays.map((dy, di) => [120 + (di / Math.max(1, mDays.length - 1)) * 740, by - Math.sqrt(dy.count / mx) * 38]);
      if (pts.length < 2) return;
      const pathD = "M120," + by + " " + pts.map((pt) => "L" + f1(pt[0]) + "," + f1(pt[1])).join(" ") + " L860," + by + " Z";
      b += "<path d=\"" + pathD + "\" fill=\"" + p.panel + "\" stroke=\"" + (mi === ms.length - 1 ? p.green : p.cyan) + "\" stroke-width=\"1.6\" fill-opacity=\"0.86\"/>";
      b += tx(108, by + 3, m.label, p.mute, 11.5, 600, "end");
    });
    b += "<g class=\"m\">" + tx(860, 86, "Last 8 Months · Terrain Silhouette", p.indigo, 11.5, 700, "end") + "</g>";
    const css = "@keyframes rf{0%,100%{opacity:1}50%{opacity:0.6}}.m{animation:rf 3.8s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "23", slug: "23-tetris-drop", tier: "Legendary", motion: true, origin: "Open-Source Inspired (graph-art)", title: "Falling Tetromino Mosaic", desc: "Real beveled commit grid with animated falling pieces.", render: (p, d) => {
    const cells = baseGridCoords(d, 58, 92, 15.6, 12.2);
    let b = "";
    cells.forEach((c) => { const cl = cellColor(p, c.lv); b += "<rect x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + c.size + "\" height=\"" + c.size + "\" rx=\"1.5\" fill=\"" + cl.f + "\" fill-opacity=\"" + cl.o + "\" stroke=\"" + p.bg + "\" stroke-width=\"1\"/>"; });
    b += "<g class=\"mt\" fill=\"" + p.cyan + "\" stroke=\"" + p.ink + "\" stroke-width=\"1\"><rect x=\"214\" y=\"76\" width=\"12\" height=\"12\" rx=\"1\"/><rect x=\"228\" y=\"76\" width=\"12\" height=\"12\" rx=\"1\"/><rect x=\"242\" y=\"76\" width=\"12\" height=\"12\" rx=\"1\"/><rect x=\"228\" y=\"90\" width=\"12\" height=\"12\" rx=\"1\"/></g>";
    b += "<g class=\"mt\" style=\"animation-delay:1.8s\" fill=\"" + p.green + "\" stroke=\"" + p.ink + "\" stroke-width=\"1\"><rect x=\"620\" y=\"76\" width=\"12\" height=\"12\" rx=\"1\"/><rect x=\"620\" y=\"90\" width=\"12\" height=\"12\" rx=\"1\"/><rect x=\"634\" y=\"90\" width=\"12\" height=\"12\" rx=\"1\"/><rect x=\"634\" y=\"104\" width=\"12\" height=\"12\" rx=\"1\"/></g>";
    const css = "@keyframes drop{0%{transform:translateY(-14px);opacity:0}18%{opacity:1}78%{transform:translateY(82px);opacity:1}100%{transform:translateY(82px);opacity:0}}.mt{animation:drop 4.5s ease-in infinite}";
    b += tx(58, 214, "Tetromino sprites overlay live commit clusters cleanly via CSS transform.", p.mute, 11.5, 500, "start");
    return { b, css };
  }},
  { id: "24", slug: "24-breakout-grid", tier: "Legendary", motion: true, origin: "Open-Source Inspired (github-breakout)", title: "Vector Breakout Arena", desc: "Real bricks + animated paddle & ball trajectory arc.", render: (p, d) => {
    const cells = baseGridCoords(d, 58, 84, 15.6, 11.2).filter((c) => c.wd < 5);
    let b = "";
    cells.forEach((c) => { const cl = cellColor(p, c.lv); b += "<rect x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"13\" height=\"9\" rx=\"2\" fill=\"" + cl.f + "\" fill-opacity=\"" + cl.o + "\"/>"; });
    b += "<path class=\"ms\" d=\"M460,204 L280,124 L560,180 L760,104\" fill=\"none\" stroke=\"" + p.cyan + "\" stroke-width=\"1.4\" stroke-dasharray=\"6 6\"/>";
    b += "<rect class=\"mx\" x=\"380\" y=\"204\" width=\"92\" height=\"9\" rx=\"4.5\" fill=\"" + p.green + "\"/>";
    b += "<circle class=\"m\" cx=\"426\" cy=\"192\" r=\"5\" fill=\"" + p.ink + "\"/>";
    const css = "@keyframes pad{0%,100%{transform:translateX(-180px)}50%{transform:translateX(180px)}}.mx{animation:pad 5s ease-in-out infinite}@keyframes ball{0%{transform:translate(-100px,-40px)}50%{transform:translate(180px,-70px)}100%{transform:translate(-100px,-40px)}}.m{animation:ball 5s ease-in-out infinite}@keyframes dash{to{stroke-dashoffset:-24}}.ms{animation:dash 2s linear infinite}";
    return { b, css };
  }},
  { id: "25", slug: "25-neural-flow", tier: "Legendary", motion: true, origin: "Original", title: "Neural Weight Network", desc: "4-layer DAG encoding real quarters, buckets & output KPIs.", render: (p, d) => {
    const qs = [0, 1, 2, 3].map((q) => d.weeklyTotals.slice(q * 13, q * 13 + 13).reduce((a, x) => a + x, 0));
    const cols = [
      { x: 110, nodes: ["Q1:" + qs[0], "Q2:" + qs[1], "Q3:" + qs[2], "Q4:" + qs[3]], c: p.indigo },
      { x: 340, nodes: ["Idle", "Low", "Med", "High"], c: p.cyan },
      { x: 580, nodes: ["Priv:" + d.totals.restricted, "Pub:" + d.totals.commits, "PRs:" + d.totals.prs], c: p.cyan },
      { x: 800, nodes: [fmt(d.totals.total) + " Total", d.curStreak + "d Streak"], c: p.green }
    ];
    const pos = (col) => col.nodes.map((lbl, i) => ({ x: col.x, y: 98 + (i + 0.5) * (108 / col.nodes.length), lbl, c: col.c }));
    const layers = cols.map(pos);
    let b = "";
    for (let li = 0; li < layers.length - 1; li++) {
      layers[li].forEach((a, ai) => layers[li + 1].forEach((z, zi) => {
        b += "<line x1=\"" + a.x + "\" y1=\"" + f1(a.y) + "\" x2=\"" + z.x + "\" y2=\"" + f1(z.y) + "\" stroke=\"" + p.borderHi + "\" stroke-width=\"1\"/>";
        if ((ai + zi) % 2 === 0) b += "<line class=\"ms\" x1=\"" + a.x + "\" y1=\"" + f1(a.y) + "\" x2=\"" + z.x + "\" y2=\"" + f1(z.y) + "\" stroke=\"" + p.cyan + "\" stroke-width=\"1.8\" stroke-dasharray=\"14 86\" style=\"animation-delay:" + ((ai + li) * 0.28).toFixed(2) + "s\"/>";
      }));
    }
    layers.forEach((ly) => ly.forEach((n) => {
      b += "<rect x=\"" + (n.x - 48) + "\" y=\"" + f1(n.y - 12) + "\" width=\"96\" height=\"24\" rx=\"12\" fill=\"" + p.card + "\" stroke=\"" + n.c + "\" stroke-width=\"1.3\"/>";
      b += tx(n.x, n.y + 4, n.lbl, p.ink, 11.5, 700, "middle");
    }));
    const css = "@keyframes sig{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}.ms{animation:sig 2.8s linear infinite}";
    return { b, css };
  }},
  { id: "26", slug: "26-dna-helix", tier: "Legendary", motion: true, origin: "Original", title: "DNA Double Helix Strand", desc: "53 weeks twisted into pulsing activity base pairs.", render: (p, d) => {
    const x0 = 56, cw = 808, mid = 144, amp = 44;
    let b = "", pA = "", pB = "";
    d.weeklyTotals.forEach((v, i) => {
      const t = i / Math.max(1, d.weeklyTotals.length - 1);
      const x = x0 + t * cw;
      const y1 = mid + Math.sin(t * Math.PI * 6) * amp;
      const y2 = mid - Math.sin(t * Math.PI * 6) * amp;
      pA += (i === 0 ? "M" : "L") + f1(x) + "," + f1(y1) + " ";
      pB += (i === 0 ? "M" : "L") + f1(x) + "," + f1(y2) + " ";
      const thick = v === 0 ? 1 : Math.min(5, 1.4 + (v / d.weeklyMax) * 3.6);
      b += "<line class=\"m\" x1=\"" + f1(x) + "\" y1=\"" + f1(y1) + "\" x2=\"" + f1(x) + "\" y2=\"" + f1(y2) + "\" stroke=\"" + (v === d.weeklyMax ? p.green : (v > 0 ? p.cyan : p.border)) + "\" stroke-width=\"" + f1(thick) + "\" style=\"animation-delay:" + ((i % 12) * 0.12).toFixed(2) + "s\"/>";
    });
    b += "<path d=\"" + pA.trim() + "\" fill=\"none\" stroke=\"" + p.cyan + "\" stroke-width=\"2.4\"/>";
    b += "<path d=\"" + pB.trim() + "\" fill=\"none\" stroke=\"" + p.indigo + "\" stroke-width=\"2.4\"/>";
    const css = "@keyframes dna{0%,100%{opacity:1}50%{opacity:0.42}}.m{animation:dna 3s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "27", slug: "27-oscilloscope-ecg", tier: "Legendary", motion: true, origin: "Original", title: "Lab Oscilloscope Trace", desc: "CRT graticule plotting live daily spikes & streak run.", render: (p, d) => {
    const x0 = 42, yBase = 194, cw = 836, ch = 108;
    let b = "";
    for (let gx = x0; gx <= x0 + cw; gx += 76) b += "<line x1=\"" + gx + "\" y1=\"80\" x2=\"" + gx + "\" y2=\"" + yBase + "\" stroke=\"" + p.grid + "\" stroke-width=\"1\"/>";
    for (let gy = 86; gy <= yBase; gy += 36) b += "<line x1=\"" + x0 + "\" y1=\"" + gy + "\" x2=\"" + (x0 + cw) + "\" y2=\"" + gy + "\" stroke=\"" + p.grid + "\" stroke-width=\"1\"/>";
    const pts = d.days.map((dy, i) => (i === 0 ? "M" : "L") + f1(x0 + (i / Math.max(1, d.days.length - 1)) * cw) + "," + f1(yBase - Math.sqrt(dy.count / Math.max(1, d.peak.count)) * ch)).join(" ");
    b += "<path d=\"" + pts + "\" fill=\"none\" stroke=\"" + p.borderHi + "\" stroke-width=\"1.4\"/>";
    b += "<path class=\"ms\" d=\"" + pts + "\" fill=\"none\" stroke=\"" + p.green + "\" stroke-width=\"2.2\" stroke-dasharray=\"180 1200\"/>";
    b += tx(876, 98, "CH1: " + d.totals.total + " / yr · PEAK " + d.peak.count + " (" + d.peak.date + ")", p.green, 11.5, 700, "end");
    const css = "@keyframes ecg{from{stroke-dashoffset:1380}to{stroke-dashoffset:0}}.ms{animation:ecg 6s linear infinite}";
    return { b, css };
  }},
  { id: "28", slug: "28-orbital-orrery", tier: "Mythic", motion: true, origin: "Original", title: "Orbital Commit Orrery", desc: "Quarterly orbits carrying moons sized to real volume.", render: (p, d) => {
    const cx = 270, cy = 144;
    const qs = [0, 1, 2, 3].map((q) => d.weeklyTotals.slice(q * 13, q * 13 + 13).reduce((a, x) => a + x, 0));
    const rads = [28, 42, 56, 70];
    const cols = [p.indigo, p.cyan, p.indigo, p.green];
    const mx = Math.max(1, ...qs);
    let b = "<circle cx=\"" + cx + "\" cy=\"" + cy + "\" r=\"16\" fill=\"" + p.cyan + "\" fill-opacity=\"0.24\" stroke=\"" + p.cyan + "\" stroke-width=\"1.6\"/>" + tx(cx, cy + 4, String(d.totals.total), p.ink, 11.5, 700, "middle");
    qs.forEach((v, i) => {
      const r = rads[i], mr = Math.max(4.5, 4 + (v / mx) * 8);
      b += "<circle cx=\"" + cx + "\" cy=\"" + cy + "\" r=\"" + r + "\" fill=\"none\" stroke=\"" + p.border + "\" stroke-dasharray=\"3 3\"/>";
      b += "<g class=\"mr\" style=\"transform-origin:" + cx + "px " + cy + "px;animation-duration:" + (7 + i * 3) + "s\"><circle cx=\"" + (cx + r) + "\" cy=\"" + cy + "\" r=\"" + f1(mr) + "\" fill=\"" + cols[i] + "\"/></g>";
      b += tx(430, 102 + i * 26, "Q" + (i + 1) + " Orbit - " + v + " contributions (" + Math.round((v / Math.max(1, d.totals.total)) * 100) + "%)", cols[i], 13, 700, "start");
    });
    const css = "@keyframes orb{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.mr{animation:orb 10s linear infinite}";
    return { b, css };
  }},
  { id: "29", slug: "29-subway-transit", tier: "Mythic", motion: true, origin: "Original", title: "Engineering Transit Map", desc: "Year routed as metro lines with stations & moving train.", render: (p, d) => {
    const x0 = 56, cw = 808;
    const ms = d.monthlyTotals.slice(-12);
    let b = "<path d=\"M56,120 L864,120\" stroke=\"" + p.cyan + "\" stroke-width=\"6\" stroke-linecap=\"round\" fill=\"none\" stroke-opacity=\"0.35\"/>";
    b += "<path d=\"M56,162 L320,162 L364,120 L864,120\" stroke=\"" + p.indigo + "\" stroke-width=\"4\" fill=\"none\" stroke-opacity=\"0.7\"/>";
    b += "<path d=\"M610,120 L654,162 L864,162\" stroke=\"" + p.green + "\" stroke-width=\"4\" fill=\"none\"/>";
    ms.forEach((m, i) => {
      const x = x0 + (i / Math.max(1, ms.length - 1)) * cw;
      const r = m.count > 0 ? Math.min(9.5, 4.5 + Math.sqrt(m.count / Math.max(1, d.peak.count * 2)) * 6) : 3.5;
      b += "<circle cx=\"" + f1(x) + "\" cy=\"120\" r=\"" + f1(r) + "\" fill=\"" + p.panel + "\" stroke=\"" + (m.count > 0 ? p.cyan : p.borderHi) + "\" stroke-width=\"2.4\"/>";
      b += tx(x, 102, m.label.slice(0, 3), p.mute, 11.5, 600, "middle");
      if (m.count > 0) b += tx(x, 145, String(m.count), p.ink2, 11.5, 700, "middle");
    });
    b += "<circle class=\"mx\" cx=\"56\" cy=\"120\" r=\"7\" fill=\"" + p.green + "\" stroke=\"" + p.ink + "\" stroke-width=\"1.4\"/>";
    b += tx(56, 198, "LINE A: Calendar (" + d.totals.total + ") · LINE B: Public PRs (" + d.totals.prs + ") · LINE C: Active Streak (" + d.curStreak + "d)", p.ink2, 11.5, 600, "start");
    const css = "@keyframes trn{0%{transform:translateX(0)}100%{transform:translateX(808px)}}.mx{animation:trn 7s ease-in-out infinite alternate}";
    return { b, css };
  }},
  { id: "30", slug: "30-matrix-telemetry", tier: "Mythic", motion: true, origin: "Original", title: "Lab Telemetry Rain", desc: "Weekly monospace rain columns framing pinned live KPIs.", render: (p, d) => {
    let b = "";
    for (let i = 0; i < 42; i++) {
      const v = d.weeklyTotals[Math.floor((i / 42) * d.weeklyTotals.length)] || 0;
      const x = 36 + i * 20.5;
      const op = v === 0 ? "0.14" : Math.min(0.85, 0.25 + (v / d.weeklyMax) * 0.65).toFixed(2);
      const glyph = v > 0 ? String(v % 10) : "0";
      b += "<g class=\"mt\" style=\"animation-delay:" + ((i % 9) * 0.25).toFixed(2) + "s\">" + tx(x, 102, glyph, v === d.weeklyMax ? p.green : p.cyan, 12, 700, "middle", MONO, "opacity=\"" + op + "\"") + tx(x, 134, v > 9 ? "1" : glyph, p.indigo, 12, 600, "middle", MONO, "opacity=\"" + op + "\"") + tx(x, 166, v > 0 ? ":" : ".", p.cyan, 12, 600, "middle", MONO, "opacity=\"" + op + "\"") + "</g>";
    }
    b += "<rect x=\"210\" y=\"100\" width=\"500\" height=\"86\" rx=\"12\" fill=\"" + p.bg + "\" fill-opacity=\"0.92\" stroke=\"" + p.cyan + "\" stroke-width=\"1.4\"/>";
    b += tx(460, 128, "TELEMETRY // " + d.login.toUpperCase(), p.cyan, 12, 700, "middle");
    b += tx(460, 160, fmt(d.totals.total) + " TOTAL  ·  " + d.curStreak + "d STREAK  ·  " + d.peak.count + " PEAK", p.ink, 18, 700, "middle");
    const css = "@keyframes rain{0%{transform:translateY(-8px);opacity:0.4}50%{transform:translateY(10px);opacity:1}100%{transform:translateY(-8px);opacity:0.4}}.mt{animation:rain 3.6s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "31", slug: "31-topographic-heatmap", tier: "Mythic", motion: true, origin: "Original", title: "Isobaric Contour Field", desc: "Gaussian density contour rings mapped from real peaks.", render: (p, d) => {
    const peaks = d.days.filter((dy) => dy.count > 0).sort((a, b) => b.count - a.count).slice(0, 14);
    let b = "<rect x=\"36\" y=\"80\" width=\"848\" height=\"124\" rx=\"10\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\"/>";
    peaks.forEach((pk, idx) => {
      const cx = 62 + (pk.wi / Math.max(1, d.weeks.length - 1)) * 796;
      const cy = 96 + pk.weekday * 14.5;
      const br = 12 + Math.sqrt(pk.count / Math.max(1, d.peak.count)) * 34;
      [1, 0.65, 0.35].forEach((s, si) => {
        b += "<ellipse class=\"" + (si === 0 ? "m" : "") + "\" cx=\"" + f1(cx) + "\" cy=\"" + f1(cy) + "\" rx=\"" + f1(br * s) + "\" ry=\"" + f1(br * s * 0.56) + "\" fill=\"" + (si === 2 ? p.green : (si === 1 ? p.cyan : p.indigo)) + "\" fill-opacity=\"" + (si === 2 ? "0.45" : "0.14") + "\" stroke=\"" + (si === 0 ? p.cyan : p.green) + "\" stroke-width=\"0.9\" style=\"animation-delay:" + ((idx % 6) * 0.3).toFixed(2) + "s\"/>";
      });
    });
    b += tx(48, 198, "Top " + peaks.length + " intensity epicenters · widest ring = " + d.peak.date + " (" + d.peak.count + ")", p.ink2, 11.5, 600, "start");
    const css = "@keyframes iso{0%,100%{opacity:0.9}50%{opacity:0.35}}.m{animation:iso 4s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "32", slug: "32-hybrid-telemetry-pulse", tier: "Mythic", motion: true, origin: "Recommended #1 Hybrid", title: "AI Systems Lab Telemetry Pulse", desc: "Circuit-trace 53x7 grid + split-flap live KPI telemetry strip.", h: 292, render: (p, d) => {
    const x0 = 58, y0 = 92, st = 15.6;
    const cells = baseGridCoords(d, x0, y0, st, 12.2);
    let b = monthTicksPal(d, p, x0, st, 84) + tx(48, 102, "Sun", p.mute, 11.5, 500, "end") + tx(48, 133, "Tue", p.mute, 11.5, 500, "end") + tx(48, 164, "Thu", p.mute, 11.5, 500, "end") + tx(48, 196, "Sat", p.mute, 11.5, 500, "end");
    const hotWeeks = [];
    d.weeklyTotals.forEach((v, i) => { if (v > 0) hotWeeks.push({ i, v, x: x0 + i * st + 6, y: y0 + 6 + ((i * 3) % 7) * st }); });
    if (hotWeeks.length > 1) {
      const trace = hotWeeks.map((hw, idx) => (idx === 0 ? "M" : "L") + f1(hw.x) + "," + f1(hw.y)).join(" ");
      b += "<path d=\"" + trace + "\" fill=\"none\" stroke=\"" + p.borderHi + "\" stroke-width=\"1.2\" stroke-opacity=\"0.65\"/>";
      b += "<path class=\"ms\" d=\"" + trace + "\" fill=\"none\" stroke=\"" + p.cyan + "\" stroke-width=\"2\" stroke-dasharray=\"52 380\"/>";
    }
    cells.forEach((c) => {
      const cl = cellColor(p, c.lv);
      const isPeak = c.date === d.peak.date;
      const col = isPeak ? p.green : cl.f;
      const del = ((c.wi + c.wd) % 14) * 0.16;
      b += "<rect class=\"" + (c.lv >= 3 || isPeak ? "m" : "") + "\" x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + c.size + "\" height=\"" + c.size + "\" rx=\"3\" fill=\"" + col + "\" fill-opacity=\"" + cl.o + "\" stroke=\"" + (isPeak ? p.ink : (c.lv >= 4 ? p.cyan : p.border)) + "\" stroke-width=\"" + (isPeak ? "1.3" : "0.5") + "\" style=\"animation-delay:" + del.toFixed(2) + "s\"/>";
    });
    const kpis = [
      { l: "TOTAL YTD", v: fmt(d.totals.total), s: d.totals.restricted + " priv · " + d.totals.commits + " pub", c: p.cyan },
      { l: "STREAK", v: d.curStreak + " days", s: "longest " + d.longestStreak + " days", c: p.green },
      { l: "ACTIVE DAYS", v: String(d.activeDays), s: Math.round((d.activeDays / Math.max(1, d.days.length)) * 100) + "% of year", c: p.indigo },
      { l: "PEAK DAY", v: String(d.peak.count), s: d.peak.date, c: p.green },
      { l: "PRs / PUBLIC", v: d.totals.prs + " / " + d.totals.publicRepos, s: (d.topLangs.slice(0, 2).map((x) => x.name).join(" · ") || "Active"), c: p.cyan }
    ];
    kpis.forEach((k, i) => {
      const kx = 30 + i * 173;
      b += "<rect x=\"" + kx + "\" y=\"208\" width=\"164\" height=\"40\" rx=\"7\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>";
      b += tx(kx + 10, 224, k.l, p.mute, 11.5, 600, "start");
      b += tx(kx + 154, 224, k.v, k.c, 12.5, 700, "end");
      b += tx(kx + 10, 240, k.s, p.ink2, 11.5, 500, "start");
    });
    const css = "@keyframes hPulse{0%,100%{opacity:1}50%{opacity:0.62}}.m{animation:hPulse 3.2s ease-in-out infinite}@keyframes hTrace{0%{stroke-dashoffset:432}100%{stroke-dashoffset:0}}.ms{animation:hTrace 4.8s linear infinite}";
    return { b, css, footL: "LIVE TELEMETRY · " + d.login + " (" + d.span + ")", footR: "PURE CSS · REDUCED-MOTION SAFE · ZERO SMIL" };
  }}
];

function buildGalleryMd(d, navHeader) {
  const tiers = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];
  const tierCounts = {}; tiers.forEach((t) => { tierCounts[t] = SPECS.filter((s) => s.tier === t); });
  const lines = [];
  lines.push(navHeader.trimEnd());
  lines.push("");
  lines.push("# Contribution Visual Ladder (32 Live Specimens)");
  lines.push("");
  lines.push("Every SVG below is generated directly from live GitHub GraphQL data for **`" + d.login + "`** using the strict 13-token **AI Systems Lab v5** dark and light palettes, pure CSS keyframes (zero SMIL), `prefers-reduced-motion` fallbacks, and minimum `11.5px` typography.");
  lines.push("");
  lines.push("| Total (YTD) | Current Streak | Longest Streak | Active Days | Peak Day | Public Repos | Synced (UTC) |");
  lines.push("| :---: | :---: | :---: | :---: | :---: | :---: | :---: |");
  lines.push("| **" + fmt(d.totals.total) + "** | **" + d.curStreak + "d** | **" + d.longestStreak + "d** | **" + d.activeDays + " / " + d.days.length + "** | **" + d.peak.count + "** (`" + d.peak.date + "`) | **" + d.totals.publicRepos + "** | `" + d.fetchedAt.slice(0, 16).replace("T", " ") + "` |");
  lines.push("");
  lines.push("<p align=\"center\">");
  lines.push(tiers.map((t, i) => "  <a href=\"#tier-" + (i + 1) + "-" + t.toLowerCase() + "\"><strong>" + t + " (" + tierCounts[t].length + ")</strong></a>").join(" &nbsp;&#183;&nbsp; "));
  lines.push("</p>");
  lines.push("");
  lines.push("---");
  lines.push("");
  tiers.forEach((t, ti) => {
    lines.push("## Tier " + (ti + 1) + " " + t);
    lines.push("");
    tierCounts[t].forEach((s) => {
      const tag = s.id === "32" ? " - **Recommended Flagship (Active on README)**" : "";
      lines.push("### " + s.id + " " + s.title + tag);
      lines.push("*" + s.tier + " · " + (s.motion ? "Motion" : "Static") + " · " + s.origin + "* - " + s.desc);
      lines.push("");
      lines.push("<picture>");
      lines.push("  <source media=\"(prefers-color-scheme: dark)\" srcset=\"../assets/gallery/" + s.slug + "-dark.svg\" />");
      lines.push("  <source media=\"(prefers-color-scheme: light)\" srcset=\"../assets/gallery/" + s.slug + "-light.svg\" />");
      lines.push("  <img width=\"100%\" src=\"../assets/gallery/" + s.slug + "-dark.svg\" alt=\"" + esc(s.title) + "\" />");
      lines.push("</picture>");
      lines.push("");
    });
    lines.push("---");
    lines.push("");
  });
  lines.push("<!-- PORTFOLIO-FOOTER-START -->");
  lines.push("<p align=\"center\">");
  lines.push("  <a href=\"../docs/INDEX.md\">&larr; Docs Index</a>");
  lines.push("  &nbsp;&#183;&nbsp;");
  lines.push("  <a href=\"../README.md\"><strong>&uarr; Back to Profile</strong></a>");
  lines.push("  &nbsp;&#183;&nbsp;");
  lines.push("  <a href=\"../docs/ENGINEERING_PHILOSOPHY.md\">Engineering Philosophy &rarr;</a>");
  lines.push("</p>");
  lines.push("<!-- PORTFOLIO-FOOTER-END -->");
  return lines.join("\n") + "\n";
}

function readNavHeader() {
  if (fs.existsSync(INDEX_MD)) {
    const txt = fs.readFileSync(INDEX_MD, "utf8");
    const sTag = "<!-- PORTFOLIO-NAV-START -->";
    const eTag = "<!-- PORTFOLIO-NAV-END -->";
    const sIdx = txt.indexOf(sTag);
    if (sIdx >= 0) {
      const eIdx = txt.indexOf(eTag, sIdx);
      if (eIdx >= 0) return txt.slice(sIdx, eIdx + eTag.length);
      const pIdx = txt.indexOf("</p>", sIdx);
      if (pIdx >= 0) return txt.slice(sIdx, pIdx + 4);
    }
  }
  return [
    "<!-- PORTFOLIO-NAV-START -->",
    "<picture>",
    "  <source media=\"(prefers-color-scheme: dark)\" srcset=\"../assets/doc-header-dark.svg\" />",
    "  <source media=\"(prefers-color-scheme: light)\" srcset=\"../assets/doc-header-light.svg\" />",
    "  <img width=\"100%\" src=\"../assets/doc-header-dark.svg\" alt=\"Kevin Rey Lapiz Engineering Archive\" />",
    "</picture>",
    "<p align=\"center\"><a href=\"../README.md\"><strong>&larr; Profile</strong></a> &nbsp;&#183;&nbsp; <a href=\"../docs/INDEX.md\">Docs Index</a></p>"
  ].join("\n");
}

async function main() {
  fs.mkdirSync(path.dirname(DATA_PATH), { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  let data = await fetchLiveData();

  if ((args.has("--fetch-env") || args.has("--fetch-gh")) && fs.existsSync(DATA_PATH)) {
    const prev = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
    if (data.totals.restricted === 0 && prev.totals.restricted > 0 && data.totals.total < prev.totals.total) {
      console.log("KEEP_SNAPSHOT: fetched token lacks restricted visibility (" + data.totals.total + " < " + prev.totals.total + "). Reusing existing data/contributions.json.");
      data = prev;
    }
  }

  if (args.has("--fetch-env") || args.has("--fetch-gh")) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
  }

  const d = derive(data);
  let count = 0;
  for (const spec of SPECS) {
    for (const mode of ["dark", "light"]) {
      const res = spec.render(PAL[mode], d);
      const svg = svgWrap(spec, PAL[mode], d, res.b, res.css || "", spec.h || 260, res.footL || "", res.footR || "");
      fs.writeFileSync(path.join(OUT_DIR, spec.slug + "-" + mode + ".svg"), svg, "utf8");
      count++;
    }
  }

  fs.writeFileSync(GALLERY_MD, buildGalleryMd(d, readNavHeader()), "utf8");
  console.log("GALLERY: OK | specs=" + SPECS.length + " | svgs=" + count + " | total=" + d.totals.total + " | streak=" + d.curStreak + "d | peak=" + d.peak.count + " (" + d.peak.date + ")");
}

main().catch((err) => { console.error("GALLERY ERROR:", err.message || err); process.exit(1); });
