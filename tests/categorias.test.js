// R5 (OC-001): la franja de categorías sale ordenada por uso de los últimos 30 días (datos falsos).
const test = require("node:test");
const assert = require("node:assert/strict");
const { abrirApp, githubFalso, hasta } = require("./app.js");

const CATS = ["comida", "transporte", "mercado", "antojos", "datos", "salud", "casa", "otros"];
const gasto = (cat, d, i) => ({ id: cat + d + i, d, amt: 100, cur: "Bs", cat, note: "", r: 100 });
const varios = (cat, n, d) => Array.from({ length: n }, (_, i) => gasto(cat, d, i));

async function abrir(expenses, hoy = "2026-12-05") {
  const gh = githubFalso({ rate: 100, quick: [], budget: 0, cats: CATS.map(id => ({ id, label: id })), expenses });
  const app = abrirApp(gh, { hoy });
  await hasta(() => app("data !== null"));
  // orden en que la app dibujó los botones de categoría
  const franja = () => [...app('document.querySelector("#app").innerHTML').matchAll(/data-cat="([^"]+)"/g)].map(m => m[1]);
  return { app, franja };
}

test("la más usada en 30 días sale primera; empates en el orden de siempre", async () => {
  const { franja } = await abrir([...varios("antojos", 5, "2026-12-01"), ...varios("datos", 3, "2026-11-28"), ...varios("otros", 1, "2026-11-25"), ...varios("comida", 1, "2026-11-20")]);
  assert.deepEqual(franja(), ["antojos", "datos", "comida", "otros", "transporte", "mercado", "salud", "casa", "deudas"], "Deudas y pagos (OC-002) se agrega al final");
});

test("sin gastos en los últimos 30 días: orden de siempre", async () => {
  const { franja } = await abrir(varios("otros", 4, "2026-10-01"));
  assert.deepEqual(franja(), [...CATS, "deudas"]);
});

test("lo de hace más de 30 días no cuenta", async () => {
  const { franja } = await abrir([...varios("casa", 9, "2026-10-20"), ...varios("salud", 1, "2026-12-04")]);
  assert.equal(franja()[0], "salud");
});

test("el orden no cambia mientras la app sigue abierta (los botones no se mueven bajo el dedo)", async () => {
  const { app, franja } = await abrir(varios("antojos", 2, "2026-12-01"));
  const antes = franja();
  for (let i = 0; i < 4; i++) app(`amtStr = "10"; catSel = "casa"; add();`);
  assert.equal(app("data.expenses.length"), 6, "se anotaron los 4 gastos");
  assert.deepEqual(franja(), antes);
});
