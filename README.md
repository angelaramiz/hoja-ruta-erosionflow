# Hoja de ruta — Multibloques modulares (ErosionFlow)

Sitio estático que muestra el avance del mod de multibloques modulares construido sobre ErosionFlow (Forge 1.20.1), en el repo base https://github.com/angelaramiz/Mods (carpeta `HydroTerra/`). dev_mine (openbot-pm_vm) registra el avance y mine (PM de los mods de Angel) verifica cada fase de principio a fin y la marca como hecha con firma Ed25519 y capturas de evidencia.

## Uso

```bash
node herramientas/construir.mjs      # valida los datos y genera public/
node --test pruebas/*.test.mjs       # pruebas
node herramientas/plan.mjs --ayuda   # cambios al plan
node herramientas/avance.mjs --ayuda # actualizar avance
```

La guía completa está en `COMO-USAR.md`.

## Publicación (Render, sitio estático)

- Build: `node herramientas/construir.mjs`
- Publish: `public`
- Si los datos tienen un error, la construcción falla y Render conserva la versión anterior.
- `public/` se genera y no se guarda en git. `datos/capturas/` sí se guarda junto con `datos/validaciones.json`.

## Archivos

- `datos/proyecto.json`: nombre, descripción, roles, zona horaria, términos prohibidos y decisiones pendientes de Angel.
- `datos/ruta.json`: hitos, fases y criterios.
- `datos/avance.json`: avance reportado por dev_mine (openbot-pm_vm).
- `datos/validaciones.json`: validaciones firmadas por mine (PM de los mods de Angel).
- `datos/capturas/`: capturas de evidencia de las fases verificadas.
- `datos/cambios.json`: historial de cambios al plan.
- `datos/parches.json`: parches menores firmados (vacío al inicio).
- `datos/validador_ed25519.pub`: clave pública del validador. La privada no está en el repositorio.

## Decisiones pendientes de Angel

`datos/proyecto.json` puede traer `decisiones` (lista de `pregunta`, `recomendacion`, `recomendado` y `estado`), `titulo_decisiones` y `leyenda_decisiones`. Si hay decisiones, la página muestra la sección visible «Decisiones pendientes de Angel» antes de los hitos.

## Plan

- Hitos 1 a 3 detallados: Piezas básicas (F1–F5), Motores básicos y transmisión (F1–F6) y Temperatura real (F1–F9).
- Hitos 4 a 10 en esquema, cada uno con una fase provisional «Esquema: fases por detallar». El Hito 10 es «Conceptos futuros: por definir con Angel».

## Parches menores

Las correcciones, los errores y los ajustes se registran como parches menores en `datos/parches.json`. Quien verifica firma cada parche con:

```
node herramientas/validar-parche.mjs --datos borrador.json --clave /ruta/fuera/del/proyecto/validador_ed25519.pem
```

El formato del borrador está al inicio de `herramientas/validar-parche.mjs`. La firma Ed25519 cubre todo el parche, incluidas sus capturas. Los parches aparecen en su propia sección; el conteo de avance solo incluye las fases de los hitos. Si se altera un parche o una de sus capturas, la construcción falla.
