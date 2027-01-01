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
  assert.match(html, /0 de 53 fases hechas/);
  assert.doesNotMatch(html, /data-estado="hecha"/);
  const i = html.indexOf('id="decisiones"');
  assert.ok(i > 0 && i < html.indexOf('class="hitos"'), "las decisiones van antes de los hitos");
  assert.equal((html.slice(i, html.indexOf('class="hitos"')).match(/>Provisional</g) || []).length, 8);
  assert.equal((html.slice(i, html.indexOf('class="hitos"')).match(/>Decidido por Angel</g) || []).length, 1);
  assert.ok(html.includes("potencia mecánica y la energía"));
  const vals = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "validaciones.json"), "utf8"));
  assert.equal(vals.validaciones.length, 0);
  fs.rmSync(salida, { recursive: true, force: true });
});

test("no quedan referencias ajenas al proyecto fuera de la integración con LinePipes", () => {
  const permitidas = [/Integración opcional con LinePipes/, /estilo de placas industriales de LinePipes/, /con y sin LinePipes/, /pruebas con y sin LinePipes/];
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
