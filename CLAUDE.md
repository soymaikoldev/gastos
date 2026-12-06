# gastos

Cliente: **Maikol (proyecto propio)** · Tipo: **software** · Tamaño: **M** (desde OC-002) · Idioma con el cliente: **es** · Inicio: 2026-12-05

## Contexto
Lo hace una sola persona (Maikol) con Claude Code. No escribe código a mano, así que
**tú programas y tú verificas**. Explica en español, corto y sin jerga.

## Dónde está todo
- `privado/docs/estado.md`: **léelo primero en cada sesión**; actualízalo al terminar. Es la memoria del proyecto.
- `privado/docs/00-brief.md`: qué quiere el cliente y por qué.
- `privado/docs/01-alcance.md`: lo que se entrega y lo que NO, con criterios de aceptación. Es el contrato.
- `privado/docs/02-diseno.md`: cómo se construye (solo tamaños M y L).
- `privado/docs/03-plan.md`: tareas con casillas.
- `privado/docs/cambios/`: órdenes de cambio (OC-001, OC-002...).

## Flujo (comandos)
`/descubrimiento` → `/plan` → `/construir` → `/entrega`
Cuando haga falta: `/cambio`, `/depurar`, `/revisar-ui` (capturas en claro y oscuro contra las reglas de estilo y de uso) y `/forense` (sistemas heredados sin documentación).

Tamaño S: brief, alcance y plan en una página; sin diseño.
Tamaño M: todos los documentos, cortos.
Tamaño L: todos los documentos completos, con riesgos y respaldo.

## Reglas
1. **El alcance manda.** Antes de construir algo, búscalo en `privado/docs/01-alcance.md`.
   Si no está ahí, NO lo hagas: avisa y propón `/cambio`.
2. **Pruebas antes de decir "listo".** No digas que algo funciona sin haber ejecutado,
   en este mismo mensaje, el comando que lo demuestra. Muestra la evidencia.
   Si no se puede verificar, dilo.
3. **Primero la causa, después el arreglo.** Ante un error, reprodúcelo y encuentra
   la causa raíz antes de tocar código (ver `/depurar`).
4. **Una pregunta a la vez**, y solo si la respuesta cambia lo que se construye.
   Lo demás lo decides tú: explica por qué y deja que Maikol lo corrija.
5. **Nada de secretos en git.** Claves, tokens y contraseñas van en `.env` (ignorado).
   El hook de pre-commit lo revisa.
6. **Commits pequeños**, uno por tarea del plan, con mensajes en español.
7. Antes de borrar, sobrescribir, publicar o enviar algo al cliente: **pregunta**.
8. Al cerrar la sesión, actualiza `privado/docs/estado.md`: qué se hizo, qué sigue y qué está bloqueado.

## Propio de Mis Gastos
- Es el cascarón de https://soymaikoldev.github.io/gastos/ (repo **PÚBLICO**: nada personal aquí; los documentos van en `privado/`).
- `privado/` es otro repo git, **privado**: `soymaikoldev/gastos-privado`. Cuando cambies algo ahí, haz commit y push dentro de `privado/`.
- Los datos viven en `gastos.json` del repo privado `soymaikoldev/content-hub-data`; el token está en `localStorage` (`hub.token`). Nunca pongas datos ni tokens en este repo.
- **Cada cambio publicado exige subir la versión de caché en `sw.js` (`const C`)**; si no, el teléfono sigue viendo la versión vieja.
- Estilo: neutros tibios, un solo acento verde `#1f6a47`, íconos lucide, pesos ≤600 y grilla de 4px. No volver a emojis ni a tarjetas teal.
- La regla de la app: anotar un gasto tiene que tomar 2 toques. No agregues fricción a la captura.
- Textos: cortos y con el dato. No felicitan ni sermonean, no nombran a la IA, sin símbolos decorativos (✓, emojis). Avisos sin raya de color al costado y estados vacíos sin recuadro punteado (OC-004; lo revisa `tests/sobrio.test.js`).
