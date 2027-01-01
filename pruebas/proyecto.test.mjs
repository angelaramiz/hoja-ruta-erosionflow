import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const MOTOR = path.resolve(new URL("..", import.meta.url).pathname);

test("la hoja de multibloques modulares muestra título, hitos, decisiones y ninguna fase hecha", () => {
  const salida = fs.mkdtempSync(path.join(os.tmpdir(), "hoja-erosionflow-"));
  const r = spawnSync(process.execPath, [path.join(MOTOR, "herramientas", "construir.mjs"), "--salida", salida], { cwd: MOTOR, encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const html = fs.readFileSync(path.join(salida, "index.html"), "utf8");
  assert.match(html, /<title>Hoja de ruta — Multibloques modulares \(ErosionFlow\)<\/title>/);
  for (const n of ["Motor de materiales y aleaciones", "Motor de estructuras modulares", "Motor de temperatura real", "Motor de potencia mecánica y transmisión", "Edad de Piedra", "Conceptos futuros: por definir con Angel"]) assert.ok(html.includes(n), n);
  assert.match(html, /0 de 55 fases hechas/);
  assert.doesNotMatch(html, /data-estado="hecha"/);
  const i = html.indexOf('id="decisiones"');
  assert.ok(i > 0 && i < html.indexOf('class="hitos"'), "las decisiones van antes de los hitos");
  assert.ok(html.slice(i, html.indexOf('class="hitos"')).includes("<h2 id=\"t-decisiones\">Decisiones de Angel</h2>"));
  assert.equal((html.slice(i, html.indexOf('class="hitos"')).match(/>Provisional</g) || []).length, 0);
  assert.equal((html.slice(i, html.indexOf('class="hitos"')).match(/>Decidido por Angel</g) || []).length, 9);
  assert.ok(html.includes("potencia mecánica y la energía"));
  const vals = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "validaciones.json"), "utf8"));
  assert.equal(vals.validaciones.length, 0);
  fs.rmSync(salida, { recursive: true, force: true });
});

test("no quedan referencias ajenas al proyecto fuera de la integración con LinePipes", () => {
  const permitidas = [/placas metálicas remachadas como las de LinePipes/, /Integración opcional con LinePipes/, /estilo de placas industriales de LinePipes/, /con y sin LinePipes/, /pruebas con y sin LinePipes/];
  const archivos = [];
  const rec = d => { for (const n of fs.readdirSync(d)) { const f = path.join(d, n); if (n === ".git" || n === "public" || n === "node_modules" || n === "proyecto.test.mjs") continue; if (fs.statSync(f).isDirectory()) rec(f); else archivos.push(f); } };
  rec(MOTOR);
  for (const f of archivos) {
    if (/\.(png|jpe?g|webp)$/i.test(f)) continue;
    for (const linea of fs.readFileSync(f, "utf8").split("\n")) {
      if (!/linepipe/i.test(linea)) continue;
      assert.ok(permitidas.some(p => p.test(linea)), path.relative(MOTOR, f) + ": " + linea.trim());
    }
  }
});

test("la hoja de ruta refleja las nueve decisiones de Angel", () => {
  const proyecto = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "proyecto.json"), "utf8"));
  assert.equal(proyecto.decisiones.length, 9);
  for (const d of proyecto.decisiones) assert.equal(d.estado, "Decidido por Angel", d.pregunta);
  const plan = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "ruta.json"), "utf8"));
  const texto = id => {
    for (const h of plan.hitos) {
      if (id === h.id) return [h.nombre, h.objetivo].concat(h.fases.filter(f => !f.cancelada && !f.cancelado).flatMap(f => [f.nombre, f.logro, ...f.criterios.filter(c => !c.cancelado).map(c => c.texto)])).join(" ");
      for (const f of h.fases) if (id === f.id) return [f.nombre, f.logro, ...f.criterios.filter(c => !c.cancelado).map(c => c.texto)].join(" ");
    }
    throw new Error(id);
  };
  for (const re of [/manivelas/i, /poleas/i, /engranes/i, /contrapesos/i, /vapor/i]) assert.match(texto("H5"), re);
  for (const id of ["H3", "H4", "H5", "H6", "H7", "H8", "H9", "H10", "H11", "H12"]) assert.doesNotMatch(texto(id), /fuerza humana o animal|agua, viento o animales|energía animal, con/i);
  for (const re of [/1,200 °C/, /2,000 °C/, /y=-40/, /escoria/, /configurable/]) assert.match(texto("H3-F6"), re);
  assert.match(texto("H3-F1"), /fórmulas simples/);
  assert.match(texto("H4-F3"), /multiplicador global/);
  assert.match(texto("H6"), /viento/);
  for (let n = 7; n <= 15; n++) assert.match(texto("H" + n), /estilo visual de esta era/);
});
