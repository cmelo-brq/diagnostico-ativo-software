#!/usr/bin/env node
// Converte um relatório HTML da skill (componentes de references/componentes.md) em .docx
// no visual BRQ. Uso:
//   node render-docx.js <entrada.html> <saida.docx> --assets <pasta-assets> [--browser <edge-ou-chrome>]
// O navegador é usado só para rasterizar a arte da capa e os diagramas SVG em PNG.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { parse } = require("node-html-parser");
const d = require("docx");

// ---------- argumentos ----------
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const [inFile, outFile] = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
if (!inFile || !outFile) { console.error("uso: node render-docx.js <entrada.html> <saida.docx> --assets <pasta> [--browser <exe>]"); process.exit(2); }
const assetsDir = opt("--assets") || path.join(__dirname, "..", "assets");
const browser = opt("--browser") || findBrowser();

function findBrowser() {
  const c = process.env.BROWSER_BIN ? [process.env.BROWSER_BIN] : [];
  const pf = [process.env["ProgramFiles(x86)"], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
  for (const b of pf) c.push(path.join(b, "Microsoft/Edge/Application/msedge.exe"), path.join(b, "Google/Chrome/Application/chrome.exe"));
  c.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/microsoft-edge");
  const f = c.find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } });
  if (!f) { console.error("Edge ou Chrome não encontrado; use --browser ou BROWSER_BIN"); process.exit(3); }
  return f;
}

// ---------- tokens BRQ ----------
const C = { black: "121212", white: "FFFFFF", purple: "7F2EC9", orange: "EE7C38", gray: "626262", g300: "B8B8B8",
  g100: "CECECE", g75: "ECECEC", g50: "FAFAFA", meta: "8D8D8D" };
const CHIP = { good: ["16714A", "E4F2EC"], warn: ["8A5310", "F3ECE0"], danger: ["C62828", "F9EAEA"], info: ["7F2EC9", "F2EAFA"] };
const FONT = "Arial", MONO = "Consolas";
const MM = 56.7;                         // twips por mm
const PAGE_W = 11906, PAGE_H = 16838;    // A4
const M = { top: Math.round(22 * MM), bottom: Math.round(20 * MM), lr: Math.round(20 * MM) };
const CW = PAGE_W - 2 * M.lr;            // largura útil
const SZ = { body: 20, table: 17, th: 15, small: 17 };   // meio-pontos

// ---------- rasterização (capa e diagramas) ----------
const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), "diagdocx-")));
let shot = 0;
function rasterize(html, w, h, scale = 2) {
  const n = ++shot, src = path.join(tmp, `r${n}.html`), png = path.join(tmp, `r${n}.png`);
  fs.writeFileSync(src, `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<style>html,body{margin:0;padding:0;overflow:hidden;width:${w}px;height:${h}px;background:#fff}svg{display:block}</style></head><body>${html}</body></html>`);
  execFileSync(browser, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
    `--user-data-dir=${path.join(tmp, "prof")}`, `--force-device-scale-factor=${scale}`, `--window-size=${w},${h}`,
    "--virtual-time-budget=4000", `--screenshot=${png}`, "file:///" + src.replace(/\\/g, "/")], { stdio: "ignore", timeout: 60000 });
  return fs.readFileSync(png);
}
function svgSize(svg) {
  const vb = /viewBox="\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(svg);
  return vb ? [Math.round(+vb[1]), Math.round(+vb[2])] : [760, 480];
}

// ---------- leitura do HTML ----------
let html = fs.readFileSync(inFile, "utf8");
const workDir = path.dirname(path.resolve(inFile));
html = html.replace(/<!--DIAGRAM:([^>]+?)-->/g, (_, f) => {
  const p = path.join(workDir, f.trim());
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : `<p><strong>[diagrama não encontrado: ${f}]</strong></p>`;
});
html = html.replace(/<!--[\s\S]*?-->/g, "");
const root = parse(html, { blockTextElements: { script: false, style: true } });
const title = (root.querySelector("title")?.text || "").trim();
const body = root.querySelector("body");

// ---------- utilidades ----------
const cls = (el, c) => el && el.classList && el.classList.contains(c);
const tag = (el) => (el.tagName || "").toLowerCase();
const isEl = (n) => n.nodeType === 1;
const kids = (el) => el.childNodes.filter(isEl);
const NONE = { style: d.BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const line = (size, color) => ({ style: d.BorderStyle.SINGLE, size, color });
const shade = (fill) => ({ type: d.ShadingType.CLEAR, color: "auto", fill });

// ---------- trechos de texto ----------
const BLOCK = new Set(["p", "ul", "ol", "table", "div", "section", "h1", "h2", "h3", "h4", "figure", "dl", "blockquote"]);
function runs(node, st = {}) {
  const out = [];
  for (const n of node.childNodes) {
    if (n.nodeType === 3) {
      const t = n.text.replace(/\s+/g, " ");
      if (t) out.push({ text: st.upper ? t.toUpperCase() : t, st });
      continue;
    }
    if (!isEl(n)) continue;
    const t = tag(n);
    if (t === "br") { out.push({ br: true, st }); continue; }
    if (t === "svg" || t === "img" || t === "style") continue;
    const s = { ...st };
    if (t === "strong" || t === "b") s.bold = true;
    if (t === "em" || t === "i") s.italics = true;
    if (t === "a") s.color = C.purple;
    if (t === "code") { s.font = MONO; s.shade = C.g75; s.size = (st.size || SZ.body) - 2; }
    if (cls(n, "dr")) { s.font = MONO; s.color = C.purple; s.size = (st.size || SZ.body) - 3; }
    if (cls(n, "tag-mock")) { s.bold = true; s.color = CHIP.warn[0]; s.size = 14; s.upper = true; s.spacing = 10; }
    if (cls(n, "small")) s.size = SZ.small;
    if (cls(n, "muted")) s.color = C.gray;
    if (cls(n, "chip")) {
      const k = ["good", "warn", "danger", "info"].find((c) => cls(n, c)) || "info";
      out.push({ text: " " + n.text.trim().replace(/\s+/g, " ") + " ", st: { ...s, bold: true, size: 15, color: CHIP[k][0], shade: CHIP[k][1] }, chip: true });
      continue;
    }
    out.push(...runs(n, s));
  }
  return out;
}
function toRuns(list, base = {}) {
  // apara espaços nas bordas do parágrafo e antes de chips
  const L = list.filter((r) => r.br || r.text);
  if (L.length && L[0].text) L[0] = { ...L[0], text: L[0].text.replace(/^ +/, "") };
  const last = L.length - 1;
  if (last >= 0 && L[last].text) L[last] = { ...L[last], text: L[last].text.replace(/ +$/, "") };
  const res = [];
  L.forEach((r, i) => {
    if (r.br) { res.push(new d.TextRun({ break: 1 })); return; }
    if (r.chip && i > 0 && !L[i - 1].br) res.push(new d.TextRun({ text: " ", size: base.size }));
    const s = { ...base, ...r.st };
    res.push(new d.TextRun({
      text: r.text, bold: s.bold, italics: s.italics, color: s.color || base.color || C.black,
      size: s.size || SZ.body, font: s.font || FONT, characterSpacing: s.spacing, allCaps: s.caps,
      shading: s.shade ? shade(s.shade) : undefined,
    }));
  });
  return res;
}
const P = (children, o = {}) => new d.Paragraph({ children, ...o });
const para = (el, base = {}, o = {}) => P(toRuns(runs(el, base), base), { spacing: { after: 140, line: 276 }, ...o });

// ---------- listas ----------
let olCount = 0;
function list(el, base = {}) {
  const ordered = tag(el) === "ol";
  const ref = ordered ? "ol" : cls(el, "check") ? "check" : "ul";
  const instance = ordered ? ++olCount : 0;
  return kids(el).filter((li) => tag(li) === "li").map((li) =>
    P(toRuns(runs(li, base), base), { numbering: { reference: ref, level: 0, instance }, spacing: { after: 80, line: 276 } }));
}

// ---------- tabelas ----------
function widths(ths, total) {
  const pct = ths.map((th) => { const m = /width:\s*([\d.]+)%/.exec(th.getAttribute("style") || ""); return m ? +m[1] : null; });
  const fixed = pct.reduce((a, b) => a + (b || 0), 0), free = pct.filter((p) => p == null).length;
  const each = free ? Math.max(0, 100 - fixed) / free : 0;
  const w = pct.map((p) => Math.round(((p == null ? each : p) / 100) * total));
  w[w.length - 1] += total - w.reduce((a, b) => a + b, 0);
  return w;
}
function cellBlocks(el, base) {
  const hasBlock = el.childNodes.some((n) => isEl(n) && BLOCK.has(tag(n)));
  if (!hasBlock) return [para(el, base, { spacing: { after: 0, line: 264 }, alignment: base.align })];
  return blocks(el, base, CW / 2);
}
function table(el, width = CW) {
  const head = el.querySelector("thead");
  const headRow = head ? head.querySelector("tr") : null;
  const bodyRows = el.querySelectorAll("tbody > tr").length ? el.querySelectorAll("tbody > tr") : el.querySelectorAll("tr").filter((r) => r !== headRow);
  const sample = headRow ? kids(headRow) : kids(bodyRows[0]);
  const w = widths(sample, width);
  const margins = { top: 85, bottom: 85, left: 120, right: 120 };
  const rows = [];
  if (headRow) rows.push(new d.TableRow({ tableHeader: true, cantSplit: true, children: kids(headRow).map((th, i) => new d.TableCell({
    width: { size: w[i], type: d.WidthType.DXA }, margins,
    borders: { top: NONE, left: NONE, right: NONE, bottom: line(12, C.black) },
    children: [para(th, { bold: true, size: SZ.th, color: C.gray, caps: true, spacing: 8 }, { spacing: { after: 0 }, alignment: cls(th, "num") ? d.AlignmentType.RIGHT : undefined })],
  })) }));
  bodyRows.forEach((tr, r) => {
    const total = cls(tr, "total");
    const tds = kids(tr);
    rows.push(new d.TableRow({ cantSplit: true, children: tds.map((td, i) => {
      const span = +(td.getAttribute("colspan") || 1);
      const cw = w.slice(i, i + span).reduce((a, b) => a + b, 0) || w[i];
      const base = { size: SZ.table, bold: total || undefined, align: cls(td, "num") ? d.AlignmentType.RIGHT : undefined };
      if (cls(td, "dr")) Object.assign(base, { font: MONO, color: C.purple, size: SZ.table - 2 });
      return new d.TableCell({
        width: { size: cw, type: d.WidthType.DXA }, columnSpan: span > 1 ? span : undefined, margins,
        shading: !total && r % 2 === 1 ? shade(C.g50) : undefined,
        borders: { left: NONE, right: NONE, top: total ? line(12, C.black) : NONE, bottom: total ? NONE : line(4, C.g75) },
        children: cellBlocks(td, base),
      });
    }) }));
  });
  return [new d.Table({ width: { size: width, type: d.WidthType.DXA }, columnWidths: w, borders: noBorders, rows }), spacer(120)];
}
const spacer = (after = 120) => P([], { spacing: { after, line: 120 } });

// ---------- componentes ----------
function box(children, o) {
  return [new d.Table({ width: { size: o.width || CW, type: d.WidthType.DXA }, columnWidths: [o.width || CW], borders: noBorders,
    rows: [new d.TableRow({ cantSplit: true, children: [new d.TableCell({ width: { size: o.width || CW, type: d.WidthType.DXA },
      margins: o.margins || { top: 200, bottom: 200, left: 280, right: 280 }, shading: o.fill ? shade(o.fill) : undefined,
      borders: o.borders, children })] })] }), spacer(o.after ?? 200)];
}
function verdict(el) {
  const ps = kids(el);
  const ch = ps.map((p) => {
    if (cls(p, "label")) return para(p, { bold: true, size: 15, color: C.purple, caps: true, spacing: 28 }, { spacing: { after: 100 } });
    if (cls(p, "headline")) return para(p, { bold: true, size: 36 }, { spacing: { after: 140, line: 288 } });
    return para(p, { size: 21 }, { spacing: { after: 0, line: 288 } });
  });
  return box(ch, { fill: C.g50, borders: { top: NONE, bottom: NONE, right: NONE, left: line(48, C.purple) }, margins: { top: 300, bottom: 300, left: 380, right: 380 }, after: 300 });
}
function callout(el) {
  const ch = blocks(el, {}, CW - 560);
  const lastP = ch[ch.length - 1];
  return box(ch.length ? ch : [P([])], { fill: C.g50, borders: { top: line(4, C.g75), bottom: line(4, C.g75), left: line(4, C.g75), right: line(4, C.g75) } });
}
function kpis(el) {
  const ks = kids(el).filter((k) => cls(k, "kpi"));
  const w = ks.map(() => Math.floor(CW / ks.length)); w[w.length - 1] += CW - w.reduce((a, b) => a + b, 0);
  return [new d.Table({ width: { size: CW, type: d.WidthType.DXA }, columnWidths: w, borders: noBorders,
    rows: [new d.TableRow({ cantSplit: true, children: ks.map((k, i) => new d.TableCell({
      width: { size: w[i], type: d.WidthType.DXA }, margins: { top: 230, bottom: 200, left: i ? 280 : 0, right: 200 },
      borders: { top: line(24, C.black), bottom: NONE, right: NONE, left: i ? line(4, C.g100) : NONE },
      children: kids(k).map((p) => cls(p, "k-label") ? para(p, { bold: true, size: 15, color: C.gray, caps: true, spacing: 16 }, { spacing: { after: 100 } })
        : cls(p, "k-value") ? para(p, { bold: true, size: 36 }, { spacing: { after: 80, line: 240 } })
        : para(p, { size: SZ.small, color: C.gray }, { spacing: { after: 0, line: 264 } })),
    })) })] }), spacer(160)];
}
function qa(el) {
  const w = [Math.round(9 * MM) + 120, Math.round(52 * MM), 0, Math.round(30 * MM)];
  w[2] = CW - w[0] - w[1] - w[3];
  const rows = kids(el).filter((r) => cls(r, "qa-row")).map((r, idx) => {
    const c = kids(r);
    const cell = (i, ch) => new d.TableCell({ width: { size: w[i], type: d.WidthType.DXA }, margins: { top: 200, bottom: 200, left: i ? 120 : 0, right: 120 },
      borders: { top: idx === 0 ? line(24, C.black) : NONE, bottom: line(4, C.g100), left: NONE, right: NONE }, children: ch });
    return new d.TableRow({ cantSplit: true, children: [
      cell(0, [para(c[0], { bold: true, size: 26, color: C.orange }, { spacing: { after: 0 } })]),
      cell(1, [para(c[1], { bold: true, size: 20 }, { spacing: { after: 0, line: 264 } })]),
      cell(2, [para(c[2], { size: 19 }, { spacing: { after: 0, line: 276 } })]),
      cell(3, [para(c[3], {}, { spacing: { after: 0 }, alignment: d.AlignmentType.RIGHT })]),
    ] });
  });
  return [new d.Table({ width: { size: CW, type: d.WidthType.DXA }, columnWidths: w, borders: noBorders, rows }), spacer(240)];
}
function twoCol(el, width = CW) {
  const cols = kids(el);
  const w = Math.floor(width / cols.length);
  return [new d.Table({ width: { size: w * cols.length, type: d.WidthType.DXA }, columnWidths: cols.map(() => w), borders: noBorders,
    rows: [new d.TableRow({ children: cols.map((c, i) => new d.TableCell({ width: { size: w, type: d.WidthType.DXA },
      margins: { top: 0, bottom: 0, left: i ? 200 : 0, right: i ? 0 : 200 }, borders: { top: NONE, bottom: NONE, left: NONE, right: NONE },
      children: (() => { const b = blocks(c, {}, w - 200); return b.length ? b : [P([])]; })() })) })] }), spacer(120)];
}
function figure(el, width = CW) {
  const out = [];
  const svg = el.querySelector("svg");
  if (svg) {
    const s = svg.toString(), [vw, vh] = svgSize(s);
    const png = rasterize(s.replace(/<svg/, `<svg width="${vw}" height="${vh}"`), vw, vh, 2);
    const px = Math.round((width / 1440) * 96), ph = Math.round(px * vh / vw);   // largura útil em px
    out.push(P([new d.ImageRun({ type: "png", data: png, transformation: { width: px, height: ph },
      altText: { title: "Diagrama", description: svg.getAttribute("aria-label") || "Diagrama", name: "diagrama" } })], { keepNext: true, spacing: { before: 80, after: 80 } }));
  }
  const cap = el.querySelector("figcaption");
  if (cap) out.push(para(cap, { size: 16, color: C.gray }, { spacing: { after: 240 } }));
  return out;
}

// ---------- blocos ----------
let secN = 0;
function blocks(el, base = {}, width = CW) {
  const out = [];
  let inline = [];
  const flush = () => {
    if (inline.some((n) => n.nodeType !== 3 || n.text.trim())) {
      const wrap = parse("<p></p>").querySelector("p"); inline.forEach((n) => wrap.appendChild(n.clone ? n.clone() : n));
      out.push(para(wrap, base));
    }
    inline = [];
  };
  for (const n of el.childNodes) {
    if (!isEl(n)) { if (n.nodeType === 3) inline.push(n); continue; }
    const t = tag(n);
    if (!BLOCK.has(t) && t !== "svg") { inline.push(n); continue; }
    flush();
    if (t === "svg") { const f = parse("<figure></figure>").querySelector("figure"); f.appendChild(n); out.push(...figure(f, width)); continue; }
    if (t === "section" && cls(n, "cover")) continue;              // capa tratada à parte
    if (t === "section" && cls(n, "verdict")) { out.push(...verdict(n)); continue; }
    if (t === "h2") {
      const num = !cls(n, "no-num");
      if (num) secN++;
      const ch = num ? [new d.TextRun({ text: String(secN).padStart(2, "0"), bold: true, color: C.orange, size: 30, font: FONT }), new d.TextRun({ text: "\t", size: 30 })] : [];
      out.push(new d.Paragraph({ heading: d.HeadingLevel.HEADING_1, pageBreakBefore: cls(n, "page-break") || undefined,
        tabStops: [{ type: d.TabStopType.LEFT, position: Math.round(11 * MM) }],
        border: { bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.g100, space: 6 } },
        children: [...ch, ...toRuns(runs(n), { size: 30, bold: true })] }));
      continue;
    }
    if (t === "h3" || t === "h4") { out.push(new d.Paragraph({ heading: d.HeadingLevel.HEADING_2, children: toRuns(runs(n), { size: 21, bold: true }) })); continue; }
    if (t === "h1") { out.push(para(n, { size: 40, bold: true })); continue; }
    if (t === "p") {
      if (cls(n, "answer")) {
        out.push(para(n, { bold: true, size: 23 }, { keepNext: true, indent: { left: Math.round(4 * MM) },
          border: { left: { style: d.BorderStyle.SINGLE, size: 32, color: C.purple, space: 8 } }, spacing: { after: 220, line: 300 } }));
        continue;
      }
      const b = { ...base };
      if (cls(n, "small")) b.size = SZ.small;
      if (cls(n, "muted")) b.color = C.gray;
      out.push(para(n, b, base.size && base.size < SZ.body ? { spacing: { after: 80, line: 264 } } : {}));
      continue;
    }
    if (t === "ul" || t === "ol") { out.push(...list(n, base)); out.push(spacer(80)); continue; }
    if (t === "table") { out.push(...table(n, width)); continue; }
    if (t === "figure") { out.push(...figure(n, width)); continue; }
    if (t === "div" && cls(n, "kpis")) { out.push(...kpis(n)); continue; }
    if (t === "div" && cls(n, "qa")) { out.push(...qa(n)); continue; }
    if (t === "div" && cls(n, "two-col")) { out.push(...twoCol(n, width)); continue; }
    if (t === "div" && cls(n, "callout")) { out.push(...callout(n)); continue; }
    out.push(...blocks(n, base, width));
  }
  flush();
  return out;
}

// ---------- capa ----------
// A capa é renderizada com o próprio brq-report.css (página A4 inteira) e entra como imagem
// numa seção sem margens: fica idêntica ao PDF em Word, Google Docs e LibreOffice.
function coverSection(el) {
  for (const f of ["brq-report.css", "logo-brq.svg"]) fs.copyFileSync(path.join(assetsDir, f), path.join(tmp, f));
  const W = 794, H = 1123; // A4 a 96 dpi
  const art = rasterize(`<link rel="stylesheet" href="brq-report.css"><style>.cover{width:${W}px;height:${H}px}</style>${el.toString()}`, W, H, 2);
  const alt = [el.querySelector("h1"), el.querySelector(".doc-type")].filter(Boolean).map((n) => n.text.trim()).join(" · ");
  return { properties: { page: { size: { width: PAGE_W, height: PAGE_H }, margin: { top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 } } },
    children: [P([new d.ImageRun({ type: "png", data: art, transformation: { width: W, height: H - 6 },
      altText: { title: "Capa", description: alt || "Capa", name: "capa" } })], { spacing: { before: 0, after: 0, line: 240 } })] };
}
// ---------- documento ----------
const cover = body.querySelector("section.cover");
const content = blocks(body);
const hdr = new d.Header({ children: [P([
  new d.TextRun({ text: "BRQ", bold: true, size: 16, font: FONT, characterSpacing: 40 }),
  new d.TextRun({ children: [new d.PositionalTab({ alignment: d.PositionalTabAlignment.RIGHT, relativeTo: d.PositionalTabRelativeTo.MARGIN, leader: d.PositionalTabLeader.NONE }), title], size: 16, font: FONT, color: C.meta })],
  )] });
const ftr = new d.Footer({ children: [P([
  new d.TextRun({ text: "Avaliação de ativo de software · Uso interno", size: 15, font: FONT, color: C.meta }),
  new d.TextRun({ children: [new d.PositionalTab({ alignment: d.PositionalTabAlignment.RIGHT, relativeTo: d.PositionalTabRelativeTo.MARGIN, leader: d.PositionalTabLeader.NONE }), d.PageNumber.CURRENT, " / ", d.PageNumber.TOTAL_PAGES], size: 16, bold: true, font: FONT })],
  )] });

const bullet = (ref, text, color) => ({ reference: ref, levels: [{ level: 0, format: d.LevelFormat.BULLET, text, alignment: d.AlignmentType.LEFT,
  style: { run: { color, font: FONT }, paragraph: { indent: { left: 400, hanging: 280 } } } }] });
const doc = new d.Document({
  creator: "diagnostico-ativo-software", title, description: "Diagnóstico de ativo de software",
  styles: {
    default: {
      document: { run: { font: FONT, size: SZ.body, color: C.black }, paragraph: { spacing: { after: 140, line: 276 } } },
      heading1: { run: { font: FONT, size: 30, bold: true, color: C.black }, paragraph: { spacing: { before: 480, after: 200 }, keepNext: true, keepLines: true } },
      heading2: { run: { font: FONT, size: 21, bold: true, color: C.black }, paragraph: { spacing: { before: 280, after: 110 }, keepNext: true, keepLines: true } },
    },
  },
  numbering: { config: [
    bullet("ul", "•", C.orange), bullet("check", "☐", C.purple),
    { reference: "ol", levels: [{ level: 0, format: d.LevelFormat.DECIMAL, text: "%1.", alignment: d.AlignmentType.LEFT,
      style: { run: { color: C.orange, bold: true, font: FONT }, paragraph: { indent: { left: 400, hanging: 320 } } } }] },
  ] },
  sections: [
    ...(cover ? [coverSection(cover)] : []),
    { properties: { page: { size: { width: PAGE_W, height: PAGE_H }, margin: { top: M.top, bottom: M.bottom, left: M.lr, right: M.lr, header: 560, footer: 520 } } },
      headers: { default: hdr }, footers: { default: ftr }, children: content },
  ],
});
d.Packer.toBuffer(doc).then((buf) => {
  fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
  fs.writeFileSync(outFile, buf);
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
  console.log("ok:", outFile);
}).catch((e) => { console.error(e); process.exit(1); });
