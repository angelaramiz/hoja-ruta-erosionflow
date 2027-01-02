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
  assert.match(html, /29 de 101 fases hechas/);
  assert.match(html, /data-estado="hecha"/);
  const i = html.indexOf('id="decisiones"');
  assert.ok(i > 0 && i < html.indexOf('class="hitos"'), "las decisiones van antes de los hitos");
  assert.ok(html.slice(i, html.indexOf('class="hitos"')).includes("<h2 id=\"t-decisiones\">Decisiones de Angel</h2>"));
  assert.equal((html.slice(i, html.indexOf('class="hitos"')).match(/>Provisional</g) || []).length, 0);
  assert.equal((html.slice(i, html.indexOf('class="hitos"')).match(/>Decidido por Angel</g) || []).length, 9);
  assert.equal((html.slice(i, html.indexOf('class="hitos"')).match(/>Decidido por Angel \(31-dic-2026\)</g) || []).length, 11);
  assert.ok(html.includes("potencia mecánica y la energía"));
  const vals = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "validaciones.json"), "utf8"));
  assert.equal(vals.validaciones.length, 29);
  fs.rmSync(salida, { recursive: true, force: true });
});

test("no quedan referencias ajenas al proyecto fuera de la integración con LinePipes", () => {
  const permitidas = [/Sin LinePipes instalado, el avance a la Edad del Bronce/, /tuberías de cobre de LinePipes/, /tuberías de líquidos de LinePipes tienen un tier refractario/, /tier refractario de LinePipes/, /LinePipes transporta metal fundido con tuberías de líquidos del tier refractario/, /Sin LinePipes, el metal fundido/, /tubería de líquidos de LinePipes del tier refractario/, /tuberías de LinePipes del tier refractario/i, /¿Cómo transporta LinePipes el metal fundido\?/, /placas metálicas remachadas como las de LinePipes/, /Integración opcional con LinePipes/, /estilo de placas industriales de LinePipes/, /con y sin LinePipes/, /pruebas con y sin LinePipes/, /las tuberías de LinePipes tienen mantenimiento por corrosión/, /el add-on aparte da a las tuberías de LinePipes mantenimiento/, /las tuberías de LinePipes del tier refractario/i, /desgaste y mantenimiento de LinePipes/i, /tier refractario de LinePipes|LinePipes del tier refractario/i, /Cómo transporta LinePipes/, /Add-on aparte: integración LinePipes × ErosionFlow/, /El add-on aparte conecta los puertos de las estructuras con LinePipes/, /Corrosión u oxidación y taponamiento en las tuberías de LinePipes y en los canales/, /El desgaste de las tuberías de LinePipes no va en el núcleo de ErosionFlow/, /¿Dónde vive la integración con LinePipes\?/, /requiere LinePipes y ErosionFlow/, /Ni el mod base de LinePipes ni el núcleo de ErosionFlow/, /no se agregan al mod base de LinePipes/, /tuberías Ender de LinePipes pierdan condición/, /Sin el add-on, LinePipes funciona igual/, /El mod base de LinePipes tiene su propia «banca automática»/, /Las líneas de autocrafteo de ErosionFlow pueden usar tuberías de LinePipes mediante el add-on aparte/];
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
  assert.ok(proyecto.decisiones.length >= 9);
  for (const d of proyecto.decisiones.slice(0, 9)) assert.equal(d.estado, "Decidido por Angel", d.pregunta);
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

test("la hoja de ruta refleja el convertidor Bessemer y el transporte de metal fundido", () => {
  const proyecto = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "proyecto.json"), "utf8"));
  assert.equal(proyecto.decisiones.length, 20);
  for (const d of proyecto.decisiones.slice(9)) assert.equal(d.estado, "Decidido por Angel (31-dic-2026)", d.pregunta);
  assert.equal(proyecto.decisiones[13].recomendacion, "Minería con bloques normales de Minecraft: se descartan por completo los mini-bloques o voxels, tanto en mena como en roca, con cualquier herramienta.");
  const plan = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "ruta.json"), "utf8"));
  const casos = [
    ["H3", "H3-F11", [/gravedad solo aplica a líquidos/i, /más altos a los más bajos/, /No hay un motor general de gravedad/, /canales de colada/i, /ladrillo.*refractari/]],
    ["H12", "H12-F2", [/multibloque fijo/, /boca superior/, /toberas/, /soplador movido a vapor/, /1,600 °C/, /frágil/, /válvula de sangrado lateral/, /redstone/, /escoria/, /ningún bloque real se mueve/]],
    ["H16", "H16-F2", [/tier refractario/, /tuberías metálicas normales se funden/, /tapa la tubería/, /aislamiento/, /romper el tapón/]]
  ];
  for (const [h, f, reglas] of casos) {
    const fase = plan.hitos.find(x => x.id === h).fases.find(x => x.id === f && !x.cancelada && !x.cancelado);
    assert.ok(fase, f + " debe estar en " + h);
    assert.equal(fase.origen, "Decidido por Angel (31-dic-2026)");
    const texto = [fase.nombre, fase.logro, ...fase.criterios.filter(c => !c.cancelado).map(c => c.texto)].join(" ");
    for (const re of reglas) assert.match(texto, re, f);
  }
});

test("la Edad del Cobre va entre Piedra y Bronce y desbloquea las tuberías de cobre", () => {
  const plan = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "ruta.json"), "utf8"));
  const proyecto = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "proyecto.json"), "utf8"));
  const orden = [...plan.hitos].filter(h => !h.cancelado).sort((a, b) => a.orden - b.orden).map(h => h.id);
  assert.deepEqual(orden.slice(orden.indexOf("H7"), orden.indexOf("H7") + 3), ["H7", "H18", "H8"]);
  assert.deepEqual([...orden].sort(), Array.from({ length: 20 }, (_, i) => "H" + (i + 1)).sort());
  const h = id => plan.hitos.find(x => x.id === id);
  const t = id => JSON.stringify(h(id));
  assert.equal(h("H18").nombre, "Edad del Cobre (Calcolítico)");
  assert.deepEqual(h("H18").depende_de, ["H7"]);
  assert.deepEqual(h("H8").depende_de, ["H18"]);
  for (const re of [/cobre nativo/, /malaquita/i, /1,085 °C/, /horno de arcilla/, /fuelle/, /moldes abiertos/, /más blando que el bronce/, /tuberías de cobre de LinePipes/, /Sahure/, /2500 a\. C\./, /estilo visual de esta era/]) assert.match(t("H18"), re);
  for (const f of h("H18").fases) assert.equal(f.origen, f.id === "H18-F5" ? "Decidido por Angel (1-ene-2027)" : "Decidido por Angel (31-dic-2026)");
  assert.match(h("H8").objetivo, /aleación de cobre y estaño/);
  for (const re of [/se desbloquean las tuberías de cobre de LinePipes para ítems y líquidos \(tier de cobre\)|Las tuberías de cobre de LinePipes, tanto de ítems como de líquidos \(tier de cobre\), se desbloquean en la Edad del Cobre/, /Sahure/, /2500 a\. C\./]) assert.match(t("H16"), re);
  const d = proyecto.decisiones.find(d => d.pregunta === "¿Hay una era entre la Edad de Piedra y la Edad del Bronce?");
  assert.equal(d.estado, "Decidido por Angel (31-dic-2026)");

  const salida = fs.mkdtempSync(path.join(os.tmpdir(), "hoja-erosionflow-cobre-"));
  try {
    const r = spawnSync(process.execPath, [path.join(MOTOR, "herramientas", "construir.mjs"), "--salida", salida], { cwd: MOTOR, encoding: "utf8" });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const html = fs.readFileSync(path.join(salida, "index.html"), "utf8");
    assert.ok(html.indexOf('id="H7"') < html.indexOf('id="H18"') && html.indexOf('id="H18"') < html.indexOf('id="H8"'));
    for (const id of orden) assert.ok(html.includes('<span class="hid">Hito ' + id.slice(1) + '</span> <span class="hnombre">' + h(id).nombre + '</span>'), id);
  } finally {
    fs.rmSync(salida, { recursive: true, force: true });
  }
});

test("la hoja de ruta refleja los tres niveles de ladrillo refractario y la regla de rendimiento", () => {
  const proyecto = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "proyecto.json"), "utf8"));
  const [ref, rend] = proyecto.decisiones.slice(14);
  for (const d of [ref, rend]) assert.equal(d.estado, "Decidido por Angel (31-dic-2026)", d.pregunta);
  assert.ok(ref.recomendacion.includes("70/30"));
  assert.match(rend.recomendacion, /solo para bloques activos/);
  const plan = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "ruta.json"), "utf8"));
  const fase = id => {
    for (const h of plan.hitos) for (const f of h.fases) if (f.id === id && !f.cancelada && !h.cancelado) return f;
    throw new Error(id);
  };
  const texto = id => [fase(id).nombre, fase(id).logro, ...fase(id).criterios.filter(c => !c.cancelado).map(c => c.texto)].join(" ");
  for (const [id, reglas] of [
    ["H9-F2", [/70 %/, /chamota/, /molde de madera/, /1,200 °C/, /1,500 °C/, /bajo horno/, /canales de colada/]],
    ["H11-F2", [/2 % de cal/, /1,450 °C/, /1,600 °C/, /hornos de coque/, /Bessemer/, /Siemens-Martin/]],
    ["H12-F3", [/magnesita/, /dolomita/, /1,600 °C/, /horno industrial/, /H15/]],
    ["H12-F2", [/no se puede construir sin ladrillo de sílice/]],
    ["H16-F2", [/H11-F2/, /H12-F3/, /sílice/, /magnesita o dolomita/]],
    ["H3-F10", [/bloques calientes/, /mB/, /por chunk/, /No hay voxels ni mini-bloques/]]
  ]) for (const re of reglas) assert.match(texto(id), re, id);
  assert.ok(fase("H11-F2").depende_de.includes("H9-F2"));
  assert.ok(fase("H12-F3").depende_de.includes("H11-F2"));
  assert.ok(fase("H12-F2").depende_de.includes("H11-F2"));
  assert.ok(fase("H16-F2").depende_de.includes("H11-F2"));
});

test("la hoja de ruta refleja el motor de mantenimiento, la minería temprana y el add-on de LinePipes", () => {
  const proyecto = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "proyecto.json"), "utf8"));
  const plan = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "ruta.json"), "utf8"));
  const [mant, mineria, addon] = proyecto.decisiones.slice(16);
  for (const d of [mant, mineria, addon]) assert.equal(d.estado, "Decidido por Angel (31-dic-2026)", d.pregunta);
  assert.match(mant.recomendacion, /pilar central/);
  assert.match(mant.recomendacion, /nunca en el mod base de LinePipes/);
  assert.match(mineria.recomendacion, /Techopolis 3/);
  assert.match(mineria.recomendacion, /escombro fijo/);
  assert.match(addon.recomendacion, /add-on aparte/);
  assert.match(addon.recomendacion, /excepción a la decisión 1/);
  const h = id => plan.hitos.find(x => x.id === id);
  const fase = id => { for (const x of plan.hitos) for (const f of x.fases) if (f.id === id && !f.cancelada) return f; throw new Error(id); };
  const texto = id => [fase(id).nombre, fase(id).logro, ...fase(id).criterios.filter(c => !c.cancelado).map(c => c.texto)].join(" ");
  const orden = [...plan.hitos].filter(x => !x.cancelado).sort((a, b) => a.orden - b.orden).map(x => x.id);
  assert.deepEqual(orden.slice(5, 9), ["H6", "H19", "H20", "H7"]);
  assert.deepEqual(h("H19").depende_de, ["H3", "H5"]);
  assert.equal(h("H19").fases.filter(f => !f.cancelada).length, 6);
  assert.match(texto("H19-F1"), /Nunca baja al azar/);
  assert.match(texto("H19-F3"), /pieza más débil/);
  assert.match(texto("H19-F4"), /correctivo cuesta más/);
  assert.match(texto("H19-F6"), /no hay escaneos globales por tick/);
  assert.doesNotMatch(texto("H19-F2"), /tuberías de LinePipes y en los canales/);
  for (const [id, reglas] of [
    ["H1-F6", [/finitas/, /caliza/, /basalto/, /granito/, /pobre, normal o rico/, /cerca del punto de aparición/]],
    ["H7-F6", [/Era Cero/, /pico de asta/, /batea/, /fracturado/, /vapor y humo/]],
    ["H18-F4", [/malaquita/, /cuaderno de rocas/]],
    ["H8-F7", [/roca dura/, /canales de lavado/, /prospección/]],
    ["H8-F6", [/malacate/]],
    ["H9-F3", [/puntales|postes y vigas/i, /escombro fijos/, /ventilación/]],
    ["H16-F3", [/solo en el add-on aparte/, /solo con transferencias reales/, /25 %/, /0 %/, /lingote de hierro/, /por tier/, /NBT antiguos cargan al 100 %/]]
  ]) for (const re of reglas) assert.match(texto(id), re, id);
  assert.match(h("H16").nombre, /Add-on aparte/);
  assert.ok(fase("H18-F3").criterios.find(c => c.id === "H18-F3-C5").cancelado);
});

test("la hoja de ruta refleja el autocrafteo físico por estaciones", () => {
  const proyecto = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "proyecto.json"), "utf8"));
  const plan = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "ruta.json"), "utf8"));
  const d = proyecto.decisiones[19];
  assert.equal(d.estado, "Decidido por Angel (31-dic-2026)");
  for (const re of [/físico y por estaciones/, /AE2/, /Create/, /banca automática/, /decisión 14/, /decisión 16/]) assert.match(d.recomendacion, re);
  const fase = id => { for (const h of plan.hitos) for (const f of h.fases) if (f.id === id && !f.cancelada) return f; throw new Error(id); };
  const texto = id => [fase(id).nombre, fase(id).logro, ...fase(id).criterios.filter(c => !c.cancelado).map(c => c.texto)].join(" ");
  for (const h of ["H7","H18"]) assert.match(JSON.stringify(plan.hitos.find(x => x.id === h)), /todavía no existe ninguna automatización/, h);
  for (const [id, reglas] of [
    ["H8-F8", [/martinete/i, /rueda de agua/, /torque/, /plantillas/]],
    ["H9-F4", [/hierro/, /rueda de agua/, /plantillas/]],
    ["H10-F2", [/eje de transmisión/, /troqueles/, /bandas/]],
    ["H11-F3", [/prensa de moldes/, /vapor/, /moldes/]],
    ["H12-F4", [/rieles o transportadores/, /tarjetas perforadas/]],
    ["H13-F2", [/motores eléctricos/, /compuertas lógicas/i, /contactores/]]
  ]) {
    for (const re of [...reglas, /H19/, /sin voxels ni mini-bloques/, /solo mientras está activa/]) assert.match(texto(id), re, id);
    const deps = fase(id).depende_de;
    assert.ok(deps.some(x => x.startsWith("H5-")), id + " H5");
    assert.ok(deps.some(x => x.startsWith("H19-")), id + " H19");
  }
  assert.match(texto("H16-F1"), /banca automática/);
});

test("la Era Cero es un hito propio antes de la Edad de Piedra", () => {
  const plan = JSON.parse(fs.readFileSync(path.join(MOTOR, "datos", "ruta.json"), "utf8"));
  const h = id => plan.hitos.find(x => x.id === id);
  const orden = [...plan.hitos].filter(x => !x.cancelado).sort((a, b) => a.orden - b.orden).map(x => x.id);
  assert.equal(h("H20").nombre, "Era Cero (pedernal y supervivencia a mano)");
  assert.equal(orden.indexOf("H20") + 1, orden.indexOf("H7"));
  assert.deepEqual(h("H20").depende_de, ["H1"]);
  assert.ok(h("H7").depende_de.includes("H20"));
  assert.ok(h("H7").depende_de.includes("H6"));
  assert.equal(h("H20").fases.length, 6);
  for (const f of h("H20").fases) assert.equal(f.origen, "Decidido por Angel (1-ene-2027)");
  const f2 = h("H20").fases.find(f => f.id === "H20-F2");
  for (const re of [/piedras sueltas/, /pedernal/, /arcilla/, /cobre nativo/, /a mano/]) assert.match(f2.criterios[0].texto, re);
  const f6 = h("H7").fases.find(f => f.id === "H7-F6");
  assert.ok(f6.criterios.find(c => c.id === "H7-F6-C1").cancelado);
  assert.match(f6.criterios.find(c => c.id === "H7-F6-C1").motivo_cancelacion, /H20-F2-C1/);
  assert.match(f6.logro, /H20-F2-C1/);
});
