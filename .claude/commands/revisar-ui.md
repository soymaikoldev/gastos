---
description: Revisar la interfaz con capturas (teléfono, claro y oscuro) contra las reglas de estilo y de uso
argument-hint: [pantallas o flujo a revisar; vacío = toda la app]
---

Qué revisar: $ARGUMENTS

1. Lee `CLAUDE.md` (reglas de estilo y de uso del proyecto) y `privado/docs/01-alcance.md`.
2. **Arma un entorno de capturas. Nunca uses datos reales ni la sesión del usuario.**
   - Copia la app a la carpeta temporal y agrega datos inventados que cubran: vacío, normal, muchos,
     textos largos y montos grandes. Si la app habla con un servidor, simúlalo (un `fetch` falso).
   - Usa Chrome o Edge sin ventana, con un perfil aparte:
     `--headless=new --user-data-dir=<temporal> --window-size=500,<alto> --virtual-time-budget=4000 --screenshot=<archivo>`.
     Ojo: no baja de unos 500 px de ancho. Para páginas largas usa una ventana alta, no desplaces la página
     (las capturas con desplazamiento salen en blanco).
   - Borra el almacenamiento local en cada captura, para que una no herede el estado de la anterior.
   - Captura **en modo claro y en modo oscuro**.
3. Captura cada pantalla y cada estado: inicial, vacío, con datos, ventanas abiertas, errores, avisos.
   **Mira cada captura.** No supongas cómo se ve algo por el código.
4. Revisa esta lista, en las capturas y en el código:
   - **Estilo:** las reglas de `CLAUDE.md` (colores, letra, íconos, espacios).
   - **Contraste:** texto normal de al menos 4,5:1 contra su fondo. Calcúlalo con los colores del CSS;
     no lo adivines.
   - **Dedo:** lo que se toca mide al menos 44 px; borrar no queda pegado a otro botón.
   - **Toques:** cuenta los toques de las 3 tareas principales y compáralos con la regla del proyecto.
   - **Estados:** vacío, error, sin conexión, textos largos que se corten, números grandes.
   - **Capas:** avisos que una ventana pueda tapar; ventanas que no quepan en la pantalla.
   - **Accesibilidad básica:** botones con nombre, campos con etiqueta, foco visible.
   - **Huellas de IA:** lista todos los textos que dibuja la app y busca: frases que felicitan ("¡Bien!",
     "Bien ahí"), que sermonean ("se te escurre…"), conceptos de moda, frases de venta, textos que nombran
     a la IA ("Pídele a Claude"), ayudas que repiten lo que ya se ve, símbolos decorativos (✓, emojis).
     En lo visual: avisos con raya de color al costado, recuadros punteados, degradados, sombras de
     colores e íconos de "gamificación" (llamas, trofeos). Propón el texto corto que dice solo el dato.
5. Escribe el reporte en `privado/docs/revision-ui-AAAA-MM-DD.md` y resúmelo en el chat. Por cada hallazgo:
   captura, gravedad (alta, media o baja) y propuesta.
   - **Defecto de algo ya entregado** (rompe el estilo o un requisito): se arregla como error con `/depurar`,
     sin orden de cambio.
   - **Mejora nueva:** va por `/cambio`.
6. No cambies código en este comando. Anota en `privado/docs/estado.md` qué se encontró y qué sigue.
