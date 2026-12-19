/* =========================================================
   SP JOYAS — MODO DE PRUEBA LOCAL (simula Supabase)
   ---------------------------------------------------------
   Sirve para probar el panel de administrador SIN crear una cuenta
   en Supabase. Todo queda en memoria: al cerrar este programa, los
   cambios se pierden y la próxima vez arranca desde productos.js.

   Iniciar (desde la carpeta del proyecto):
       node prueba/servidor-prueba.js
   Abrir:  http://localhost:5173
   Usuario y contraseña de prueba: prueba/credenciales-prueba.txt

   ⚠ No subas la carpeta "prueba" a Netlify: es solo para tu PC.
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
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "productos.js"), "utf8") + ";this.c=CATALOGO;", ctx);
const db = new Map();
for (const l of ctx.c) for (const s of l.subcategorias) for (const p of s.productos)
  db.set(p.codigo, { codigo: p.codigo, precio: p.precio ?? null, stock: p.stock ?? null, descripcion: p.desc });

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

const json = (res, st, body) => { res.writeHead(st, { "Content-Type": "application/json" }); res.end(body === undefined ? "" : JSON.stringify(body)); };
const leer = req => new Promise(r => { let d = ""; req.on("data", c => d += c); req.on("end", () => { try { r(d ? JSON.parse(d) : {}); } catch { r({}); } }); });
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const PUBLICOS = { "/": "index.html", "/index.html": "index.html", "/styles.css": "styles.css", "/app.js": "app.js", "/productos.js": "productos.js" };

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");

  /* --- Simulación de los endpoints de Supabase que usa app.js --- */
  if (u.pathname.startsWith("/auth/") || u.pathname.startsWith("/rest/")) {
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
    if (u.pathname === "/rest/v1/admins") return json(res, 200, usuario(req) === CRED.email ? [{ user_id: "prueba" }] : []);
    if (u.pathname === "/rest/v1/productos" && req.method === "GET") return json(res, 200, [...db.values()]);
    if (u.pathname === "/rest/v1/productos" && req.method === "PATCH") {
      const codigo = (u.searchParams.get("codigo") || "").replace(/^eq\./, "");
      const b = await leer(req);
      if (Object.keys(b).some(k => !["precio", "stock", "descripcion"].includes(k))) return json(res, 401, { message: "permission denied" });
      if (usuario(req) !== CRED.email || !db.has(codigo)) return json(res, 200, []);
      if ("precio" in b && !(b.precio === null || (Number.isInteger(b.precio) && b.precio >= 0))) return json(res, 400, { message: "violates check constraint (precio)" });
      if ("stock" in b && !(b.stock === null || (Number.isInteger(b.stock) && b.stock >= 0))) return json(res, 400, { message: "violates check constraint (stock)" });
      if ("descripcion" in b && !(String(b.descripcion).trim().length >= 1 && b.descripcion.length <= 400)) return json(res, 400, { message: "violates check constraint (descripcion)" });
      Object.assign(db.get(codigo), b);
      console.log(`✔ Guardado ${codigo}:`, JSON.stringify(b));
      return json(res, 200, [db.get(codigo)]);
    }
    return json(res, 404, { message: "not found" });
  }

  /* --- Fotos del catálogo --- */
  if (u.pathname.startsWith("/fotos/")) {
    const foto = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname)));
    if (!foto.startsWith(path.join(ROOT, "fotos") + path.sep) || !foto.endsWith(".jpg")) { res.writeHead(404); return res.end("404"); }
    return fs.readFile(foto, (e, d) => {
      if (e) { res.writeHead(404); return res.end("404"); }
      res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "max-age=3600" });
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
