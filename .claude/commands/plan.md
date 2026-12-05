---
description: Partir el alcance aprobado en tareas pequeñas y comprobables
---

Requisito: la propuesta está aprobada (revisa `privado/docs/estado.md`). Si no lo está, avisa antes de seguir.

1. Lee `privado/docs/01-alcance.md`, `privado/docs/02-diseno.md` (si existe) y el código o sistema actual.
2. Primero define las piezas: qué archivos, servicios o máquinas se crean o cambian, y qué hace cada uno.
   Una responsabilidad por pieza; sigue los patrones que ya usa el proyecto.
3. Escribe `privado/docs/03-plan.md`:
   - tareas agrupadas; cada una termina en algo que se puede comprobar por sí solo;
   - cada tarea dice **"Se comprueba con:"** (un comando, una prueba o un paso manual concreto)
     y **"Cubre:"** (qué requisito R# atiende);
   - lo que sea preparación o configuración va dentro de la tarea que lo necesita, no aparte;
   - en infraestructura: incluye respaldo o snapshot antes de cada cambio riesgoso y cómo volver atrás.
4. Revisa la cobertura: todo requisito R# tiene al menos una tarea, y ninguna tarea queda
   fuera del alcance. Si encuentras algo fuera, sácalo y propón `/cambio`.
5. Actualiza `privado/docs/estado.md` (fase: construcción) y muestra el plan en 10 líneas o menos.
