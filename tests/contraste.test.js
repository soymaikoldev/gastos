// R11 (OC-003): contraste calculado desde styles.css, en claro y oscuro (WCAG: texto 4,5:1, gráficos 3:1).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
const vars = bloque => Object.fromEntries([...bloque.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6,8})/g)].map(m => [m[1], m[2]]));
const claro = vars(css.match(/:root\{([\s\S]*?)\}/)[1]);
const oscuro = { ...claro, ...vars(css.match(/:root\[data-theme="dark"\]\{([\s\S]*?)\}/)[1]) };

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const alfa = h => (h.length === 9 ? parseInt(h.slice(7), 16) / 255 : 1);
const sobre = (fg, bg, p = alfa(fg)) => { const a = rgb(fg), b = rgb(bg); return "#" + a.map((x, i) => Math.round(x * p + b[i] * (1 - p)).toString(16).padStart(2, "0")).join(""); };
const lum = h => rgb(h).map(x => x / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

for (const [tema, v] of [["claro", claro], ["oscuro", oscuro]]) {
  const casos = [
    ["texto tenue sobre el fondo", v.faint, v.paper, 4.5],
    ["texto tenue sobre ventanas", v.faint, v["paper-2"], 4.5],
    ["texto tenue sobre campos (placeholder)", v.faint, v.sunk, 4.5],
    ["texto secundario sobre el fondo", v.muted, v.paper, 4.5],
    ["texto sobre el botón verde (Bs/$ activo)", v["on-acc"] || "#ffffff", v.acc, 4.5],
    ["verde sobre el fondo (enlaces)", v.acc, v.paper, 4.5],
    ["verde sobre categoría marcada", v.acc, sobre(v.acc, v.paper, 0.12), 4.5],
    ["rojo sobre la nota de gasto hormiga", v.leak, sobre(v.leak, v.paper, 0.08), 4.5],
    ["barra de bolívares contra su riel (gráfico)", sobre(v["bs-tone"], v.sunk), v.sunk, 3]
  ];
  for (const [que, fg, bg, min] of casos) {
    test(`${tema}: ${que} ≥ ${min}:1`, () => {
      const r = ratio(fg.slice(0, 7), bg);
      assert.ok(r >= min, `${r.toFixed(2)}:1 (${fg} sobre ${bg})`);
    });
  }
}
