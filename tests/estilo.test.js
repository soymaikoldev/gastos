// Reglas de estilo de CLAUDE.md que se pueden comprobar sin navegador.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { abrirApp, githubFalso, hasta, inicial } = require("./app.js");

const EMOJI = /\p{Extended_Pictographic}/u;
const sinEtiquetas = html => html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");

test("sin emojis en el HTML de entrada (pantalla de ingreso incluida)", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const hallado = sinEtiquetas(html).match(EMOJI);
  assert.equal(hallado, null, "emoji encontrado: " + (hallado && hallado[0]));
});

test("sin emojis en lo que dibuja la app", async () => {
  const app = abrirApp(githubFalso({ ...inicial(), goal: { name: "Apto", total: 100, saved: 10, monthly: 5 } }));
  await hasta(() => app("data !== null"));
  const hallado = sinEtiquetas(app('document.querySelector("#app").innerHTML')).match(EMOJI);
  assert.equal(hallado, null, "emoji encontrado: " + (hallado && hallado[0]));
});
