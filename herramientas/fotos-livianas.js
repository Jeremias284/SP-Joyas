/* =========================================================
   SP JOYAS — Fotos livianas para las tarjetas
   ---------------------------------------------------------
   Crea en fotos/mini/ una versión chica de cada foto de fotos/ (unos 45 KB en vez de 105).
   La página muestra la chica en las tarjetas y la original al abrir la foto.
   Las fotos que se suben desde el panel no pasan por acá.

   Uso (desde la carpeta del proyecto):
       node herramientas/fotos-livianas.js
   Solo procesa fotos nuevas o modificadas. importar-fotos.js lo ejecuta solo al terminar.
   ========================================================= */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");

const FOTOS = path.join(__dirname, "..", "fotos");
const MINI = path.join(FOTOS, "mini");

const lista = { 800: [], 440: [] }; // tamaño máximo → fotos (portada y logo se ven más chicos)
(function recorrer(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const src = path.join(dir, e.name);
    if (e.isDirectory()) { if (src !== MINI) recorrer(src); continue; }
    if (!e.name.endsWith(".jpg") || e.name === "compartir.jpg") continue;
    const rel = path.relative(FOTOS, src), dst = path.join(MINI, rel);
    if (fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= fs.statSync(src).mtimeMs) continue;
    lista[rel.startsWith("portada") || rel === "logo.jpg" ? 440 : 800].push({ src, dst });
  }
})(FOTOS);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "spj-mini-"));
const tandas = [];
for (const [max, fotos] of Object.entries(lista)) for (let i = 0; i < fotos.length; i += 170) tandas.push({ max, fotos: fotos.slice(i, i + 170) });
Promise.all(tandas.map((t, n) => new Promise(listo => {
  const archivo = path.join(tmp, `lista-${n}.json`);
  fs.writeFileSync(archivo, JSON.stringify(t.fotos));
  execFile("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(__dirname, "optimizar.ps1"),
    "-Lista", archivo, "-Max", t.max, "-Calidad", "60"], { maxBuffer: 64 * 1024 * 1024 }, (err, salida) => {
    const errores = String(salida).split(/\r?\n/).filter(l => l.startsWith("ERROR"));
    errores.forEach(l => console.error(l));
    if (err || errores.length) process.exitCode = 1;
    if (err) console.error(err.message);
    listo();
  });
}))).then(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
  const todas = [...lista[800], ...lista[440]], hechas = todas.filter(f => fs.existsSync(f.dst));
  console.log(`Fotos livianas: ${hechas.length} de ${todas.length} creadas en fotos/mini/.`);
});
