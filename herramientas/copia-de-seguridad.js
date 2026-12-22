/* =========================================================
   SP JOYAS — Copia de seguridad
   ---------------------------------------------------------
   Descarga de Supabase a una carpeta de tu PC:
     - todos los productos (también los ocultos), en JSON y en CSV para Excel
     - las ofertas del día
     - las fotos subidas desde el panel

   Uso (desde la carpeta del proyecto):
       node herramientas/copia-de-seguridad.js

   Pide el email y la contraseña de un administrador (no se guardan).
   Si los dejás vacíos, copia solo lo que ve el público (sin productos ocultos).

   Resultado:  copias-de-seguridad/AAAA-MM-DD_HH-MM/
   (esa carpeta no se sube a GitHub)
   ========================================================= */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const readline = require("readline");

const ROOT = path.join(__dirname, "..");

/* ---------- Conexión (la misma de la página, en productos.js) ---------- */
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "productos.js"), "utf8") + ";this.cfg=CONFIG;", ctx);
const URL_SB = (process.env.SPJ_SUPABASE_URL || ctx.cfg.supabase.url || "").replace(/\/$/, "");
const KEY = process.env.SPJ_SUPABASE_KEY || ctx.cfg.supabase.anonKey;
if (!URL_SB || !KEY) { console.error("Falta la conexión a Supabase en productos.js (CONFIG.supabase)."); process.exit(1); }

/* ---------- Preguntar email y contraseña (la contraseña no se muestra) ---------- */
function preguntar(texto, oculto = false) {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (oculto) rl._writeToOutput = s => { if (s.includes(texto)) rl.output.write(s); };
    rl.question(texto, r => { rl.close(); if (oculto) process.stdout.write("\n"); resolve(r.trim()); });
  });
}

async function sb(ruta, { method = "GET", body, token } = {}) {
  const headers = { apikey: KEY };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  const r = await fetch(URL_SB + ruta, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  const data = txt ? JSON.parse(txt) : null;
  if (!r.ok) throw new Error((data && (data.error_description || data.message || data.msg)) || `Error ${r.status}`);
  return data;
}

const csv = v => {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

(async () => {
  console.log("\n  SP Joyas · Copia de seguridad\n");

  /* 1. Ingreso */
  const email = process.env.SPJ_EMAIL ?? await preguntar("  Email de administrador (Enter para omitir): ");
  let token = null;
  if (email) {
    const pass = process.env.SPJ_PASS ?? await preguntar("  Contraseña: ", true);
    try {
      token = (await sb("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password: pass } })).access_token;
      console.log("  ✔ Sesión iniciada (se incluyen los productos ocultos).");
    } catch (e) {
      console.error(`  ✖ No se pudo ingresar: ${e.message}`);
      process.exit(1);
    }
  } else {
    console.log("  Sin sesión: se copian solo los productos visibles.");
  }

  /* 2. Carpeta de destino */
  const d = new Date(), dd = n => String(n).padStart(2, "0");
  const nombre = `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}_${dd(d.getHours())}-${dd(d.getMinutes())}`;
  const destino = path.join(ROOT, "copias-de-seguridad", nombre);
  fs.mkdirSync(path.join(destino, "fotos"), { recursive: true });

  /* 3. Productos */
  const productos = await sb("/rest/v1/productos?select=*&order=orden.asc.nullslast,codigo.asc", { token });
  fs.writeFileSync(path.join(destino, "productos.json"), JSON.stringify(productos, null, 2));
  const cols = ["codigo", "linea", "categoria", "material", "nombre", "precio", "stock", "activo", "descripcion", "img", "updated_at"];
  const filas = [cols.join(";"), ...productos.map(p => cols.map(c => csv(p[c])).join(";"))];
  fs.writeFileSync(path.join(destino, "productos.csv"), "\uFEFF" + filas.join("\r\n")); // BOM: Excel lee bien los acentos
  const ocultos = productos.filter(p => p.activo === false).length;
  console.log(`  ✔ ${productos.length} productos${ocultos ? ` (${ocultos} ocultos)` : ""}.`);

  /* 4. Ofertas del día (tabla nueva con varias; si todavía no existe, la vieja de una sola) */
  let ofertas = [];
  try {
    ofertas = await sb("/rest/v1/ofertas?select=*&order=orden.asc,id.asc", { token });
    fs.writeFileSync(path.join(destino, "ofertas.json"), JSON.stringify(ofertas, null, 2));
    console.log(`  ✔ ${ofertas.length} oferta${ofertas.length === 1 ? "" : "s"} del día.`);
  } catch {
    try {
      const vieja = (await sb("/rest/v1/oferta?select=*", { token }))[0] || null;
      ofertas = vieja ? [vieja] : [];
      fs.writeFileSync(path.join(destino, "ofertas.json"), JSON.stringify(ofertas, null, 2));
      console.log(`  ✔ Oferta del día: ${vieja ? vieja.nombre : "(vacía)"}.`);
    } catch { console.log("  - Ofertas del día: todavía no están en la base."); }
  }

  /* 5. Fotos subidas desde el panel (las del catálogo original ya están en el proyecto, en fotos/) */
  const prefijo = `${URL_SB}/storage/v1/object/public/productos/`;
  // Portadas, galerías (fotos, videos y sus miniaturas), fotos de ofertas y de los productos de cada combo
  const deGaleria = p => (Array.isArray(p.media) ? p.media : []).flatMap(m => [m && m.url, m && m.poster]);
  const deCombo = o => (Array.isArray(o.items) ? o.items : []).map(i => i && i.img);
  const urls = [...new Set([...productos.flatMap(p => [p.img, ...deGaleria(p)]), ...ofertas.flatMap(o => [o.img, ...deCombo(o)])]
    .filter(u => u && u.startsWith(prefijo)))];
  let ok = 0;
  const fallas = [];
  for (const u of urls) {
    const rel = decodeURIComponent(u.slice(prefijo.length));
    try {
      const r = await fetch(u);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const archivo = path.join(destino, "fotos", ...rel.split("/"));
      fs.mkdirSync(path.dirname(archivo), { recursive: true });
      fs.writeFileSync(archivo, Buffer.from(await r.arrayBuffer()));
      ok++;
    } catch (e) { fallas.push(`${rel} (${e.message})`); }
  }
  console.log(`  ✔ ${ok} archivo${ok === 1 ? "" : "s"} (fotos y videos) subido${ok === 1 ? "" : "s"} desde el panel.`);
  if (fallas.length) console.log(`  ⚠ No se pudieron descargar ${fallas.length}: ${fallas.join(", ")}`);

  fs.writeFileSync(path.join(destino, "LEEME.txt"),
`SP Joyas — Copia de seguridad del ${d.toLocaleString("es-AR")}

productos.json   Todos los productos tal como están en Supabase.
productos.csv    Lo mismo, para abrir con Excel.
ofertas.json     Las ofertas del día.
fotos/           Fotos y videos subidos desde el panel (misma carpeta que en Supabase).

Las fotos del catálogo original no se copian acá: están en la carpeta fotos/ del proyecto (y en GitHub).
Para restaurar algo, pedile ayuda a quien mantiene la página: con estos archivos se puede volver a cargar.
`);

  if (token) await sb("/auth/v1/logout", { method: "POST", token }).catch(() => {});
  console.log(`\n  Listo. Copia guardada en: copias-de-seguridad/${nombre}\n`);
})().catch(e => { console.error("\n  ERROR:", e.message); process.exit(1); });
