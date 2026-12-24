/* =========================================================
   SP JOYAS — MODO DE PRUEBA LOCAL (simula Supabase)
   ---------------------------------------------------------
   Sirve para probar el panel de administrador SIN tocar la base real.
   Simula: login, catálogo, edición, creación de productos y subida de fotos.
   Todo queda en memoria: al cerrar este programa, los cambios se pierden
   y la próxima vez arranca desde productos.js.

   Iniciar (desde la carpeta del proyecto):
       node prueba/servidor-prueba.js
   Abrir:  http://localhost:5173
   Usuario y contraseña de prueba: prueba/credenciales-prueba.txt

   ⚠ La carpeta "prueba" es solo para tu PC (Netlify no la publica).
   ========================================================= */
const http = require("http"), fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const PORT = Number(process.env.PORT) || 5173;
const KEY = "clave-publica-de-prueba";
const CRED_FILE = path.join(__dirname, "credenciales-prueba.txt");

/* ---------- Credenciales de prueba (se generan una sola vez) ---------- */
function credenciales() {
  if (fs.existsSync(CRED_FILE)) {
    const t = fs.readFileSync(CRED_FILE, "utf8");
    const email = (t.match(/^Email:\s*(.+)$/m) || [])[1];
    const pass = (t.match(/^Contraseña:\s*(.+)$/m) || [])[1];
    if (email && pass) return { email: email.trim(), pass: pass.trim() };
  }
  const c = { email: "vendedora@prueba.local", pass: crypto.randomBytes(9).toString("base64url") };
  fs.writeFileSync(CRED_FILE,
`SP JOYAS — Credenciales del MODO DE PRUEBA LOCAL
Solo funcionan con "node prueba/servidor-prueba.js" en tu PC.
No sirven para la página real (esa usa el usuario que crees en Supabase).

Email: ${c.email}
Contraseña: ${c.pass}
`);
  return c;
}
const CRED = credenciales();

/* ---------- "Base de datos" en memoria, cargada desde productos.js ---------- */
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "productos.js"), "utf8") + ";this.c=CATALOGO;this.o=CONFIG.oferta;", ctx);
const db = new Map();
let orden = 0;
for (const l of ctx.c) for (const s of l.subcategorias) for (const p of s.productos) {
  orden += 10;
  db.set(p.codigo, {
    codigo: p.codigo, linea: l.id, categoria: s.nombre, material: p.material || null, nombre: p.nombre,
    precio: p.precio ?? null, stock: p.stock ?? null, descripcion: p.desc, img: p.img || null, media: [], orden, activo: true
  });
}
const fotos = new Map(); // ruta → { b: Buffer, tipo }
// Mismos tipos y tamaño máximo que el espacio "productos" de setup.sql
const TIPOS_OK = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime", "video/webm"];
let oferta = { nombre: ctx.o.nombre, descripcion: ctx.o.descripcion, incluye: [...ctx.o.incluye],
  precio_separado: ctx.o.precioSeparado ?? null, precio: ctx.o.precioCombo ?? null, img: ctx.o.img || null };

// Ofertas del día (varias): arranca con la oferta de productos.js, como hace setup.sql
let ofertas = [{ id: 1, ...oferta, items: [], orden: 10, activo: true }];
let ofertaId = 1;
const OFERTA_OK = ["nombre", "descripcion", "incluye", "items", "precio_separado", "precio", "img", "orden", "activo"];
const ofertaInvalida = b => (("nombre" in b || !b.__parcial) && !String(b.nombre ?? "").trim()) ||
  (("descripcion" in b || !b.__parcial) && !String(b.descripcion ?? "").trim()) ||
  ("items" in b && (!Array.isArray(b.items) || b.items.length > 8)); // como ofertas_items_lista

const tokens = new Map(), refreshes = new Map();
const emitir = email => {
  const at = crypto.randomBytes(16).toString("hex"), rt = crypto.randomBytes(16).toString("hex");
  tokens.set(at, { email, exp: Date.now() + 3600e3 });
  refreshes.set(rt, email);
  return { access_token: at, refresh_token: rt, expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, token_type: "bearer" };
};
const usuario = req => {
  const s = tokens.get((req.headers.authorization || "").replace(/^Bearer /, ""));
  return s && s.exp > Date.now() ? s.email : null;
};
const esAdmin = req => usuario(req) === CRED.email;

const json = (res, st, body) => { res.writeHead(st, { "Content-Type": "application/json" }); res.end(body === undefined ? "" : JSON.stringify(body)); };
const leerBytes = req => new Promise(r => { const ch = []; req.on("data", c => ch.push(c)); req.on("end", () => r(Buffer.concat(ch))); });
const leer = async req => { const b = await leerBytes(req); try { return b.length ? JSON.parse(b.toString("utf8")) : {}; } catch { return {}; } };
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const PUBLICOS = { "/": "index.html", "/index.html": "index.html", "/styles.css": "styles.css", "/app.js": "app.js", "/productos.js": "productos.js" };

// Mismas reglas que supabase/setup.sql
const EDITABLES = ["linea", "categoria", "material", "nombre", "precio", "stock", "descripcion", "img", "media", "orden", "activo"];
function validar(b) {
  const entero = v => v === null || (Number.isInteger(v) && v >= 0);
  if ("precio" in b && !entero(b.precio)) return "violates check constraint (precio)";
  if ("stock" in b && !entero(b.stock)) return "violates check constraint (stock)";
  if ("descripcion" in b && !(String(b.descripcion ?? "").trim().length >= 1 && String(b.descripcion).length <= 400)) return "violates check constraint (descripcion)";
  if ("nombre" in b && b.nombre !== null && !(String(b.nombre).trim().length >= 1 && String(b.nombre).length <= 120)) return "violates check constraint (nombre)";
  if ("linea" in b && !["mujer", "hombre", "unisex"].includes(b.linea)) return "violates check constraint (linea)";
  if ("media" in b && (!Array.isArray(b.media) || b.media.length > 10)) return "violates check constraint productos_media_lista";
  return null;
}

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");

  /* --- Fotos subidas (públicas) --- */
  if (u.pathname.startsWith("/storage/v1/object/public/productos/") && req.method === "GET") {
    const f = fotos.get(decodeURIComponent(u.pathname.slice("/storage/v1/object/public/productos/".length)));
    if (!f) { res.writeHead(404); return res.end(); }
    // Pedidos por partes (los usa el reproductor de video para adelantar)
    const rango = /bytes=(\d*)-(\d*)/.exec(req.headers.range || "");
    if (rango) {
      const ini = rango[1] ? Number(rango[1]) : 0, fin = rango[2] ? Math.min(Number(rango[2]), f.b.length - 1) : f.b.length - 1;
      res.writeHead(206, { "Content-Type": f.tipo, "Accept-Ranges": "bytes", "Content-Range": `bytes ${ini}-${fin}/${f.b.length}`, "Content-Length": fin - ini + 1 });
      return res.end(f.b.subarray(ini, fin + 1));
    }
    res.writeHead(200, { "Content-Type": f.tipo, "Accept-Ranges": "bytes", "Content-Length": f.b.length });
    return res.end(f.b);
  }

  /* --- Fotos livianas de Netlify: acá se entrega la original. Con SIN_LIVIANAS=1 falla, para probar el respaldo --- */
  if (u.pathname === "/.netlify/images") {
    const orig = (u.searchParams.get("url") || "").replace(`http://localhost:${PORT}`, "");
    if (process.env.SIN_LIVIANAS || !/^\/(fotos|storage\/v1\/object\/public\/productos)\//.test(orig)) { res.writeHead(404); return res.end("404"); }
    res.writeHead(302, { Location: encodeURI(orig) });
    return res.end();
  }

  /* --- Simulación de Supabase --- */
  if (u.pathname.startsWith("/auth/") || u.pathname.startsWith("/rest/") || u.pathname.startsWith("/storage/")) {
    if (req.headers.apikey !== KEY) return json(res, 401, { message: "Invalid API key" });

    if (u.pathname === "/auth/v1/token" && req.method === "POST") {
      const b = await leer(req);
      if (u.searchParams.get("grant_type") === "password") {
        if (b.email === CRED.email && b.password === CRED.pass) return json(res, 200, emitir(b.email));
        return json(res, 400, { error: "invalid_grant", error_description: "Invalid login credentials" });
      }
      const email = refreshes.get(b.refresh_token);
      if (!email) return json(res, 400, { error_description: "Invalid Refresh Token" });
      refreshes.delete(b.refresh_token);
      return json(res, 200, emitir(email));
    }
    if (u.pathname === "/auth/v1/logout") { tokens.delete((req.headers.authorization || "").replace(/^Bearer /, "")); return json(res, 204); }
    if (u.pathname === "/rest/v1/admins") return json(res, 200, esAdmin(req) ? [{ user_id: "prueba" }] : []);

    if (u.pathname === "/rest/v1/productos" && req.method === "GET") {
      const filas = [...db.values()].filter(f => f.activo || esAdmin(req)).sort((a, b) => (a.orden ?? 1e12) - (b.orden ?? 1e12));
      return json(res, 200, filas);
    }
    if (u.pathname === "/rest/v1/productos" && req.method === "POST") {
      const b = await leer(req);
      if (!esAdmin(req)) return json(res, 403, { message: "new row violates row-level security policy" });
      if (Object.keys(b).some(k => k !== "codigo" && !EDITABLES.includes(k))) return json(res, 401, { message: "permission denied" });
      const err = validar(b) || (!b.codigo ? "null value in column codigo" : null) || (!("descripcion" in b) ? "violates check constraint (descripcion)" : null);
      if (err) return json(res, 400, { message: err });
      if (db.has(b.codigo)) return json(res, 409, { message: "duplicate key value violates unique constraint" });
      const fila = { material: null, nombre: null, precio: null, stock: null, img: null, media: [], orden: null, activo: true, ...b };
      db.set(b.codigo, fila);
      console.log(`✔ Creado ${b.codigo}: ${b.nombre}`);
      return json(res, 201, [fila]);
    }
    if (u.pathname === "/rest/v1/productos" && req.method === "PATCH") {
      const codigo = (u.searchParams.get("codigo") || "").replace(/^eq\./, "");
      const b = await leer(req);
      if (Object.keys(b).some(k => !EDITABLES.includes(k))) return json(res, 401, { message: "permission denied" });
      if (!esAdmin(req) || !db.has(codigo)) return json(res, 200, []);
      const err = validar(b);
      if (err) return json(res, 400, { message: err });
      Object.assign(db.get(codigo), b);
      console.log(`✔ Guardado ${codigo}:`, JSON.stringify(b));
      return json(res, 200, [db.get(codigo)]);
    }
    if (u.pathname === "/rest/v1/productos" && req.method === "DELETE") {
      const codigo = (u.searchParams.get("codigo") || "").replace(/^eq\./, "");
      if (!esAdmin(req) || !db.has(codigo)) return json(res, 200, []);
      const fila = db.get(codigo); db.delete(codigo);
      console.log(`✔ Eliminado ${codigo}`);
      return json(res, 200, [fila]);
    }
    if (u.pathname === "/rest/v1/oferta" && req.method === "GET") return json(res, 200, [oferta]);
    if (u.pathname === "/rest/v1/oferta" && req.method === "PATCH") {
      const b = await leer(req);
      const ok = ["nombre", "descripcion", "incluye", "precio_separado", "precio", "img"];
      if (Object.keys(b).some(k => !ok.includes(k))) return json(res, 401, { message: "permission denied" });
      if (!esAdmin(req)) return json(res, 200, []);
      if (("nombre" in b && !String(b.nombre).trim()) || ("descripcion" in b && !String(b.descripcion).trim())) return json(res, 400, { message: "violates check constraint (oferta)" });
      oferta = { ...oferta, ...b };
      console.log("✔ Oferta guardada:", oferta.nombre);
      return json(res, 200, [oferta]);
    }
    if (u.pathname === "/rest/v1/ofertas") {
      const id = Number((u.searchParams.get("id") || "").replace(/^eq\./, ""));
      // Como la regla de Supabase: los compradores solo reciben las visibles
      if (req.method === "GET") return json(res, 200, ofertas.filter(o => o.activo || esAdmin(req)).sort((a, b) => a.orden - b.orden || a.id - b.id));
      if (req.method === "POST") {
        const b = await leer(req);
        if (!esAdmin(req)) return json(res, 403, { message: "new row violates row-level security policy" });
        if (Object.keys(b).some(k => !OFERTA_OK.includes(k))) return json(res, 401, { message: "permission denied" });
        if (ofertaInvalida(b)) return json(res, 400, { message: "violates check constraint (ofertas)" });
        const fila = { id: ++ofertaId, incluye: [], items: [], precio_separado: null, precio: null, img: null, orden: 0, activo: true, ...b };
        ofertas.push(fila);
        console.log(`✔ Oferta creada #${fila.id}: ${fila.nombre}`);
        return json(res, 201, [fila]);
      }
      if (req.method === "PATCH") {
        const b = await leer(req);
        if (Object.keys(b).some(k => !OFERTA_OK.includes(k))) return json(res, 401, { message: "permission denied" });
        const fila = ofertas.find(o => o.id === id);
        if (!esAdmin(req) || !fila) return json(res, 200, []);
        if (ofertaInvalida({ ...b, __parcial: true })) return json(res, 400, { message: "violates check constraint (ofertas)" });
        Object.assign(fila, b);
        console.log(`✔ Oferta guardada #${id}: ${fila.nombre}`);
        return json(res, 200, [fila]);
      }
      if (req.method === "DELETE") {
        const fila = ofertas.find(o => o.id === id);
        if (!esAdmin(req) || !fila) return json(res, 200, []);
        ofertas = ofertas.filter(o => o !== fila);
        console.log(`✔ Oferta eliminada #${id}`);
        return json(res, 200, [fila]);
      }
    }
    if (u.pathname.startsWith("/storage/v1/object/productos/") && req.method === "DELETE") {
      if (!esAdmin(req)) return json(res, 403, { message: "Unauthorized" });
      fotos.delete(decodeURIComponent(u.pathname.slice("/storage/v1/object/productos/".length)));
      return json(res, 200, { message: "Successfully deleted" });
    }
    if (u.pathname.startsWith("/storage/v1/object/productos/") && req.method === "POST") {
      if (!esAdmin(req)) return json(res, 403, { message: "new row violates row-level security policy" });
      const ruta = decodeURIComponent(u.pathname.slice("/storage/v1/object/productos/".length));
      const b = await leerBytes(req);
      const tipo = (req.headers["content-type"] || "").split(";")[0];
      if (!TIPOS_OK.includes(tipo)) return json(res, 400, { message: `mime type ${tipo} is not supported` });
      if (b.length > 52428800) return json(res, 413, { message: "The object exceeded the maximum allowed size" });
      fotos.set(ruta, { b, tipo });
      console.log(`✔ Archivo subido ${ruta} (${tipo}, ${Math.round(b.length / 1024)} KB)`);
      return json(res, 200, { Key: "productos/" + ruta });
    }
    return json(res, 404, { message: "not found" });
  }

  /* --- Fotos del catálogo (las de la carpeta fotos/) --- */
  // (y los íconos del navegador: fotos/*.png y /favicon.ico)
  const IMG = { ".jpg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon" };
  if (u.pathname.startsWith("/fotos/") || u.pathname === "/favicon.ico") {
    const foto = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname)));
    const enFotos = foto.startsWith(path.join(ROOT, "fotos") + path.sep) && /\.(jpg|png)$/.test(foto);
    if (!enFotos && u.pathname !== "/favicon.ico") { res.writeHead(404); return res.end("404"); }
    return fs.readFile(foto, (e, d) => {
      if (e) { res.writeHead(404); return res.end("404"); }
      res.writeHead(200, { "Content-Type": IMG[path.extname(foto)], "Cache-Control": "max-age=3600" });
      res.end(d);
    });
  }

  /* --- Archivos de la página --- */
  const file = PUBLICOS[u.pathname];
  if (!file) { res.writeHead(404); return res.end("404"); }
  let data = fs.readFileSync(path.join(ROOT, file), "utf8");
  // productos.js se entrega apuntando a esta simulación (el archivo real NO se modifica)
  if (file === "productos.js") {
    data = data.replace(/supabase:\s*\{[\s\S]*?\n\s*\}/, `supabase: { url: "http://localhost:${PORT}", anonKey: "${KEY}" }`);
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)], "Cache-Control": "no-store" });
  res.end(data);
}).listen(PORT, () => {
  console.log("\n  SP Joyas · MODO DE PRUEBA");
  console.log(`  Abrí: http://localhost:${PORT}`);
  console.log("  Usuario y contraseña: prueba/credenciales-prueba.txt");
  console.log("  (Los cambios se guardan en memoria; se pierden al cerrar.)\n");
});
