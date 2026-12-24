/* =========================================================
   SP JOYAS — Importar fotos al catálogo
   ---------------------------------------------------------
   Lee las carpetas de fotos-originales/ y arma el catálogo solo:

     fotos-originales/
       (carpeta raíz opcional, ej. "SP JOYAS Y ACCESORIOS")/
         MUJER | HOMBRES | UNISEX /
           CATEGORÍA /                     ej. AROS, RUANAS
             MATERIAL /  (opcional)        ej. PLATA 925, ACERO BLANCO → secciones
             SUBCATEGORÍA / (opcional)     ej. ACCESORIOS/ABANICOS → categoría "Abanicos"
               fotos

   Nombre de cada foto:  CÓDIGO y/o PRECIO, ej. "SP-M-AROPLATA-N01.$14200.jpg"
   - Varias fotos con el mismo código = un producto con varias fotos.
   - Sin código: se crea uno automático (SP-H-GORR-01, …).

   Qué hace:
   1. Convierte HEIC/HEIF, achica a 1000 px y guarda JPG livianos en fotos/.
   2. Reescribe el catálogo en productos.js (la parte CONFIG no se toca).
   3. Regenera supabase/setup.sql con todos los productos.
   4. Deja un reporte en herramientas/reporte-importacion.txt.

   Uso (desde la carpeta del proyecto):
       node herramientas/importar-fotos.js
   Solo procesa fotos nuevas o modificadas; el resto lo reutiliza.
   ========================================================= */
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");
const convertHeic = require("heic-convert");

const ROOT = path.join(__dirname, "..");
const ORIG = path.join(ROOT, "fotos-originales");
const SALIDA = path.join(ROOT, "fotos");
const PRODUCTOS = path.join(ROOT, "productos.js");
const REPORTE = path.join(__dirname, "reporte-importacion.txt");
const MARCA = "/* ===== CATÁLOGO GENERADO por herramientas/importar-fotos.js — no editar a mano: se reescribe al importar ===== */";

const LINEAS = {
  mujer:  { id: "mujer",  nombre: "Mujer",  letra: "M", bajada: "Joyas, bijouterie, marroquinería y accesorios para armar tu look" },
  hombre: { id: "hombre", nombre: "Hombre", letra: "H", bajada: "Accesorios prácticos y con estilo para el día a día" },
  unisex: { id: "unisex", nombre: "Unisex", letra: "U", bajada: "Para vos, para tu pareja, para quien quieras" }
};
const ORDEN_LINEAS = ["mujer", "hombre", "unisex"];
const ES_MATERIAL = /^(PLATA|ACERO|ORO|ALPACA|BRONCE|BA[ÑN]ADO|ENCHAPADO|DORADO|PLATEADO|CUERO)\b/i;
const ACENTOS = { MARROQUINERIA: "Marroquinería", QUIRURGICO: "Quirúrgico", PANUELOS: "Pañuelos", RINONERAS: "Riñoneras" };
const EXT_FOTO = /\.(jpe?g|png|webp|heic|heif)$/i;

/* ---------- utilidades de texto ---------- */
const sinAcentos = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const slug = s => sinAcentos(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function titulo(s) {
  if (!s || !s.trim()) return "";
  return s.trim().split(/\s+/).map((w, i) => {
    const key = sinAcentos(w).toUpperCase();
    if (ACENTOS[key]) return i === 0 ? ACENTOS[key] : ACENTOS[key].toLowerCase();
    if (/^\d/.test(w) || /^(XL|XXL|SP)$/i.test(w)) return w.toUpperCase();
    const low = w.toLowerCase();
    return i === 0 ? low[0].toUpperCase() + low.slice(1) : low;
  }).join(" ");
}
// "Aros" → "Aro", "Lapiceras personalizadas" → "Lapicera personalizada"
const singular = s => s.split(" ").map(w => /[^aeiou][ao]s$/i.test(w) ? w.slice(0, -1) : w).join(" ");
const natural = (a, b) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });

/* ---------- tipo real de archivo (por sus bytes, no por la extensión) ---------- */
function tipoReal(file) {
  const fd = fs.openSync(file, "r"); const b = Buffer.alloc(16); fs.readSync(fd, b, 0, 16, 0); fs.closeSync(fd);
  if (b[0] === 0xff && b[1] === 0xd8) return "jpg";
  if (b.slice(0, 4).toString("hex") === "89504e47") return "png";
  if (b.slice(0, 4).toString() === "RIFF" && b.slice(8, 12).toString() === "WEBP") return "webp";
  if (b.slice(4, 8).toString() === "ftyp" && /hei|hev|mif1|msf1/.test(b.slice(8, 12).toString())) return "heic";
  return null;
}

/* ---------- 1. Recorrer carpetas ---------- */
const dirs = p => fs.readdirSync(p, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort(natural);
const archivos = p => fs.readdirSync(p, { withFileTypes: true }).filter(e => e.isFile()).map(e => e.name).sort(natural);
const lineaDe = nombre => {
  const n = sinAcentos(nombre).toUpperCase();
  if (/^MUJER/.test(n)) return "mujer";
  if (/^HOMBRE/.test(n)) return "hombre";
  if (/^UNISEX/.test(n)) return "unisex";
  return null;
};

if (!fs.existsSync(ORIG)) { console.error("No existe la carpeta fotos-originales/"); process.exit(1); }
let base = ORIG;
while (!dirs(base).some(lineaDe) && dirs(base).length === 1) base = path.join(base, dirs(base)[0]);

const avisos = [];
const categorias = {}; // lineId → Map(catNombre → { nombre, items: [{file, material}] })

function agregar(lineId, catNombre, material, carpeta) {
  const cats = (categorias[lineId] ||= new Map());
  const cat = cats.get(catNombre) || { nombre: catNombre, items: [] };
  cats.set(catNombre, cat);
  for (const f of archivos(carpeta)) {
    const full = path.join(carpeta, f);
    const tipo = tipoReal(full);
    if (!tipo) { if (!/^(desktop\.ini|thumbs\.db|\.ds_store)$/i.test(f)) avisos.push(`Ignorado (no es una foto): ${path.relative(base, full)}`); continue; }
    cat.items.push({ file: full, name: f, tipo, material });
  }
  return cat;
}

for (const lineaDir of dirs(base)) {
  const lineId = lineaDe(lineaDir);
  if (!lineId) { avisos.push(`Carpeta ignorada (no es Mujer/Hombre/Unisex): ${lineaDir}`); continue; }
  const pLinea = path.join(base, lineaDir);
  for (const catDir of dirs(pLinea)) {
    const pCat = path.join(pLinea, catDir);
    const catNombre = titulo(catDir);
    agregar(lineId, catNombre, null, pCat);                // fotos sueltas en la categoría
    for (const sub of dirs(pCat)) {
      const pSub = path.join(pCat, sub);
      if (ES_MATERIAL.test(sub)) {                          // AROS / PLATA 925 → sección "Plata 925"
        agregar(lineId, catNombre, titulo(sub), pSub);
        for (const sub2 of dirs(pSub)) agregar(lineId, catNombre, titulo(sub), path.join(pSub, sub2));
      } else {                                              // ACCESORIOS / ABANICOS → categoría "Abanicos"
        const subNombre = titulo(sub);
        agregar(lineId, subNombre, null, pSub);
        for (const sub2 of dirs(pSub)) {
          if (ES_MATERIAL.test(sub2)) agregar(lineId, subNombre, titulo(sub2), path.join(pSub, sub2));
          else agregar(lineId, titulo(sub2), null, path.join(pSub, sub2));
        }
      }
    }
  }
}

/* ---------- 2. Armar productos ---------- */
const precioDe = n => { const m = n.match(/\$\s*([\d.]+)/); return m ? Number(m[1].replace(/\./g, "")) || null : null; };
const codigoDe = n => { const m = n.match(/SP-[A-Z0-9]+(?:-[A-Z0-9]+)*/i); return m ? m[0].toUpperCase() : null; };
const nombreLibre = n => n
  .replace(EXT_FOTO, "").replace(/\$\s*[\d.]+/g, "").replace(/IMG_\d+/gi, "")
  .replace(/^[A-Z]\.\d+_?/i, "").replace(/\(\d+\)/g, "").replace(/[_.]+/g, " ").replace(/\s+/g, " ").trim();

const usados = new Set();
const catalogo = [];
const trabajos = []; // fotos a convertir

for (const lineId of ORDEN_LINEAS) {
  const cats = categorias[lineId];
  if (!cats) continue;
  const L = LINEAS[lineId];
  const linea = { id: L.id, nombre: L.nombre, bajada: L.bajada, subcategorias: [] };
  for (const cat of [...cats.values()].sort((a, b) => natural(a.nombre, b.nombre))) {
    if (!cat.items.length) { avisos.push(`Categoría sin fotos (no se muestra): ${L.nombre} / ${cat.nombre}`); continue; }
    const catId = slug(`${lineId}-${cat.nombre}`);
    const sing = singular(cat.nombre);
    const abrev = sinAcentos(cat.nombre).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
    const grupos = new Map(); // clave → { codigo, items }
    let auto = 0;
    for (const it of cat.items) {
      const codigo = codigoDe(it.name);
      let clave;
      if (codigo) clave = "C:" + codigo;
      else {
        const libre = nombreLibre(it.name);
        clave = libre ? `L:${(it.material || "")}:${libre.toLowerCase()}:${precioDe(it.name) || ""}` : "F:" + it.file;
      }
      const g = grupos.get(clave) || { codigo, items: [] };
      g.items.push(it);
      grupos.set(clave, g);
    }
    const productos = [];
    for (const g of grupos.values()) {
      const primero = g.items[0];
      const material = primero.material;
      let codigo = g.codigo;
      let nombre;
      if (codigo) {
        const sufijo = codigo.split("-").pop();
        nombre = `${sing}${material ? " de " + material.toLowerCase() : ""} · ${sufijo}`;
      } else {
        do { auto++; codigo = `SP-${L.letra}-${abrev}-${String(auto).padStart(2, "0")}`; } while (usados.has(codigo));
        const libre = titulo(nombreLibre(primero.name) || "");
        if (!libre || /^\d+$/.test(libre)) nombre = `${sing} ${String(auto).padStart(2, "0")}`;
        else {
          // "Negra con blanca" → "Gorra negra con blanca"; "Riñonera" queda igual
          const raiz = sinAcentos(sing).toLowerCase().slice(0, 4);
          nombre = sinAcentos(libre).toLowerCase().startsWith(raiz) ? libre
            : `${sing} ${/^(XL|XXL|\d)/.test(libre) ? libre : libre[0].toLowerCase() + libre.slice(1)}`;
        }
        if (g.items.length > 1) avisos.push(`Agrupé ${g.items.length} fotos sin código como un solo producto (${codigo} "${nombre}"): ${g.items.map(i => i.name).join(" | ")}`);
      }
      if (usados.has(codigo)) { avisos.push(`Código repetido en otra categoría, se renombró: ${codigo}`); codigo += "-B"; }
      usados.add(codigo);

      const precios = [...new Set(g.items.map(i => precioDe(i.name)).filter(Boolean))];
      if (precios.length > 1) avisos.push(`${codigo}: tiene fotos con precios distintos (${precios.map(p => "$" + p).join(", ")}). Usé $${precios[0]}; revisalo en el panel.`);
      const precio = precios[0] || null;
      if (!precio) avisos.push(`${codigo} (${nombre}): sin precio en el nombre del archivo; completarlo desde el panel.`);

      const fotos = g.items.map((it, i) => {
        const rel = `fotos/${lineId}/${slug(cat.nombre)}/${codigo.toLowerCase()}${i ? "-" + (i + 1) : ""}.jpg`;
        trabajos.push({ it, dst: path.join(ROOT, rel) });
        return rel;
      });
      const desc = `${sing}${material ? " de " + material.toLowerCase() : ""}. Consultá por WhatsApp colores, medidas y disponibilidad.`;
      productos.push({ codigo, stock: null, nombre, desc, precio, img: fotos[0], ...(fotos.length > 1 ? { fotos } : {}), ...(material ? { material } : {}) });
    }
    // Plata 925 primero, después el resto de los materiales, después lo que no tiene material
    const ordenMat = m => !m ? "zz" : /plata/i.test(m) ? "a" : "b" + m;
    productos.sort((a, b) => natural(ordenMat(a.material), ordenMat(b.material)) || natural(a.codigo, b.codigo));
    linea.subcategorias.push({ id: catId, nombre: cat.nombre, productos });
  }
  catalogo.push(linea);
}

/* ---------- 3. Convertir y optimizar fotos (solo las nuevas o modificadas) ---------- */
(async () => {
  const pendientes = trabajos.filter(({ it, dst }) => !fs.existsSync(dst) || fs.statSync(dst).mtimeMs < fs.statSync(it.file).mtimeMs);
  console.log(`Fotos: ${trabajos.length} en total, ${pendientes.length} para procesar.`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "spj-"));
  const lista = [];
  let n = 0;
  for (const { it, dst } of pendientes) {
    let src = it.file;
    if (it.tipo === "heic") {
      try {
        const out = await convertHeic({ buffer: fs.readFileSync(it.file), format: "JPEG", quality: 0.92 });
        src = path.join(tmp, `h${n++}.jpg`);
        fs.writeFileSync(src, Buffer.from(out));
      } catch (e) { avisos.push(`No se pudo convertir HEIC: ${it.name} (${e.message})`); continue; }
      process.stdout.write(".");
    }
    lista.push({ src, dst });
  }
  if (lista.length) {
    console.log(`\nAchicando ${lista.length} fotos…`);
    const listaFile = path.join(tmp, "lista.json");
    fs.writeFileSync(listaFile, JSON.stringify(lista), "utf8");
    const res = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(__dirname, "optimizar.ps1"), "-Lista", listaFile],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    res.split(/\r?\n/).filter(l => l.startsWith("ERROR")).forEach(l => avisos.push("No se pudo optimizar: " + l.split("\t")[1] + " — " + l.split("\t")[2]));
  }
  fs.rmSync(tmp, { recursive: true, force: true });

  // Productos cuya foto principal no se pudo generar: se muestran sin foto
  for (const l of catalogo) for (const s of l.subcategorias) for (const p of s.productos) {
    const ok = (p.fotos || [p.img]).filter(f => fs.existsSync(path.join(ROOT, f)));
    if (!ok.length) { p.img = null; delete p.fotos; }
    else { p.img = ok[0]; if (p.fotos) p.fotos = ok; if (p.fotos && p.fotos.length < 2) delete p.fotos; }
  }

  // Borrar fotos optimizadas que ya no corresponden a ningún producto. Solo en las carpetas de productos
  // (mujer, hombre, unisex): el logo, los íconos y fotos/portada/ no se tocan
  const vigentes = new Set(trabajos.map(t => path.normalize(t.dst)));
  const limpiar = d => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { limpiar(p); if (!fs.readdirSync(p).length) fs.rmdirSync(p); }
      else if (!vigentes.has(path.normalize(p))) fs.unlinkSync(p);
    }
  };
  for (const l of ORDEN_LINEAS) limpiar(path.join(SALIDA, l));

  /* ---------- 4. Escribir productos.js (se conserva CONFIG) ---------- */
  let js = fs.readFileSync(PRODUCTOS, "utf8");
  const corte = js.indexOf(MARCA) >= 0 ? js.indexOf(MARCA) : js.indexOf("/* Imágenes genéricas");
  if (corte < 0) throw new Error("No encontré dónde empieza el catálogo en productos.js");
  const total = catalogo.reduce((a, l) => a + l.subcategorias.reduce((b, s) => b + s.productos.length, 0), 0);
  js = js.slice(0, corte) + MARCA + `
/* ${total} productos importados de fotos-originales/ el ${new Date().toLocaleDateString("es-AR")}.
   Cada producto: codigo, stock (null = sin dato; 0 = sin stock), nombre, desc, precio (null = a consultar),
   img (foto principal), fotos (todas, si hay más de una), material (sección dentro de la categoría).
   Precio, stock y descripción se editan desde el panel de administrador (Supabase). */
const CATALOGO = ${JSON.stringify(catalogo, null, 2)};
`;
  fs.writeFileSync(PRODUCTOS, js);

  /* ---------- 5. SQL de Supabase ---------- */
  require("./generar-sql.js");

  /* ---------- Versiones livianas para las tarjetas (fotos/mini/) ---------- */
  require("./fotos-livianas.js");

  /* ---------- 6. Reporte ---------- */
  const resumen = catalogo.map(l => `${l.nombre}: ` + l.subcategorias.map(s => `${s.nombre} (${s.productos.length})`).join(", ")).join("\n");
  fs.writeFileSync(REPORTE, `SP Joyas — Importación de fotos (${new Date().toLocaleString("es-AR")})\n\n${total} productos.\n\n${resumen}\n\nPARA REVISAR (${avisos.length}):\n${avisos.map(a => "- " + a).join("\n")}\n`);
  console.log(`\n✔ ${total} productos en ${catalogo.reduce((a, l) => a + l.subcategorias.length, 0)} categorías.`);
  console.log(resumen);
  console.log(`\n${avisos.length} avisos para revisar en herramientas/reporte-importacion.txt`);
})().catch(e => { console.error("ERROR:", e.message); process.exit(1); });
