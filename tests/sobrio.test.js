// R12 (OC-004): textos sobrios y sin adornos de IA (datos falsos; hoy = 05-12).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { abrirApp, githubFalso, hasta } = require("./app.js");

const raiz = path.join(__dirname, "..");
const fuente = ["script.js", "index.html"].map(f => fs.readFileSync(path.join(raiz, f), "utf8")).join("\n");
const css = fs.readFileSync(path.join(raiz, "styles.css"), "utf8");
const g = (id, d, amt, cat = "antojos") => ({ id, d, t: 1, amt, cur: "Bs", cat, note: "", r: 100 });

// frases que no deben estar en ningún texto de la app
const PROHIBIDO = [
  [/Claude|\bIA\b/, "nombra a la IA"],
  [/Bien ahí|¡/, "felicita"],
  [/escurre|sin que la sientas|antagonista/, "sermonea"],
  [/hormiga|chiquitas/, "concepto de moda"],
  [/✓|✔/, "símbolo decorativo"],
  [/Privado y solo tuyo/, "frase de venta"],
  [/Marca el monto, elige categoría y anota/, "repite lo que ya se ve"]
];
for (const [re, por] of PROHIBIDO) {
  test(`ningún texto ${por} (${re.source})`, () => {
    const visible = fuente.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ""); // los comentarios no se ven
    const m = visible.match(re);
    assert.equal(m, null, "encontrado: " + (m && visible.slice(Math.max(0, m.index - 30), m.index + 40)));
  });
}

test("compras chicas: el aviso dice el dato y nada más", async () => {
  const app = abrirApp(githubFalso({ rate: 100, quick: [], budget: 0, cats: [{ id: "antojos", label: "Antojos" }],
    expenses: [g("a", "2026-12-05", 200), g("b", "2026-12-04", 200), g("c", "2026-12-03", 200)] }), { hoy: "2026-12-05" });
  await hasta(() => app("data !== null"));
  const h = app('document.querySelector("#app").innerHTML').replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
  assert.match(h, /3 compras chicas en Antojos: \$6\.00 este mes\./);
});

test("sin raya de color al costado, recuadro punteado ni llama", () => {
  assert.doesNotMatch(css, /border-left:\s*[1-9]/, "raya de color al costado");
  assert.doesNotMatch(css, /dashed/, "recuadro punteado");
  assert.doesNotMatch(fuente, /ic\("flame"/, "llama en la racha");
  assert.doesNotMatch(fuente, /ic\("bug"/, "bicho en el aviso");
});
