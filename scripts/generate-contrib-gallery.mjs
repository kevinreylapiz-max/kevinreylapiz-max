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

  const lvCounts = [0, 0, 0, 0, 0];
  let activeDays = 0, run = 0, longestStreak = 0, runStart = 0;
  let peak = { date: "", count: 0, wi: 0, weekday: 0, idx: 0 };
  const streakRuns = [];
  days.forEach((d, idx) => {
    const lv = level(d.count);
    lvCounts[lv]++;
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
    const mm = Number(key.slice(5, 7));
    const yy = key.slice(2, 4);
    const cur = mMap.get(key) || { key, mm, yy, label: mNames[mm - 1] + " " + yy, short: mNames[mm - 1], count: 0, days: 0, active: 0 };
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
    weeks, days, level, lvCounts, q1, q2, q3,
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
  if (tier === "Foundations") return p.mute;
  if (tier === "Telemetry") return p.cyan;
  if (tier === "Analytical") return p.indigo;
  if (tier === "Flagships") return p.green;
  return p.cyan;
}

function gridMetrics(d, x0 = 58, maxW = 830, y0 = 92) {
  const cols = Math.max(52, d.weeks.length);
  const step = Math.min(15.6, maxW / cols);
  const size = Math.max(9.5, Math.min(12.2, step - 3.2));
  return { x0, y0, step, size, right: x0 + (d.weeks.length - 1) * step + size };
}

function baseGridCoords(d, gm) {
  const out = [];
  d.weeks.forEach((w, wi) => w.days.forEach((dy) => {
    out.push({ x: gm.x0 + wi * gm.step, y: gm.y0 + dy.weekday * gm.step, wi, wd: dy.weekday, count: dy.count, date: dy.date, lv: d.level(dy.count), size: gm.size });
  }));
  return out;
}

function monthTicksPal(d, p, x0, step, y) {
  const mShort = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  let lastM = "", lastWi = -10; const parts = [];
  d.weeks.forEach((w, wi) => {
    if (!w.days.length) return;
    const m = w.days[0].date.slice(5, 7);
    if (m !== lastM) {
      if ((wi === 0 || wi - lastWi >= 3) && wi < d.weeks.length - 2) {
        parts.push(tx(x0 + wi * step, y, mShort[Number(m) - 1], p.mute, 11.5, 500, "start", MONO));
        lastWi = wi;
      }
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

function buildOrthogonalTrace(pts) {
  if (!pts.length) return "";
  let s = "M" + f1(pts[0].x) + "," + f1(pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const mx = (a.x + b.x) / 2;
    s += " L" + f1(mx) + "," + f1(a.y) + " L" + f1(mx) + "," + f1(b.y) + " L" + f1(b.x) + "," + f1(b.y);
  }
  return s;
}

function safeLangLabel(topLangs) {
  if (!topLangs || !topLangs.length) return "Active";
  const abbr = { TypeScript: "TS", JavaScript: "JS", PowerShell: "PS1", Markdown: "MD", Python: "Py", Kotlin: "Kt", ObjectiveC: "ObjC", "C++": "C++", "C#": "C#" };
  const names = topLangs.slice(0, 2).map((x) => x.name);
  const full = names.join(" · ");
  if (full.length <= 19) return full;
  const short = names.map((n) => abbr[n] || n.slice(0, 7)).join(" · ");
  if (short.length <= 19) return short;
  return names[0].slice(0, 19);
}

function svgWrap(spec, p, d, body, css = "", h = 260, footL = "", footR = "") {
  const W = 920;
  const clipId = "clip-" + spec.id;
  const hasMotion = css.includes("@keyframes");
  const reduced = hasMotion ? "@media (prefers-reduced-motion: reduce){.m,.ms{animation:none!important;stroke-dashoffset:0!important;opacity:1!important}}" : "";
  const styleBlock = (css || reduced) ? ("<style>" + css + reduced + "</style>") : "";
  const accent = tierAccent(p, spec.tier);
  const pillTxt = spec.tier.toUpperCase() + "  ·  " + (spec.motion ? "MOTION" : "STATIC");
  const pillW = Math.max(138, pillTxt.length * 7.6 + 22);
  const fl = footL || (d.login + " · " + d.span);
  const fr = footR || (fmt(d.totals.total) + " total · " + d.curStreak + "d streak · peak " + d.peak.count);
  const out = [
    "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 " + W + " " + h + "\" width=\"" + W + "\" height=\"" + h + "\" role=\"img\" aria-label=\"" + esc(spec.title + " - " + spec.desc) + "\">",
    styleBlock,
    "<defs><clipPath id=\"" + clipId + "\"><rect x=\"28\" y=\"66\" width=\"864\" height=\"" + (h - 104) + "\" rx=\"4\"/></clipPath></defs>",
    "<rect x=\"1\" y=\"1\" width=\"" + (W - 2) + "\" height=\"" + (h - 2) + "\" rx=\"14\" fill=\"" + p.bg + "\" stroke=\"" + p.border + "\" stroke-width=\"1.5\"/>",
    "<rect x=\"14\" y=\"12\" width=\"" + (W - 28) + "\" height=\"" + (h - 24) + "\" rx=\"10\" fill=\"" + p.panel + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>",
    tx(30, 36, spec.id + " · " + spec.title, p.ink, 14.5, 700, "start", SANS),
    tx(30, 54, spec.origin + " — " + spec.desc, p.mute, 11.5, 500, "start", SANS),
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

const SPECS = [
  { id: "01", slug: "01-signal-heatmap", tier: "Foundations", motion: false, origin: "Native Baseline", title: "AI Lab Signal Heatmap", desc: "Dynamic 52-54 week calendar mapped to strict v5 luminance buckets.", render: (p, d) => {
    const gm = gridMetrics(d, 58, 830, 92);
    const cells = baseGridCoords(d, gm);
    let b = monthTicksPal(d, p, gm.x0, gm.step, 84) + tx(48, 102, "Sun", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 2, "Tue", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 4, "Thu", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 6, "Sat", p.mute, 11.5, 500, "end");
    b += "<g clip-path=\"url(#clip-01)\">";
    cells.forEach((c) => { const cl = cellColor(p, c.lv); b += "<rect x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + f1(c.size) + "\" height=\"" + f1(c.size) + "\" rx=\"3\" fill=\"" + cl.f + "\" fill-opacity=\"" + cl.o + "\" stroke=\"" + (c.date === d.peak.date ? p.green : p.border) + "\" stroke-width=\"" + (c.date === d.peak.date ? "1.6" : "0.5") + "\"/>"; });
    b += "</g>" + tx(58, 214, "Adaptive cutoffs: q1=" + d.q1 + " · q2=" + d.q2 + " · q3=" + d.q3 + " · green border = peak (" + d.peak.date + ")", p.mute, 11.5, 500, "start");
    b += renderGridLegend(p, 728, 204);
    return { b, css: "" };
  }},
  { id: "02", slug: "02-minimal-dot-matrix", tier: "Foundations", motion: false, origin: "Precision Blueprint", title: "Precision Dot Matrix", desc: "Sqrt-scaled circles aligned identically to calendar month ticks.", render: (p, d) => {
    const gm = gridMetrics(d, 58, 830, 92);
    const cells = baseGridCoords(d, gm);
    let b = monthTicksPal(d, p, gm.x0, gm.step, 84) + tx(48, 102, "Sun", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 3, "Wed", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 6, "Sat", p.mute, 11.5, 500, "end");
    b += "<g clip-path=\"url(#clip-02)\">";
    cells.forEach((c) => {
      const maxR = Math.min(6.0, gm.size * 0.49);
      const r = c.count === 0 ? 1.6 : Math.min(maxR, 2.2 + Math.sqrt(c.count / Math.max(1, d.peak.count)) * (maxR - 2.0));
      const fl = c.date === d.peak.date ? p.green : (c.count === 0 ? p.borderHi : (c.lv >= 3 ? p.cyan : p.indigo));
      b += "<circle cx=\"" + f1(c.x + gm.size / 2) + "\" cy=\"" + f1(c.y + gm.size / 2) + "\" r=\"" + f1(r) + "\" fill=\"" + fl + "\" fill-opacity=\"" + (c.count === 0 ? "0.45" : "0.94") + "\"/>";
    });
    b += "</g>" + tx(58, 214, "Radius scales with sqrt(daily count) · Aligned to exact column center · Peak: " + d.peak.date, p.mute, 11.5, 500, "start");
    return { b, css: "" };
  }},
  { id: "03", slug: "03-binary-ledger", tier: "Foundations", motion: false, origin: "Continuity Ledger", title: "Binary Commit Barcode", desc: "Daily continuity strip with month markers and clean bar spacing.", render: (p, d) => {
    const x0 = 36, cw = 848, bw = cw / Math.max(1, d.days.length);
    const barW = Math.max(1.2, bw - 0.55);
    let b = "<rect x=\"36\" y=\"92\" width=\"848\" height=\"82\" rx=\"5\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>";
    b += "<g clip-path=\"url(#clip-03)\">";
    d.days.forEach((dy, i) => {
      const lv = d.level(dy.count);
      if (lv === 0) return;
      const hh = 22 + lv * 13;
      const fl = dy.date === d.peak.date ? p.green : (lv >= 3 ? p.cyan : p.indigo);
      b += "<rect x=\"" + f1(x0 + i * bw + 0.25) + "\" y=\"" + f1(172 - hh) + "\" width=\"" + f1(barW) + "\" height=\"" + hh + "\" fill=\"" + fl + "\" fill-opacity=\"" + (0.48 + lv * 0.13).toFixed(2) + "\"/>";
    });
    b += "</g>" + monthTicksPal(d, p, x0, cw / Math.max(1, d.weeks.length), 192);
    const density = ((d.activeDays / Math.max(1, d.days.length)) * 100).toFixed(1);
    b += tx(36, 214, "ACTIVE DAYS: " + d.activeDays + " / " + d.days.length + " (" + density + "%)", p.ink2, 11.5, 700, "start");
    b += tx(884, 214, "CURRENT: " + d.curStreak + "d · LONGEST: " + d.longestStreak + "d", p.cyan, 11.5, 700, "end");
    return { b, css: "" };
  }},
  { id: "04", slug: "04-monthly-pill-ribbon", tier: "Foundations", motion: false, origin: "Aggregate View", title: "Monthly Aggregate Ribbon", desc: "13 capsule gauges strictly clamped with unique month labels.", render: (p, d) => {
    const ms = d.monthlyTotals.slice(-13);
    const mx = Math.max(1, ...ms.map((m) => m.count));
    const gap = 8, cw = (856 - gap * Math.max(0, ms.length - 1)) / Math.max(1, ms.length);
    const capY = 90, capH = 92, pad = 4, innerMax = capH - pad * 2;
    let b = "<g clip-path=\"url(#clip-04)\">";
    ms.forEach((m, i) => {
      const x = 32 + i * (cw + gap);
      const fh = m.count === 0 ? 4 : Math.max(8, Math.min(innerMax, (m.count / mx) * innerMax));
      const fl = m.count === mx ? p.green : (m.count > 0 ? p.cyan : p.border);
      const lbl = (i === 0 || i === ms.length - 1 || m.mm === 1) ? (m.short + String.fromCharCode(39) + m.yy) : m.short;
      b += "<rect x=\"" + f1(x) + "\" y=\"" + capY + "\" width=\"" + f1(cw) + "\" height=\"" + capH + "\" rx=\"10\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>";
      b += "<rect x=\"" + f1(x + pad) + "\" y=\"" + f1(capY + capH - pad - fh) + "\" width=\"" + f1(cw - pad * 2) + "\" height=\"" + f1(fh) + "\" rx=\"7\" fill=\"" + fl + "\" fill-opacity=\"" + (m.count === 0 ? "0.22" : "0.88") + "\"/>";
      b += tx(x + cw / 2, 206, lbl, p.mute, 11.5, 600, "middle");
      b += tx(x + cw / 2, 82, fmt(m.count), m.count === mx ? p.green : p.ink2, 11.5, 700, "middle");
    });
    b += "</g>";
    return { b, css: "" };
  }},
  { id: "05", slug: "05-weekday-cadence", tier: "Telemetry", motion: false, origin: "Analytical Telemetry", title: "Weekday Cadence Bars", desc: "Output distribution across days of the week with share & active days.", render: (p, d) => {
    const names = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    const mx = Math.max(1, ...d.weekdayTotals);
    let b = "<g clip-path=\"url(#clip-05)\">";
    names.forEach((nm, i) => {
      const y = 78 + i * 20.5;
      const val = d.weekdayTotals[i];
      const w = Math.max(3, (val / mx) * 520);
      const share = d.totals.total ? ((val / d.totals.total) * 100).toFixed(1) : "0.0";
      const fl = val === mx ? p.green : (i === 0 || i === 6 ? p.indigo : p.cyan);
      b += tx(70, y + 12, nm, p.ink2, 11.5, 700, "end");
      b += "<rect x=\"84\" y=\"" + f1(y) + "\" width=\"520\" height=\"14\" rx=\"4\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"0.8\"/>";
      b += "<rect x=\"84\" y=\"" + f1(y) + "\" width=\"" + f1(w) + "\" height=\"14\" rx=\"4\" fill=\"" + fl + "\" fill-opacity=\"0.88\"/>";
      b += tx(618, y + 12, fmt(val) + " (" + share + "%) · " + d.weekdayActive[i] + "d active", p.ink2, 11.5, 600, "start");
    });
    b += "</g>";
    return { b, css: "" };
  }},
  { id: "06", slug: "06-cumulative-curve", tier: "Telemetry", motion: false, origin: "Analytical Telemetry", title: "YTD Cumulative Growth Curve", desc: "Running contribution total across every week in the rolling window.", render: (p, d) => {
    const x0 = 60, y0 = 196, cw = 820, ch = 100;
    const mx = Math.max(1, d.cumWeekly[d.cumWeekly.length - 1] || 1);
    const pts = d.cumWeekly.map((v, i) => [x0 + (i / Math.max(1, d.cumWeekly.length - 1)) * cw, y0 - (v / mx) * ch]);
    const lineD = pts.map((pt, i) => (i === 0 ? "M" : "L") + f1(pt[0]) + "," + f1(pt[1])).join(" ");
    const areaD = lineD + " L" + f1(x0 + cw) + "," + y0 + " L" + x0 + "," + y0 + " Z";
    let b = "<defs><linearGradient id=\"s06g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"" + p.cyan + "\" stop-opacity=\"0.38\"/><stop offset=\"100%\" stop-color=\"" + p.cyan + "\" stop-opacity=\"0.03\"/></linearGradient></defs>";
    b += "<g clip-path=\"url(#clip-06)\">";
    for (let g = 0; g <= 3; g++) { const gy = y0 - (g / 3) * ch; b += "<line x1=\"" + x0 + "\" y1=\"" + f1(gy) + "\" x2=\"" + (x0 + cw) + "\" y2=\"" + f1(gy) + "\" stroke=\"" + p.grid + "\" stroke-width=\"1\"/>" + tx(x0 - 8, gy + 4, fmt(Math.round((mx * g) / 3)), p.mute, 11.5, 500, "end"); }
    b += "<path d=\"" + areaD + "\" fill=\"url(#s06g)\"/><path d=\"" + lineD + "\" fill=\"none\" stroke=\"" + p.cyan + "\" stroke-width=\"2.6\"/>";
    const last = pts[pts.length - 1];
    b += "<circle cx=\"" + f1(last[0]) + "\" cy=\"" + f1(last[1]) + "\" r=\"5\" fill=\"" + p.green + "\" stroke=\"" + p.panel + "\" stroke-width=\"1.8\"/>";
    b += tx(last[0], last[1] - 13, fmt(mx) + " YTD", p.green, 12, 700, "end");
    b += monthTicksPal(d, p, x0, cw / Math.max(1, d.weeks.length), 214) + "</g>";
    return { b, css: "" };
  }},
  { id: "07", slug: "07-contribution-mix", tier: "Telemetry", motion: false, origin: "Client Trust Breakdown", title: "Contribution Mix Telemetry", desc: "True-proportion breakdown of private, commit, PR, repo, and issue activity.", render: (p, d) => {
    const items = [
      { k: "Private", v: d.totals.restricted, c: p.cyan },
      { k: "Commits", v: d.totals.commits, c: p.indigo },
      { k: "Pull Requests", v: d.totals.prs, c: p.green },
      { k: "Repos Created", v: d.totals.reposCreated, c: p.ink2 },
      { k: "Issues", v: d.totals.issues, c: p.mute }
    ];
    const sum = Math.max(1, items.reduce((s, it) => s + it.v, 0));
    const barW = 852;
    const segs = items.map((it) => ({ ...it, w: (it.v / sum) * barW }));
    let stolen = 0, maxIdx = 0;
    segs.forEach((sg, idx) => {
      if (sg.w > segs[maxIdx].w) maxIdx = idx;
      if (sg.v > 0 && sg.w < 3) { stolen += (3 - sg.w); sg.w = 3; }
    });
    if (stolen > 0 && segs[maxIdx].w > stolen + 3) segs[maxIdx].w -= stolen;
    let cx = 34, b = "<g clip-path=\"url(#clip-07)\"><rect x=\"34\" y=\"88\" width=\"852\" height=\"34\" rx=\"5\" fill=\"" + p.grid + "\"/>";
    segs.forEach((sg) => {
      if (sg.w <= 0) return;
      const sw = Math.min(sg.w, 886 - cx);
      if (sw > 0) { b += "<rect x=\"" + f1(cx) + "\" y=\"88\" width=\"" + f1(sw) + "\" height=\"34\" rx=\"2\" fill=\"" + sg.c + "\" fill-opacity=\"0.92\"/>"; cx += sw; }
    });
    const cw = 164, gap = 8;
    items.forEach((it, i) => {
      const x = 34 + i * (cw + gap);
      const pct = ((it.v / sum) * 100).toFixed(1);
      b += "<rect x=\"" + x + "\" y=\"138\" width=\"" + cw + "\" height=\"68\" rx=\"8\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>";
      b += "<rect x=\"" + (x + 12) + "\" y=\"150\" width=\"10\" height=\"10\" rx=\"2\" fill=\"" + it.c + "\"/>";
      b += tx(x + 28, 159, it.k, p.mute, 11.5, 500, "start");
      b += tx(x + 12, 188, fmt(it.v), p.ink, 19, 700, "start");
      b += tx(x + cw - 12, 188, pct + "%", it.c, 11.5, 700, "end");
    });
    b += "</g>";
    return { b, css: "" };
  }},
  { id: "08", slug: "08-weekly-velocity", tier: "Telemetry", motion: false, origin: "Analytical Telemetry", title: "53-Week Velocity Histogram", desc: "Weekly bar chart with 4-week rolling average and non-overlapping legend.", render: (p, d) => {
    const x0 = 56, y0 = 194, cw = 830, ch = 98;
    const step = cw / Math.max(1, d.weeklyTotals.length);
    let b = "<g clip-path=\"url(#clip-08)\">";
    b += "<rect x=\"648\" y=\"71\" width=\"16\" height=\"3\" rx=\"1.5\" fill=\"" + p.indigo + "\"/>";
    b += tx(670, 77, "4-week rolling avg", p.indigo, 11.5, 600, "start");
    b += "<rect x=\"816\" y=\"70\" width=\"10\" height=\"8\" rx=\"2\" fill=\"" + p.green + "\"/>";
    b += tx(832, 77, "Peak wk", p.green, 11.5, 600, "start");
    b += "<line x1=\"" + x0 + "\" y1=\"" + y0 + "\" x2=\"" + (x0 + cw) + "\" y2=\"" + y0 + "\" stroke=\"" + p.border + "\"/>";
    b += "<line x1=\"" + x0 + "\" y1=\"" + (y0 - ch) + "\" x2=\"" + (x0 + cw) + "\" y2=\"" + (y0 - ch) + "\" stroke=\"" + p.grid + "\"/>";
    b += tx(x0 - 8, y0 - ch + 5, String(d.weeklyMax), p.mute, 11.5, 500, "end") + tx(x0 - 8, y0 + 4, "0", p.mute, 11.5, 500, "end");
    d.weeklyTotals.forEach((v, i) => {
      const bh = v === 0 ? 2 : Math.max(4, (v / d.weeklyMax) * ch);
      b += "<rect x=\"" + f1(x0 + i * step + 1) + "\" y=\"" + f1(y0 - bh) + "\" width=\"" + f1(Math.max(4, step - 3)) + "\" height=\"" + f1(bh) + "\" rx=\"2\" fill=\"" + (v === d.weeklyMax ? p.green : p.cyan) + "\" fill-opacity=\"" + (v === 0 ? "0.25" : "0.74") + "\"/>";
    });
    const rPts = d.rolling4.map((v, i) => (i === 0 ? "M" : "L") + f1(x0 + i * step + step / 2) + "," + f1(y0 - (v / d.weeklyMax) * ch)).join(" ");
    b += "<path d=\"" + rPts + "\" fill=\"none\" stroke=\"" + p.indigo + "\" stroke-width=\"2.4\"/>";
    b += monthTicksPal(d, p, x0, step, 212) + "</g>";
    return { b, css: "" };
  }},
  { id: "09", slug: "09-streak-timeline", tier: "Analytical", motion: false, origin: "Cadence History", title: "Streak & Spike Timeline", desc: "Chronological continuous coding runs with clamped peak & month axis.", render: (p, d) => {
    const x0 = 40, cw = 840, totalD = Math.max(1, d.days.length - 1);
    const maxRuns = d.streakRuns.filter((sr) => sr.len === d.longestStreak);
    const labelRun = maxRuns.length ? maxRuns[maxRuns.length - 1] : null;
    let b = "<g clip-path=\"url(#clip-09)\"><line x1=\"" + x0 + "\" y1=\"138\" x2=\"" + (x0 + cw) + "\" y2=\"138\" stroke=\"" + p.borderHi + "\" stroke-width=\"2\"/>";
    d.streakRuns.forEach((sr) => {
      const sx = x0 + (sr.sIdx / totalD) * cw;
      const ex = x0 + (sr.eIdx / totalD) * cw;
      const isMax = sr.len === d.longestStreak;
      b += "<rect x=\"" + f1(sx) + "\" y=\"" + (isMax ? 116 : 128) + "\" width=\"" + f1(Math.max(4, ex - sx)) + "\" height=\"" + (isMax ? 44 : 20) + "\" rx=\"6\" fill=\"" + (isMax ? p.green : p.cyan) + "\" fill-opacity=\"" + (isMax ? "0.95" : "0.65") + "\"/>";
    });
    if (labelRun) {
      const lx = Math.max(110, Math.min(810, x0 + ((labelRun.sIdx + labelRun.eIdx) / 2 / totalD) * cw));
      const tieNote = maxRuns.length > 1 ? " (x" + maxRuns.length + ")" : "";
      b += tx(lx, 106, "LONGEST: " + labelRun.len + "d" + tieNote, p.green, 11.5, 700, "middle");
    }
    const px = x0 + (d.peak.idx / totalD) * cw;
    b += "<line x1=\"" + f1(px) + "\" y1=\"86\" x2=\"" + f1(px) + "\" y2=\"174\" stroke=\"" + p.indigo + "\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/>";
    const pAnchor = px < 220 ? "start" : (px > 700 ? "end" : "middle");
    const pTx = px < 220 ? Math.max(44, px + 6) : (px > 700 ? Math.min(876, px - 6) : px);
    b += tx(pTx, 189, "PEAK " + d.peak.count + " (" + d.peak.date + ")", p.indigo, 11.5, 700, pAnchor);
    b += monthTicksPal(d, p, x0, cw / Math.max(1, d.weeks.length), 213) + "</g>";
    return { b, css: "" };
  }},
  { id: "10", slug: "10-topographic-ridgeline", tier: "Analytical", motion: false, origin: "Elevation View", title: "Topographic Ridgeline", desc: "Clean static terrain profile of daily intensity across the last 8 months.", render: (p, d) => {
    const ms = d.monthlyTotals.slice(-8);
    const mx = Math.max(1, d.peak.count);
    let b = "<g clip-path=\"url(#clip-10)\">";
    ms.forEach((m, mi) => {
      const by = 114 + mi * 12;
      const mDays = d.days.filter((dy) => dy.date.startsWith(m.key));
      const pts = mDays.map((dy, di) => [120 + (di / Math.max(1, mDays.length - 1)) * 740, by - Math.sqrt(dy.count / mx) * 32]);
      if (pts.length < 2) return;
      const pathD = "M120," + by + " " + pts.map((pt) => "L" + f1(pt[0]) + "," + f1(pt[1])).join(" ") + " L860," + by + " Z";
      b += "<path d=\"" + pathD + "\" fill=\"" + p.panel + "\" stroke=\"" + (mi === ms.length - 1 ? p.green : p.cyan) + "\" stroke-width=\"1.6\" fill-opacity=\"0.88\"/>";
      b += tx(108, by + 3, m.label, p.mute, 11.5, 600, "end");
    });
    b += tx(860, 82, "Last 8 Months · Sqrt Daily Intensity", p.indigo, 11.5, 700, "end") + "</g>";
    return { b, css: "" };
  }},
  { id: "11", slug: "11-kpi-telemetry-board", tier: "Analytical", motion: true, origin: "Systems Monitor", title: "KPI Telemetry Status Board", desc: "Clean live metrics cards with crisp separators and subtle status pulse.", render: (p, d) => {
    const cards = [
      { lbl: "TOTAL YTD", val: fmt(d.totals.total), sub: "contributions", c: p.cyan },
      { lbl: "STREAK", val: d.curStreak + "d", sub: "max " + d.longestStreak + "d", c: p.green },
      { lbl: "ACTIVE", val: String(d.activeDays), sub: "of " + d.days.length + " days", c: p.indigo },
      { lbl: "PEAK DAY", val: String(d.peak.count), sub: d.peak.date.slice(5), c: p.cyan },
      { lbl: "PRs / PUBLIC", val: d.totals.prs + " / " + d.totals.publicRepos, sub: d.totals.stars + " stars", c: p.green }
    ];
    let b = "<g clip-path=\"url(#clip-11)\">";
    cards.forEach((cd, i) => {
      const x = 34 + i * 172;
      b += "<rect x=\"" + x + "\" y=\"88\" width=\"164\" height=\"114\" rx=\"10\" fill=\"" + p.card + "\" stroke=\"" + p.borderHi + "\" stroke-width=\"1.1\"/>";
      b += "<rect x=\"" + x + "\" y=\"88\" width=\"164\" height=\"4\" rx=\"2\" fill=\"" + cd.c + "\" fill-opacity=\"0.85\"/>";
      b += "<circle class=\"m\" cx=\"" + (x + 148) + "\" cy=\"108\" r=\"3.5\" fill=\"" + cd.c + "\" style=\"animation-delay:" + (i * 0.3).toFixed(2) + "s\"/>";
      b += tx(x + 14, 112, cd.lbl, p.mute, 11.5, 700, "start");
      b += tx(x + 82, 152, cd.val, cd.c, 26, 700, "middle");
      b += "<line x1=\"" + (x + 14) + "\" y1=\"168\" x2=\"" + (x + 150) + "\" y2=\"168\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>";
      b += tx(x + 82, 188, cd.sub, p.ink2, 11.5, 500, "middle");
    });
    b += "</g>";
    const css = "@keyframes led{0%,100%{opacity:1}50%{opacity:0.25}}.m{animation:led 2.6s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "12", slug: "12-oscilloscope-trace", tier: "Analytical", motion: true, origin: "Lab Instrument", title: "Lab Oscilloscope Trace", desc: "Single normalized pathLength sweep over a real daily CRT graticule.", render: (p, d) => {
    const x0 = 56, yBase = 192, cw = 824, ch = 98;
    const pk = Math.max(1, d.peak.count);
    let b = "<g clip-path=\"url(#clip-12)\"><rect x=\"" + x0 + "\" y=\"" + (yBase - ch) + "\" width=\"" + cw + "\" height=\"" + ch + "\" rx=\"4\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\"/>";
    for (let gx = x0 + 103; gx < x0 + cw; gx += 103) b += "<line x1=\"" + gx + "\" y1=\"" + (yBase - ch) + "\" x2=\"" + gx + "\" y2=\"" + yBase + "\" stroke=\"" + p.grid + "\" stroke-width=\"1\"/>";
    for (let g = 1; g <= 2; g++) { const gy = yBase - (g / 3) * ch; b += "<line x1=\"" + x0 + "\" y1=\"" + f1(gy) + "\" x2=\"" + (x0 + cw) + "\" y2=\"" + f1(gy) + "\" stroke=\"" + p.grid + "\" stroke-width=\"1\"/>"; }
    b += tx(x0 - 8, yBase - ch + 5, String(pk), p.mute, 11.5, 500, "end") + tx(x0 - 8, yBase - ch / 2 + 4, String(Math.round(pk / 4)), p.mute, 11.5, 500, "end") + tx(x0 - 8, yBase + 4, "0", p.mute, 11.5, 500, "end");
    const pts = d.days.map((dy, i) => (i === 0 ? "M" : "L") + f1(x0 + (i / Math.max(1, d.days.length - 1)) * cw) + "," + f1(yBase - Math.sqrt(dy.count / pk) * (ch - 6))).join(" ");
    b += "<path d=\"" + pts + "\" fill=\"none\" stroke=\"" + p.borderHi + "\" stroke-width=\"1.4\"/>";
    b += "<path class=\"ms\" pathLength=\"100\" d=\"" + pts + "\" fill=\"none\" stroke=\"" + p.green + "\" stroke-width=\"2.3\" stroke-dasharray=\"18 82\" stroke-linecap=\"round\"/>";
    b += tx(x0, 81, "SQRT SCALE · " + d.days.length + " DAYS", p.mute, 11.5, 600, "start");
    b += tx(x0 + cw, 81, "CH1: " + fmt(d.totals.total) + " / yr · PEAK " + pk + " (" + d.peak.date + ")", p.green, 11.5, 700, "end");
    b += monthTicksPal(d, p, x0, cw / Math.max(1, d.weeks.length), 211) + "</g>";
    const css = "@keyframes ecg{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}.ms{animation:ecg 5.5s linear infinite}";
    return { b, css };
  }},
  { id: "13", slug: "13-isometric-skyline", tier: "Flagships", motion: true, origin: "3D Projection", title: "Centered Isometric Skyline", desc: "Gap-free centered 27x7 oblique extrusion with clamped peaks & glow caps.", render: (p, d) => {
    const cols = Math.ceil(d.weeks.length / 2);
    const ox = 186, oy = 160, ux = 23, vx = -10, vy = 6.2, utx = 19.5, vtx = -8.5, vty = 4.8;
    let maxCnt = 1;
    for (let c = 0; c < cols; c++) for (let r = 0; r < 7; r++) {
      const a = d.weeks[c * 2] && d.weeks[c * 2].days[r] ? d.weeks[c * 2].days[r].count : 0;
      const z = d.weeks[c * 2 + 1] && d.weeks[c * 2 + 1].days[r] ? d.weeks[c * 2 + 1].days[r].count : 0;
      if (a + z > maxCnt) maxCnt = a + z;
    }
    let b = "<g clip-path=\"url(#clip-13)\">";
    b += tx(36, 81, "27x7 bi-weekly blocks · height ~ sqrt(volume) · max capped clear of header", p.mute, 11.5, 500, "start");
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < cols; c++) {
        const a = d.weeks[c * 2] && d.weeks[c * 2].days[r] ? d.weeks[c * 2].days[r].count : 0;
        const z = d.weeks[c * 2 + 1] && d.weeks[c * 2 + 1].days[r] ? d.weeks[c * 2 + 1].days[r].count : 0;
        const cnt = a + z;
        const ht = cnt === 0 ? 3 : Math.min(60, 7 + Math.sqrt(cnt / maxCnt) * 53);
        const bx = ox + c * ux + r * vx, by = oy + r * vy;
        const p0x = bx, p0y = by, p1x = bx + utx, p1y = by, p2x = bx + utx + vtx, p2y = by + vty, p3x = bx + vtx, p3y = by + vty;
        const topCol = cnt === 0 ? p.grid : (ht > 38 ? p.green : (ht > 20 ? p.cyan : p.indigo));
        const pulseCls = ht > 38 ? " class=\"m\"" : "";
        b += "<polygon points=\"" + f1(p3x) + "," + f1(p3y - ht) + " " + f1(p2x) + "," + f1(p2y - ht) + " " + f1(p2x) + "," + f1(p2y) + " " + f1(p3x) + "," + f1(p3y) + "\" fill=\"" + p.card + "\" stroke=\"" + p.bg + "\" stroke-width=\"0.4\"/>";
        b += "<polygon points=\"" + f1(p1x) + "," + f1(p1y - ht) + " " + f1(p2x) + "," + f1(p2y - ht) + " " + f1(p2x) + "," + f1(p2y) + " " + f1(p1x) + "," + f1(p1y) + "\" fill=\"" + p.border + "\" stroke=\"" + p.bg + "\" stroke-width=\"0.4\"/>";
        b += "<polygon" + pulseCls + " points=\"" + f1(p0x) + "," + f1(p0y - ht) + " " + f1(p1x) + "," + f1(p1y - ht) + " " + f1(p2x) + "," + f1(p2y - ht) + " " + f1(p3x) + "," + f1(p3y - ht) + "\" fill=\"" + topCol + "\" stroke=\"" + p.bg + "\" stroke-width=\"0.4\"/>";
      }
    }
    b += "</g>";
    const css = "@keyframes cap{0%,100%{opacity:1}50%{opacity:0.55}}.m{animation:cap 3s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "14", slug: "14-pcb-circuit-trace", tier: "Flagships", motion: true, origin: "Hardware Aesthetic", title: "PCB Circuit Signal Trace", desc: "Orthogonal Manhattan bus routed ON TOP of each week peak cell.", render: (p, d) => {
    const gm = gridMetrics(d, 58, 830, 92);
    const cells = baseGridCoords(d, gm);
    let b = monthTicksPal(d, p, gm.x0, gm.step, 84) + tx(48, 102, "Sun", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 3, "Wed", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 6, "Sat", p.mute, 11.5, 500, "end");
    b += "<g clip-path=\"url(#clip-14)\">";
    cells.forEach((c) => { const cl = cellColor(p, c.lv); b += "<rect x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + f1(c.size) + "\" height=\"" + f1(c.size) + "\" rx=\"2.5\" fill=\"" + cl.f + "\" fill-opacity=\"" + (c.lv === 0 ? "0.7" : "0.86") + "\" stroke=\"" + (c.date === d.peak.date ? p.green : p.border) + "\" stroke-width=\"0.6\"/>"; });
    const nodes = [];
    d.weeks.forEach((w, wi) => {
      let best = null;
      w.days.forEach((dy) => { if (dy.count > 0 && (!best || dy.count > best.count)) best = dy; });
      if (best) nodes.push({ x: gm.x0 + wi * gm.step + gm.size / 2, y: gm.y0 + best.weekday * gm.step + gm.size / 2, count: best.count, date: best.date });
    });
    if (nodes.length > 1) {
      const tr = buildOrthogonalTrace(nodes);
      b += "<path d=\"" + tr + "\" fill=\"none\" stroke=\"" + p.bg + "\" stroke-width=\"4\" stroke-opacity=\"0.65\" stroke-linejoin=\"round\"/>";
      b += "<path d=\"" + tr + "\" fill=\"none\" stroke=\"" + p.ink2 + "\" stroke-width=\"1.4\" stroke-opacity=\"0.55\" stroke-linejoin=\"round\"/>";
      b += "<path class=\"ms\" pathLength=\"100\" d=\"" + tr + "\" fill=\"none\" stroke=\"" + p.cyan + "\" stroke-width=\"2.4\" stroke-dasharray=\"14 86\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>";
    }
    nodes.forEach((nd) => {
      if (nd.date === d.peak.date || nd.count >= d.q3) {
        b += "<circle class=\"m\" cx=\"" + f1(nd.x) + "\" cy=\"" + f1(nd.y) + "\" r=\"" + (nd.date === d.peak.date ? "4.6" : "2.8") + "\" fill=\"" + (nd.date === d.peak.date ? p.green : p.cyan) + "\" stroke=\"" + p.bg + "\" stroke-width=\"1.2\"/>";
      }
    });
    b += "</g>" + tx(58, 214, "Orthogonal trace routes through each active week peak (" + nodes.length + " / " + d.weeks.length + " weeks)", p.cyan, 11.5, 600, "start");
    const css = "@keyframes pcb{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}.ms{animation:pcb 4.8s linear infinite}@keyframes via{0%,100%{opacity:1}50%{opacity:0.45}}.m{animation:via 3s ease-in-out infinite}";
    return { b, css };
  }},
  { id: "15", slug: "15-neural-weight-network", tier: "Flagships", motion: true, origin: "Applied-AI Architecture", title: "Neural Weight Network", desc: "4-layer DAG summing ALL 53+ weeks, real bucket counts & live outputs.", render: (p, d) => {
    const nW = d.weeks.length;
    const qs = [0, 1, 2, 3].map((q) => {
      const lo = Math.floor((q * nW) / 4);
      const hi = Math.floor(((q + 1) * nW) / 4);
      return d.weeklyTotals.slice(lo, hi).reduce((a, x) => a + x, 0);
    });
    const cols = [
      { x: 110, w: 108, nodes: ["Q1:" + qs[0], "Q2:" + qs[1], "Q3:" + qs[2], "Q4:" + qs[3]], c: p.indigo },
      { x: 342, w: 108, nodes: ["Idle:" + d.lvCounts[0], "Low:" + d.lvCounts[1], "Mid:" + d.lvCounts[2], "Hi:" + (d.lvCounts[3] + d.lvCounts[4])], c: p.cyan },
      { x: 574, w: 114, nodes: ["Priv:" + d.totals.restricted, "Pub:" + d.totals.commits, "PR+Is:" + (d.totals.prs + d.totals.issues)], c: p.cyan },
      { x: 806, w: 120, nodes: [fmt(d.totals.total) + " Total", d.curStreak + "d Streak"], c: p.green }
    ];
    const layers = cols.map((col) => col.nodes.map((lbl, i) => ({ x: col.x, w: col.w, y: 92 + (i + 0.5) * (112 / col.nodes.length), lbl, c: col.c })));
    let b = "<g clip-path=\"url(#clip-15)\">";
    for (let li = 0; li < layers.length - 1; li++) {
      layers[li].forEach((a, ai) => layers[li + 1].forEach((z, zi) => {
        const x1 = a.x + a.w / 2, x2 = z.x - z.w / 2;
        b += "<line x1=\"" + f1(x1) + "\" y1=\"" + f1(a.y) + "\" x2=\"" + f1(x2) + "\" y2=\"" + f1(z.y) + "\" stroke=\"" + p.borderHi + "\" stroke-width=\"1\"/>";
        if ((ai + zi) % 2 === 0) b += "<line class=\"ms\" pathLength=\"100\" x1=\"" + f1(x1) + "\" y1=\"" + f1(a.y) + "\" x2=\"" + f1(x2) + "\" y2=\"" + f1(z.y) + "\" stroke=\"" + p.cyan + "\" stroke-width=\"1.8\" stroke-dasharray=\"16 84\" style=\"animation-delay:" + ((ai + li) * 0.25).toFixed(2) + "s\"/>";
      }));
    }
    layers.forEach((ly) => ly.forEach((n) => {
      b += "<rect x=\"" + f1(n.x - n.w / 2) + "\" y=\"" + f1(n.y - 12) + "\" width=\"" + n.w + "\" height=\"24\" rx=\"12\" fill=\"" + p.card + "\" stroke=\"" + n.c + "\" stroke-width=\"1.3\"/>";
      b += tx(n.x, n.y + 4, n.lbl, p.ink, 11.5, 700, "middle");
    }));
    b += tx(110, 81, "QUARTERS", p.mute, 11.5, 600, "middle") + tx(342, 81, "DAY BUCKETS", p.mute, 11.5, 600, "middle") + tx(574, 81, "ACTIVITY MIX", p.mute, 11.5, 600, "middle") + tx(806, 81, "LIVE KPIs", p.mute, 11.5, 600, "middle");
    b += "</g>";
    const css = "@keyframes sig{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}.ms{animation:sig 3s linear infinite}";
    return { b, css };
  }},
  { id: "16", slug: "16-hybrid-telemetry-pulse", tier: "Flagships", motion: true, origin: "Recommended #1 Flagship", title: "AI Systems Lab Telemetry Pulse", desc: "Dynamic grid + orthogonal peak trace on top + overflow-safe KPI strip.", h: 292, render: (p, d) => {
    const gm = gridMetrics(d, 58, 830, 92);
    const cells = baseGridCoords(d, gm);
    let b = monthTicksPal(d, p, gm.x0, gm.step, 84) + tx(48, 102, "Sun", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 2, "Tue", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 4, "Thu", p.mute, 11.5, 500, "end") + tx(48, 102 + gm.step * 6, "Sat", p.mute, 11.5, 500, "end");
    b += "<g clip-path=\"url(#clip-16)\">";
    cells.forEach((c) => {
      const cl = cellColor(p, c.lv);
      const isPeak = c.date === d.peak.date;
      const col = isPeak ? p.green : cl.f;
      const del = ((c.wi + c.wd) % 14) * 0.16;
      b += "<rect class=\"" + (c.lv >= 4 || isPeak ? "m" : "") + "\" x=\"" + f1(c.x) + "\" y=\"" + f1(c.y) + "\" width=\"" + f1(c.size) + "\" height=\"" + f1(c.size) + "\" rx=\"3\" fill=\"" + col + "\" fill-opacity=\"" + cl.o + "\" stroke=\"" + (isPeak ? p.ink : (c.lv >= 4 ? p.cyan : p.border)) + "\" stroke-width=\"" + (isPeak ? "1.3" : "0.5") + "\" style=\"animation-delay:" + del.toFixed(2) + "s\"/>";
    });
    const nodes = [];
    d.weeks.forEach((w, wi) => {
      let best = null;
      w.days.forEach((dy) => { if (dy.count > 0 && (!best || dy.count > best.count)) best = dy; });
      if (best) nodes.push({ x: gm.x0 + wi * gm.step + gm.size / 2, y: gm.y0 + best.weekday * gm.step + gm.size / 2, count: best.count, date: best.date });
    });
    if (nodes.length > 1) {
      const tr = buildOrthogonalTrace(nodes);
      b += "<path d=\"" + tr + "\" fill=\"none\" stroke=\"" + p.bg + "\" stroke-width=\"3.2\" stroke-opacity=\"0.55\" stroke-linejoin=\"round\"/>";
      b += "<path class=\"ms\" pathLength=\"100\" d=\"" + tr + "\" fill=\"none\" stroke=\"" + p.cyan + "\" stroke-width=\"2\" stroke-dasharray=\"16 84\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>";
    }
    nodes.forEach((nd) => {
      if (nd.date === d.peak.date) b += "<circle cx=\"" + f1(nd.x) + "\" cy=\"" + f1(nd.y) + "\" r=\"4\" fill=\"" + p.green + "\" stroke=\"" + p.ink + "\" stroke-width=\"1.2\"/>";
    });
    b += "</g>";
    const kpis = [
      { l: "TOTAL YTD", v: fmt(d.totals.total), s: d.totals.restricted + " priv · " + d.totals.commits + " pub", c: p.cyan },
      { l: "STREAK", v: d.curStreak + " days", s: "longest " + d.longestStreak + " days", c: p.green },
      { l: "ACTIVE DAYS", v: String(d.activeDays), s: Math.round((d.activeDays / Math.max(1, d.days.length)) * 100) + "% of year", c: p.indigo },
      { l: "PEAK DAY", v: String(d.peak.count), s: d.peak.date, c: p.green },
      { l: "PRs / PUBLIC", v: d.totals.prs + " / " + d.totals.publicRepos, s: safeLangLabel(d.topLangs), c: p.cyan }
    ];
    kpis.forEach((k, i) => {
      const kx = 30 + i * 173;
      b += "<rect x=\"" + kx + "\" y=\"208\" width=\"164\" height=\"40\" rx=\"7\" fill=\"" + p.card + "\" stroke=\"" + p.border + "\" stroke-width=\"1\"/>";
      b += tx(kx + 10, 224, k.l, p.mute, 11.5, 600, "start");
      b += tx(kx + 154, 224, k.v, k.c, 12.5, 700, "end");
      b += tx(kx + 10, 240, k.s, p.ink2, 11.5, 500, "start");
    });
    const css = "@keyframes hPulse{0%,100%{opacity:1}50%{opacity:0.65}}.m{animation:hPulse 3.2s ease-in-out infinite}@keyframes hTrace{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}.ms{animation:hTrace 5s linear infinite}";
    return { b, css, footL: "LIVE TELEMETRY · " + d.login + " (" + d.span + ")", footR: "PURE CSS · REDUCED-MOTION SAFE · ZERO SMIL" };
  }}
];

function buildGalleryMd(d, navHeader) {
  const tiers = ["Foundations", "Telemetry", "Analytical", "Flagships"];
  const tierCounts = {}; tiers.forEach((t) => { tierCounts[t] = SPECS.filter((s) => s.tier === t); });
  const lines = [];
  lines.push(navHeader.trimEnd());
  lines.push("");
  lines.push("# Contribution Visual Gallery (16 Verified Specimens)");
  lines.push("");
  lines.push("Curated and audited for **trust at first glance**: trimmed from the initial 32 prototypes down to **16 verified, live-data SVGs** wired to GitHub GraphQL (`" + d.login + "`). Every chart uses the strict 13-token **AI Systems Lab v5** dark and light palettes, explicit `<clipPath>` bounds, normalized `pathLength=\"100\"` CSS animations (zero SMIL), `prefers-reduced-motion` fallbacks, and minimum `11.5px` typography.");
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
      const tag = s.id === "16" ? " — **Recommended Flagship (Active on README)**" : "";
      lines.push("### " + s.id + " " + s.title + tag);
      lines.push("*" + s.tier + " · " + (s.motion ? "Motion" : "Static") + " · " + s.origin + "* — " + s.desc);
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

  const expectedFiles = new Set();
  const d = derive(data);
  let count = 0;
  for (const spec of SPECS) {
    for (const mode of ["dark", "light"]) {
      const fname = spec.slug + "-" + mode + ".svg";
      expectedFiles.add(fname);
      const res = spec.render(PAL[mode], d);
      const svg = svgWrap(spec, PAL[mode], d, res.b, res.css || "", spec.h || 260, res.footL || "", res.footR || "");
      fs.writeFileSync(path.join(OUT_DIR, fname), svg, "utf8");
      count++;
    }
  }
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.endsWith(".svg") && !expectedFiles.has(f)) fs.unlinkSync(path.join(OUT_DIR, f));
  }

  fs.writeFileSync(GALLERY_MD, buildGalleryMd(d, readNavHeader()), "utf8");
  console.log("GALLERY: OK | specs=" + SPECS.length + " | svgs=" + count + " | total=" + d.totals.total + " | streak=" + d.curStreak + "d | peak=" + d.peak.count + " (" + d.peak.date + ")");
}

main().catch((err) => { console.error("GALLERY ERROR:", err.message || err); process.exit(1); });
