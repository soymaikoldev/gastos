// R2: "Ver historial" abre en el último mes que tenga gastos (datos falsos).
const test = require("node:test");
const assert = require("node:assert/strict");
const { abrirApp, githubFalso, hasta, g, inicial } = require("./app.js");

async function abrirHistorial(expenses, hoy) {
  const gh = githubFalso({ ...inicial(), expenses });
  const app = abrirApp(gh, { hoy });
  await hasta(() => app("data !== null"));
  app("verHistorial()");
  return app("histMonth");
}

test("mes nuevo sin gastos: abre en el último mes con gastos", async () => {
  assert.equal(await abrirHistorial([g("a", "2026-11-24"), g("b", "2026-10-02")], "2026-12-05"), "2026-11");
});

test("si el mes actual tiene gastos: abre en el mes actual", async () => {
  assert.equal(await abrirHistorial([g("a", "2026-12-01"), g("b", "2026-11-24")], "2026-12-05"), "2026-12");
});

test("sin ningún gasto: abre en el mes actual", async () => {
  assert.equal(await abrirHistorial([], "2026-12-05"), "2026-12");
});

test("un gasto con fecha futura no hace abrir un mes que aún no llega", async () => {
  assert.equal(await abrirHistorial([g("a", "2027-01-03"), g("b", "2026-11-24")], "2026-12-05"), "2026-11");
});
