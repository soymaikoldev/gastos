---
description: Ejecutar la siguiente tarea del plan con verificación y commit
argument-hint: [número de tarea opcional, ej. 2.1]
---

Tarea: $ARGUMENTS (si viene vacío, la primera tarea sin marcar en `privado/docs/03-plan.md`).

1. Lee `privado/docs/estado.md` y la tarea. Confirma que está dentro de `privado/docs/01-alcance.md`.
2. Si es código con lógica: escribe primero la prueba, ejecútala y comprueba que **falla**;
   luego implementa lo mínimo para que pase. Si es infraestructura: haz el respaldo o
   snapshot antes de cambiar nada.
3. Ejecuta el "Se comprueba con:" de la tarea. **Lee la salida completa.**
   - Si pasa: marca [x], haz commit (`feat: ...`, `fix: ...`, en español) y cuenta la evidencia
     en 2 o 3 líneas.
   - Si falla: no lo maquilles. Pasa a `/depurar` o explica qué falta.
4. Prohibido decir "debería funcionar", "listo" o "perfecto" sin una prueba ejecutada en este mensaje.
5. Actualiza `privado/docs/estado.md`. Si quedan tareas, di cuál sigue; si no, sugiere `/entrega`.
