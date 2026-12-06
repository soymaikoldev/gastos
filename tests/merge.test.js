// Pruebas de la mezcla entre la copia del teléfono y la de GitHub (datos falsos).
// Correr con: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const { mergeData } = require("../merge.js");

const g = (id, d, amt = 1) => ({ id, d, amt, cur: "Bs", cat: "otros", note: id });
const ids = data => data.expenses.map(e => e.id).sort();
const doc = (expenses, extra = {}) => ({ rate: 100, quick: [], budget: 0, cats: [], expenses, ...extra });

test("los dos agregaron: se quedan ambos (el caso del bug)", () => {
  const base = ["a", "b"];
  const local = doc([g("a", "2026-11-01"), g("b", "2026-11-02"), g("tel", "2026-12-05")]);
  const remote = doc([g("a", "2026-11-01"), g("b", "2026-11-02"), g("pc", "2026-12-04")]);
  assert.deepEqual(ids(mergeData(base, local, remote)), ["a", "b", "pc", "tel"]);
});

test("borré uno en el teléfono y otro agregó en la PC: sigue borrado y aparece el nuevo", () => {
  const base = ["a", "b"];
  const local = doc([g("a", "2026-11-01")]);
  const remote = doc([g("a", "2026-11-01"), g("b", "2026-11-02"), g("pc", "2026-12-04")]);
  assert.deepEqual(ids(mergeData(base, local, remote)), ["a", "pc"]);
});

test("se borró en la PC y el teléfono no lo tocó: no revive", () => {
  const base = ["a", "b"];
  const local = doc([g("a", "2026-11-01"), g("b", "2026-11-02")]);
  const remote = doc([g("a", "2026-11-01")]);
  assert.deepEqual(ids(mergeData(base, local, remote)), ["a"]);
});

test("nadie cambió nada: queda igual", () => {
  const base = ["a", "b"];
  const local = doc([g("a", "2026-11-01"), g("b", "2026-11-02")]);
  const remote = doc([g("a", "2026-11-01"), g("b", "2026-11-02")]);
  assert.deepEqual(ids(mergeData(base, local, remote)), ["a", "b"]);
});

test("sin base conocida: no se pierde nada (une las dos)", () => {
  const local = doc([g("a", "2026-11-01"), g("tel", "2026-12-05")]);
  const remote = doc([g("a", "2026-11-01"), g("pc", "2026-12-04")]);
  assert.deepEqual(ids(mergeData(null, local, remote)), ["a", "pc", "tel"]);
});

test("la configuración (tasa, rápidos, techo) se toma del teléfono", () => {
  const local = doc([], { rate: 1081, budget: 200, quick: [{ id: "q1" }] });
  const remote = doc([], { rate: 999, budget: 0, quick: [] });
  const m = mergeData([], local, remote);
  assert.equal(m.rate, 1081); assert.equal(m.budget, 200); assert.deepEqual(m.quick, [{ id: "q1" }]);
});

test("queda ordenado del más nuevo al más viejo y sin repetidos", () => {
  const base = ["a"];
  const local = doc([g("x", "2026-12-01"), g("a", "2026-11-01")]);
  const remote = doc([g("a", "2026-11-01"), g("y", "2026-12-03")]);
  const m = mergeData(base, local, remote);
  assert.deepEqual(m.expenses.map(e => e.id), ["y", "x", "a"]);
});

test("no modifica las copias originales", () => {
  const local = doc([g("a", "2026-11-01")]);
  const remote = doc([g("b", "2026-11-02")]);
  const antes = JSON.stringify([local, remote]);
  mergeData(null, local, remote);
  assert.equal(JSON.stringify([local, remote]), antes);
});

// OC-002 A: editar un gasto no se pierde si justo hay un conflicto
test("edité un gasto en el teléfono y hubo conflicto: gana mi edición", () => {
  const base = ["a"];
  const local = doc([{ ...g("a", "2026-11-01"), cat: "comida", u: 2000 }]);
  const remote = doc([g("a", "2026-11-01"), g("pc", "2026-12-04")]);
  const m = mergeData(base, local, remote);
  assert.equal(m.expenses.find(e => e.id === "a").cat, "comida");
  assert.deepEqual(ids(m), ["a", "pc"]);
});

test("el otro lado editó más tarde: gana la edición del otro lado", () => {
  const local = doc([{ ...g("a", "2026-11-01"), note: "mía", u: 1000 }]);
  const remote = doc([{ ...g("a", "2026-11-01"), note: "suya", u: 3000 }]);
  assert.equal(mergeData(["a"], local, remote).expenses[0].note, "suya");
});
