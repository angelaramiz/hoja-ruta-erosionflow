import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { verificarParche, idParche } from "../herramientas/validar-parche.mjs";
import { cargarClavePublica } from "../herramientas/comun.mjs";

const MOTOR = path.resolve(new URL("..", import.meta.url).pathname);
const leer = (dir, n) => JSON.parse(fs.readFileSync(path.join(dir, "datos", n), "utf8"));
function copia() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "hoja-parches-"));
  const dir = path.join(base, "proyecto");
  fs.cpSync(MOTOR, dir, { recursive: true, filter: s => !/(^|\/)(\.git|public|node_modules)$/.test(path.relative(MOTOR, s)) });
  return { base, dir };
}
function correr(dir, script, args = []) {
  const r = spawnSync(process.execPath, [path.join(dir, "herramientas", script), ...args], { cwd: dir, encoding: "utf8" });
  return { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
}
const limpiar = c => fs.rmSync(c.base, { recursive: true, force: true });
const parchesDe = dir => fs.existsSync(path.join(dir, "datos", "parches.json")) ? leer(dir, "parches.json").parches : [];

test("los parches menores publicados tienen firma y capturas válidas", () => {
  const c = copia();
  try {
    const { dir } = c;
    const clave = cargarClavePublica(path.join(dir, "datos", "validador_ed25519.pub"));
    const parches = parchesDe(dir);
    for (const p of parches) assert.ok(verificarParche(clave, p), p.version);
    const r = correr(dir, "construir.mjs");
    assert.equal(r.code, 0, r.out);
    const html = fs.readFileSync(path.join(dir, "public", "index.html"), "utf8");
    if (parches.length) {
      assert.match(html, /id="parches"/);
      for (const p of parches) assert.ok(html.includes('id="' + idParche(p.version) + '"'), p.version);
      const orden = [...parches].sort((a, b) => {
        const x = a.version.slice(1).split(".").map(Number), y = b.version.slice(1).split(".").map(Number);
        for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return y[i] - x[i];
        return 0;
      });
      if (orden.length > 1) assert.ok(html.indexOf('id="' + idParche(orden[0].version) + '"') < html.indexOf('id="' + idParche(orden[orden.length - 1].version) + '"'), "los parches más recientes van primero");
    } else {
      assert.doesNotMatch(html, /id="parches"/);
    }
    for (const m of html.matchAll(/<img src="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(dir, "public", m[1])), m[1]);
  } finally { limpiar(c); }
});

test("alterar un parche o su captura impide construir", (t) => {
  const parches = parchesDe(MOTOR);
  if (!parches.length) { t.skip("todavía no hay parches registrados"); return; }
  const cambios = [
    [dir => {
      const d = leer(dir, "parches.json");
      d.parches[0].descripcion = "Texto alterado";
      fs.writeFileSync(path.join(dir, "datos", "parches.json"), JSON.stringify(d));
    }, /firma/],
    [dir => {
      const cap = (leer(dir, "parches.json").parches[0].capturas || [])[0];
      if (!cap) return false;
      fs.writeFileSync(path.join(dir, "datos", cap.archivo), Buffer.from("alterado"));
    }, /sha256/],
    [dir => {
      const cap = (leer(dir, "parches.json").parches[0].capturas || [])[0];
      if (!cap) return false;
      fs.rmSync(path.join(dir, "datos", cap.archivo));
    }, /falta el archivo/],
  ];
  for (const [cambiar, error] of cambios) {
    const c = copia();
    try {
      if (cambiar(c.dir) === false) continue;
      const r = correr(c.dir, "construir.mjs");
      assert.notEqual(r.code, 0);
      assert.match(r.out, error);
    } finally { limpiar(c); }
  }
});
