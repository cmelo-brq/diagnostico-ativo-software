#!/usr/bin/env node
// Converte a apresentação HTML da skill (brq-slides.css, uma <section class="slide"> por slide)
// em .pptx editável: o navegador mede cada elemento e o script recria caixas, textos e imagens
// nas mesmas posições. Textos ficam editáveis em Arial; logos e diagramas SVG entram como imagem.
// Uso: node render-pptx.js <apresentacao.html> <saida.pptx> --assets <pasta-assets> [--browser <exe>]
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const puppeteer = require("puppeteer-core");
const PptxGenJS = require("pptxgenjs");

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const pos = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const [inFile, outFile] = pos;
if (!inFile || !outFile) { console.error("uso: node render-pptx.js <entrada.html> <saida.pptx> --assets <pasta> [--browser <exe>]"); process.exit(2); }
const assetsDir = opt("--assets") || path.join(__dirname, "..", "assets");
const browserPath = opt("--browser") || findBrowser();

function findBrowser() {
  const c = process.env.BROWSER_BIN ? [process.env.BROWSER_BIN] : [];
  for (const b of [process.env["ProgramFiles(x86)"], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean))
    c.push(path.join(b, "Microsoft/Edge/Application/msedge.exe"), path.join(b, "Google/Chrome/Application/chrome.exe"));
  c.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/microsoft-edge");
  const f = c.find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } });
  if (!f) { console.error("Edge ou Chrome não encontrado; use --browser ou BROWSER_BIN"); process.exit(3); }
  return f;
}

// ---------- prepara o HTML numa pasta temporária ----------
const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), "diagpptx-")));
const workDir = path.dirname(path.resolve(inFile));
let html = fs.readFileSync(inFile, "utf8").replace(/<!--DIAGRAM:([^>]+?)-->/g, (_, f) => {
  const p = path.join(workDir, f.trim());
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
});
// Arial na medição: o PowerPoint vai desenhar em Arial, então as quebras de linha batem.
const MEASURE_CSS = `<style id="pptx-measure">
  body, body *:not(svg):not(svg *) { font-family: Arial, Helvetica, sans-serif !important; }
  .slide::after, .steps li::before { content: none !important; }
</style>`;
html = html.replace("</head>", MEASURE_CSS + "</head>");
for (const f of fs.readdirSync(assetsDir)) if (/\.(css|svg)$/.test(f)) fs.copyFileSync(path.join(assetsDir, f), path.join(tmp, f));
const src = path.join(tmp, "slides.html");
fs.writeFileSync(src, html);

// ---------- extração no navegador ----------
function extract() {
  const px = (v) => parseFloat(v) || 0;
  const rgba = (c) => {
    const m = /rgba?\(([^)]+)\)/.exec(c || ""); if (!m) return null;
    const p = m[1].split(",").map((s) => parseFloat(s));
    const a = p.length > 3 ? p[3] : 1; if (a === 0) return null;
    return { hex: p.slice(0, 3).map((n) => Math.round(n).toString(16).padStart(2, "0")).join("").toUpperCase(), alpha: a };
  };
  const out = [];
  const slides = [...document.querySelectorAll("section.slide")];
  let imgId = 0;
  slides.forEach((slide, si) => {
    // materializa os pseudo-elementos do CSS da skill
    const pn = document.createElement("span");
    pn.textContent = String(si + 1).padStart(2, "0");
    Object.assign(pn.style, { position: "absolute", right: "22mm", bottom: "9mm", fontSize: "9pt", fontWeight: "700", lineHeight: "1.2" });
    slide.appendChild(pn);
    slide.querySelectorAll(".steps").forEach((ol) => [...ol.children].forEach((li, k) => {
      const b = document.createElement("span");
      b.textContent = String(k + 1);
      Object.assign(b.style, { position: "absolute", left: "0", top: "-0.5mm", width: "7mm", height: "7mm", borderRadius: "50%", background: "#7f2ec9",
        color: "#fff", fontSize: "10pt", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: "1" });
      li.insertBefore(b, li.firstChild);
    }));
    const S = slide.getBoundingClientRect();
    const items = [];
    const rel = (r) => ({ x: r.left - S.left, y: r.top - S.top, w: r.width, h: r.height });
    const isFlex = (el) => /flex|grid/.test(getComputedStyle(el).display);
    const isAbs = (el) => /absolute|fixed/.test(getComputedStyle(el).position);
    const isInline = (el) => { const d = getComputedStyle(el).display; return d === "inline" || d === "inline-block" && !el.querySelector("div,p,ul,ol,table"); };
    const hasText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    // Em contêiner flex/grid cada filho é um item próprio (com posição própria): não vira uma caixa de texto só.
    const textContainer = (el) => {
      if (!el.textContent.trim()) return false;
      const kids = [...el.children].filter((k) => !isAbs(k));
      if (isFlex(el) && kids.length) return false;
      return kids.every((k) => isInline(k) || k.tagName === "BR") && (hasText(el) || kids.length > 0);
    };
    // texto solto direto num contêiner flex vira <span> para ser medido como item
    slide.querySelectorAll("*").forEach((el) => {
      if (!isFlex(el) || !el.children.length) return;
      [...el.childNodes].forEach((n) => { if (n.nodeType === 3 && n.textContent.trim()) { const s = document.createElement("span"); n.replaceWith(s); s.appendChild(n); } });
    });
    const boxShape = (el, r, cs) => {
      const bg = rgba(cs.backgroundColor);
      const bw = ["Top", "Right", "Bottom", "Left"].map((s) => px(cs["border" + s + "Width"]));
      const bc = ["Top", "Right", "Bottom", "Left"].map((s) => rgba(cs["border" + s + "Color"]));
      const bs = ["Top", "Right", "Bottom", "Left"].map((s) => cs["border" + s + "Style"]);
      const rad = px(cs.borderTopLeftRadius);
      const uniform = bw.every((w) => w === bw[0]) && bw[0] > 0 && bc[0] && bs.every((s) => s === bs[0]);
      if (bg || uniform) items.push({ t: "shape", ...rel(r), fill: bg, line: uniform ? { w: bw[0], c: bc[0], dash: bs[0] === "dashed" } : null,
        ellipse: rad > 0 && Math.abs(r.width - r.height) < 1 && rad >= r.width / 2 - 0.5, radius: Math.min(rad, Math.min(r.width, r.height) / 2), op: parseFloat(cs.opacity) });
      if (!uniform) bw.forEach((w, i) => {
        if (!w || !bc[i] || bs[i] === "none") return;
        const R = rel(r);
        const ln = [
          { x: R.x, y: R.y + w / 2, w: R.w, h: 0 }, { x: R.x + R.w - w / 2, y: R.y, w: 0, h: R.h },
          { x: R.x, y: R.y + R.h - w / 2, w: R.w, h: 0 }, { x: R.x + w / 2, y: R.y, w: 0, h: R.h }][i];
        items.push({ t: "line", ...ln, lw: w, c: bc[i], dash: bs[i] === "dashed" });
      });
    };
    const runsOf = (el) => {
      const runs = [];
      const walk = (node) => {
        for (const n of node.childNodes) {
          if (n.nodeType === 3) {
            const cs = getComputedStyle(node);
            let t = n.textContent.replace(/\s+/g, " ");
            if (!t) continue;
            if (cs.textTransform === "uppercase") t = t.toUpperCase();
            const col = rgba(cs.color) || { hex: "121212", alpha: 1 };
            runs.push({ text: t, size: px(cs.fontSize) * 0.75, bold: parseInt(cs.fontWeight, 10) >= 600, italic: cs.fontStyle === "italic",
              color: col.hex, spacing: cs.letterSpacing === "normal" ? 0 : px(cs.letterSpacing) * 0.75,
              mono: /mono|consolas|courier/i.test(cs.fontFamily) });
          } else if (n.nodeType === 1) {
            if (n.tagName === "BR") { runs.push({ br: true }); continue; }
            if (isAbs(n)) continue;                                   // desenhado à parte
            const cs = getComputedStyle(n);
            if (cs.display === "none") continue;
            if (rgba(cs.backgroundColor) || px(cs.borderTopWidth)) {     // selo ou destaque inline: caixa atrás do texto
              const r = n.getClientRects()[0]; if (r) boxShape(n, r, cs);
            }
            walk(n);
          }
        }
      };
      walk(el);
      // apara espaços nas pontas
      const T = runs.filter((r) => !r.br);
      if (T.length) { T[0].text = T[0].text.replace(/^ +/, ""); T[T.length - 1].text = T[T.length - 1].text.replace(/ +$/, ""); }
      return runs.filter((r) => r.br || r.text);
    };
    const visit = (el) => {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      const r = el.getBoundingClientRect();
      if (el.tagName === "IMG" || el.tagName.toLowerCase() === "svg") {
        const id = "pi" + (imgId++); el.setAttribute("data-pptx-img", id);
        items.push({ t: "img", ...rel(r), id, alt: el.getAttribute("alt") || el.getAttribute("aria-label") || "" });
        return;
      }
      if (el !== slide) boxShape(el, r, cs);
      if (el !== slide && textContainer(el)) {
        const pl = px(cs.paddingLeft) + px(cs.borderLeftWidth), pr = px(cs.paddingRight) + px(cs.borderRightWidth);
        const pt = px(cs.paddingTop) + px(cs.borderTopWidth), pb = px(cs.paddingBottom) + px(cs.borderBottomWidth);
        const R = rel(r);
        const li = el.tagName === "LI" && getComputedStyle(el.parentElement).listStyleType !== "none";
        const flexCenter = cs.display.includes("flex") && cs.alignItems === "center";
        items.push({ t: "text", x: R.x + pl, y: R.y + pt, w: R.w - pl - pr, h: R.h - pt - pb, runs: runsOf(el),
          align: flexCenter && cs.justifyContent === "center" ? "center" : cs.textAlign === "right" || cs.textAlign === "end" ? "right" : cs.textAlign === "center" ? "center" : "left",
          valign: flexCenter ? "middle" : "top", lh: cs.lineHeight === "normal" ? px(cs.fontSize) * 1.2 : px(cs.lineHeight),
          bullet: li, ordered: li && el.parentElement.tagName === "OL",
          markerColor: li ? (rgba(getComputedStyle(el, "::marker").color) || {}).hex : null });
        for (const k of el.children) if (isAbs(k)) visit(k);
        return;
      }
      for (const k of el.children) visit(k);
    };
    const scs = getComputedStyle(slide);
    visit(slide);
    out.push({ w: S.width, h: S.height, bg: rgba(scs.backgroundColor), items, notes: slide.getAttribute("data-notes") || "" });
  });
  return out;
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: browserPath, headless: true, args: ["--disable-gpu", "--no-first-run"],
    userDataDir: path.join(tmp, "prof"), defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 2 } });
  try {
    const page = await browser.newPage();
    await page.goto("file:///" + src.replace(/\\/g, "/"), { waitUntil: "networkidle0", timeout: 60000 });
    await page.evaluate(() => document.fonts && document.fonts.ready);
    const slides = await page.evaluate(extract);
    if (!slides.length) throw new Error("nenhuma <section class=\"slide\"> encontrada");

    // imagens (logos, SVG): captura do próprio elemento
    const imgs = {};
    for (const s of slides) for (const it of s.items) if (it.t === "img") {
      const h = await page.$(`[data-pptx-img="${it.id}"]`);
      await h.scrollIntoView();
      imgs[it.id] = Buffer.from(await h.screenshot({ type: "png", omitBackground: true }));
    }

    const W = slides[0].w, H = slides[0].h;              // px CSS (96 dpi)
    const pres = new PptxGenJS();
    pres.defineLayout({ name: "BRQ", width: W / 96, height: H / 96 });
    pres.layout = "BRQ";
    pres.title = path.basename(outFile, ".pptx");
    const I = (v) => v / 96;
    for (const [si, s] of slides.entries()) {
      if (process.env.PPTX_ONLY && !process.env.PPTX_ONLY.split(",").map(Number).includes(si + 1)) continue;
      const sl = pres.addSlide();
      if (s.bg) sl.background = { color: s.bg.hex };
      let n = 0;
      for (const it of s.items) {
        n++;
        if (it.t === "shape") {
          const lw = it.line ? it.line.w : 0;
          const o = { x: I(it.x + lw / 2), y: I(it.y + lw / 2), w: I(Math.max(it.w - lw, 0.5)), h: I(Math.max(it.h - lw, 0.5)), objectName: "forma " + n };
          o.fill = it.fill ? { color: it.fill.hex, transparency: Math.round((1 - it.fill.alpha * (isNaN(it.op) ? 1 : it.op)) * 100) } : { type: "none" };
          o.line = it.line ? { color: it.line.c.hex, width: it.line.w * 0.75, dashType: it.line.dash ? "dash" : "solid",
            transparency: Math.round((1 - (isNaN(it.op) ? 1 : it.op)) * 100) } : { type: "none" };
          let shp = pres.ShapeType.rect;
          if (it.ellipse) shp = pres.ShapeType.ellipse;
          else if (it.radius > 0) { shp = pres.ShapeType.roundRect; o.rectRadius = I(it.radius); }
          sl.addShape(shp, o);
        } else if (it.t === "line") {
          sl.addShape(pres.ShapeType.line, { x: I(it.x), y: I(it.y), w: I(it.w), h: I(it.h), objectName: "linha " + n,
            line: { color: it.c.hex, width: it.lw * 0.75, dashType: it.dash ? "dash" : "solid" } });
        } else if (it.t === "img") {
          sl.addImage({ data: "image/png;base64," + imgs[it.id].toString("base64"), x: I(it.x), y: I(it.y), w: I(it.w), h: I(it.h),
            altText: it.alt || "imagem", objectName: "imagem " + n });
        } else if (it.t === "text" && it.runs.length) {
          const runs = it.runs.map((r, i) => {
            if (r.br) return { text: "", options: { breakLine: true } };
            const next = it.runs[i + 1];
            return { text: r.text, options: { fontSize: Math.round(r.size * 10) / 10, bold: r.bold, italic: r.italic, color: r.color,
              charSpacing: r.spacing || undefined, fontFace: r.mono ? "Consolas" : "Arial", breakLine: !!(next && next.br) } };
          }).filter((r) => r.text !== "" || !r.options.breakLine || true);
          const pad = 4;                                   // folga para diferenças mínimas de métrica
          sl.addText(runs, { x: I(it.x - 1), y: I(it.y), w: I(it.w + pad), h: I(Math.max(it.h, it.lh)), margin: 0, isTextBox: true,
            align: it.align, valign: it.valign, lineSpacing: Math.round(it.lh * 0.75 * 10) / 10, paraSpaceBefore: 0, paraSpaceAfter: 0,
            fit: "none", wrap: true, objectName: "texto " + n,
            bullet: it.bullet ? (it.ordered ? { type: "number", indent: 14 } : { indent: 14 }) : undefined });
        }
      }
      if (s.notes) sl.addNotes(s.notes);
    }
    fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
    await pres.writeFile({ fileName: outFile });
    console.log("ok:", outFile, `(${slides.length} slides)`);
  } finally {
    await browser.close();
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
  }
})().catch((e) => { console.error(e); process.exit(1); });
