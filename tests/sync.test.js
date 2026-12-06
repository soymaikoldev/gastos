// Prueba de punta a punta del guardado: carga la app real (merge.js + script.js) con una
// pantalla de mentira y un GitHub falso que responde 409 si el sha está viejo, como el real.
// Datos falsos. Correr con: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const raiz = path.join(__dirname, "..");
const SCRIPT = process.env.SCRIPT_JS || path.join(raiz, "script.js");

function elemento() {
  const base = { classList: { toggle() {}, add() {}, remove() {} }, value: "", open: false };
  return new Proxy(base, {
    get: (t, p) => (p in t ? t[p] : p === "querySelector" ? () => elemento() : typeof p === "string" && /^(addEventListener|showModal|close|getAttribute)$/.test(p) ? () => {} : undefined),
    set: (t, p, v) => { t[p] = v; return true; }
  });
}

function githubFalso(inicial) {
  let n = 1;
  const g = { sha: "s1", doc: JSON.parse(JSON.stringify(inicial)), conflictos: 0 };
  g.escribirDesdeOtroLado = fn => { fn(g.doc); g.sha = "s" + ++n; };
  g.fetch = async (url, opt = {}) => {
    if (!url.includes("api.github.com")) return { ok: false, status: 503, json: async () => ({}) };
    if ((opt.method || "GET") === "GET") {
      const content = Buffer.from(JSON.stringify(g.doc)).toString("base64");
      return { ok: true, status: 200, json: async () => ({ sha: g.sha, content }) };
    }
    const body = JSON.parse(opt.body);
    if (body.sha !== g.sha) { g.conflictos++; return { ok: false, status: 409, json: async () => ({}) }; }
    g.doc = JSON.parse(Buffer.from(body.content, "base64").toString());
    g.sha = "s" + ++n;
    return { ok: true, status: 200, json: async () => ({ content: { sha: g.sha } }) };
  };
  return g;
}

function abrirApp(gh) {
  const store = new Map([["hub.token", "token-de-prueba"]]);
  const document = {
    querySelector: s => (s === "dialog[open]" ? null : elemento()),
    querySelectorAll: () => [],
    documentElement: elemento(),
    activeElement: null
  };
  const ctx = {
    console, Promise, JSON, Date, Math, Number, String, Set, Map, Uint8Array, TextEncoder, TextDecoder,
    btoa, atob, URL,
    setTimeout: (f, ms) => { const t = setTimeout(f, ms); t.unref(); return t; }, clearTimeout,
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    document, navigator: { onLine: true }, window: { addEventListener() {} },
    matchMedia: () => ({ matches: false }), confirm: () => true, alert() {},
    fetch: gh.fetch
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(raiz, "merge.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(SCRIPT, "utf8"), ctx);
  return code => vm.runInContext(code, ctx);
}

const espera = ms => new Promise(r => setTimeout(r, ms));
const hasta = async (cond, ms = 8000) => { const t0 = Date.now(); while (!cond()) { if (Date.now() - t0 > ms) throw new Error("tiempo agotado"); await espera(50); } };
const g = (id, d) => ({ id, d, amt: 100, cur: "Bs", cat: "otros", note: id, r: 100 });
const inicial = () => ({ rate: 100, cats: [{ id: "otros", label: "Otros" }, { id: "antojos", label: "Antojos" }], quick: [], budget: 0, expenses: [g("a", "2026-11-01"), g("b", "2026-11-02")] });
const ids = d => d.expenses.map(e => e.id).sort();

test("app abierta con copia vieja: lo que agregó la PC no se pierde al anotar en el teléfono", async () => {
  const gh = githubFalso(inicial());
  const app = abrirApp(gh);
  await hasta(() => app("data !== null && data.expenses.length === 2"));
  gh.escribirDesdeOtroLado(d => d.expenses.unshift(g("pc", "2026-12-04")));   // Claude carga algo desde la PC
  app(`amtStr = "500"; catSel = "antojos"; add();`);                         // Maikol anota en el teléfono
  await hasta(() => gh.doc.expenses.length >= 4 || gh.conflictos >= 3);
  await hasta(() => !app("saving"));
  assert.ok(gh.conflictos >= 1, "debió haber un conflicto");
  assert.equal(gh.doc.expenses.length, 4, "en GitHub: " + ids(gh.doc).join(","));
  assert.ok(gh.doc.expenses.some(e => e.id === "pc"), "se perdió el gasto de la PC");
  assert.equal(app("data.expenses.length"), 4, "la pantalla también muestra los 4");
});

test("borré en el teléfono mientras la PC agregaba: sigue borrado y aparece lo de la PC", async () => {
  const gh = githubFalso(inicial());
  const app = abrirApp(gh);
  await hasta(() => app("data !== null && data.expenses.length === 2"));
  gh.escribirDesdeOtroLado(d => d.expenses.unshift(g("pc", "2026-12-04")));
  app(`del("b");`);
  await hasta(() => gh.sha !== "s2" || gh.conflictos >= 3);
  await hasta(() => !app("saving"));
  assert.deepEqual(ids(gh.doc), ["a", "pc"]);
});
