// R7 (OC-002 B): los pagos de deudas no cuentan como gasto del día a día (datos falsos).
// Gasto diario: $10 hoy. Deuda: $50 hoy. Todo a tasa 100.
const test = require("node:test");
const assert = require("node:assert/strict");
const { abrirApp, githubFalso, hasta } = require("./app.js");

const g = (id, cat, amt) => ({ id, d: "2026-12-05", t: 1, amt, cur: "Bs", cat, note: id, r: 100 });

async function abrir() {
  const gh = githubFalso({ rate: 100, quick: [], budget: 100, cats: [{ id: "antojos", label: "Antojos" }, { id: "otros", label: "Otros" }],
    expenses: [g("bodega", "antojos", 1000), g("intereses", "deudas", 5000)] });
  const app = abrirApp(gh, { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  return { app, html: () => app('document.querySelector("#app").innerHTML').replace(/\s+/g, " ") };
}

test("la categoría Deudas y pagos existe aunque el archivo no la tenga", async () => {
  const { app } = await abrir();
  assert.ok(app('data.cats.some(c => c.id === "deudas" && c.label === "Deudas y pagos")'));
});

test("hoy, semana, mes y techo cuentan solo el gasto diario ($10, no $60)", async () => {
  const { html } = await abrir();
  const h = html();
  assert.match(h, /hoy <b>\$10\.00<\/b>/);
  assert.match(h, /esta semana <b>\$10\.00<\/b>/);
  assert.match(h, /class="week-num">\$10\.00</);
  assert.match(h, /este mes \$10\.00/);
  assert.match(h, /Llevas \$10\.00 de/);
  assert.doesNotMatch(h, /\$60\.00/);
});

test("el desglose no lista la deuda, pero aparece aparte", async () => {
  const { html } = await abrir();
  const ledger = html().split('class="ledger"')[1].split("</section>")[0];
  assert.doesNotMatch(ledger.split("debt-line")[0], /Deudas y pagos/);
  assert.match(html(), /Pagos de deudas este mes <b>\$50\.00<\/b>/);
});

test("resumen copiable e historial: total diario $10 y deudas aparte $50", async () => {
  const { app } = await abrir();
  const txt = app('monthSummaryText("2026-12")');
  assert.match(txt, /Total: \$10\.00/);
  assert.match(txt, /Pagos de deudas: \$50\.00/);
  app('openHist("2026-12")');
  const sum = app('document.querySelector("#h-sum").innerHTML');
  assert.match(sum, /\$10\.00/);
  assert.match(sum, /Pagos de deudas \$50\.00/);
});
