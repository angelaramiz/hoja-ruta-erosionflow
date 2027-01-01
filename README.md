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

- `datos/proyecto.json`: nombre, descripción, roles, zona horaria, términos prohibidos y decisiones de Angel.
- `datos/ruta.json`: hitos, fases y criterios.
- `datos/avance.json`: avance reportado por dev_mine (openbot-pm_vm).
- `datos/validaciones.json`: validaciones firmadas por mine (PM de los mods de Angel).
- `datos/capturas/`: capturas de evidencia de las fases verificadas.
- `datos/cambios.json`: historial de cambios al plan.
- `datos/parches.json`: parches menores firmados (vacío al inicio).
- `datos/validador_ed25519.pub`: clave pública del validador. La privada no está en el repositorio.

## Decisiones de Angel

`datos/proyecto.json` puede traer `decisiones` (lista de `pregunta`, `recomendacion`, `recomendado` y `estado`), `titulo_decisiones` y `leyenda_decisiones`. Si hay decisiones, la página muestra la sección visible «Decisiones de Angel» antes de los hitos.

## Plan

- Hitos 1 a 6 y 19 detallados: motores base de materiales y aleaciones, estructuras modulares, temperatura real (con gravedad solo para líquidos y canales de colada), procesos y recetas, potencia mecánica y transmisión, contaminación, y mantenimiento (H19, que se muestra después de H6).
- Hitos 7, 18 y 8 detallados, en ese orden: Edad de Piedra (H7), Edad del Cobre o Calcolítico (H18) y Edad del Bronce (H8). El orden visible depende del campo orden; los ids no se renumeran.
- Hitos 9 a 17 en esquema: eras restantes hasta la era moderna, integración opcional mediante capabilities y conceptos futuros. Ya están definidas las fases del convertidor Bessemer fijo (H12-F2) y de las tuberías de LinePipes del tier refractario (H16-F2). También están definidos los tres niveles de ladrillo refractario (H9-F2, H11-F2 y H12-F3). H19 es el motor base de mantenimiento (decisión 17). La minería temprana está definida en H1-F6, H7-F6, H18-F4, H8-F7 y H9-F3 (decisión 18). H16 es el add-on aparte «LinePipes × ErosionFlow», que incluye el desgaste y mantenimiento de LinePipes en H16-F3 (decisión 19). El autocrafteo físico por estaciones está definido en H8-F8, H9-F4, H10-F2, H11-F3, H12-F4 y H13-F2 (decisión 20). Los marcos por era están definidos en H7-F7 (madera), H18-F5 (cobre) y H9-F5 (hierro).

## Parches menores

Las correcciones, los errores y los ajustes se registran como parches menores en `datos/parches.json`. Quien verifica firma cada parche con:

```
node herramientas/validar-parche.mjs --datos borrador.json --clave /ruta/fuera/del/proyecto/validador_ed25519.pem
```

El formato del borrador está al inicio de `herramientas/validar-parche.mjs`. La firma Ed25519 cubre todo el parche, incluidas sus capturas. Los parches aparecen en su propia sección; el conteo de avance solo incluye las fases de los hitos. Si se altera un parche o una de sus capturas, la construcción falla.
