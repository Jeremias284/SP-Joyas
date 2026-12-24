/* SP Joyas — Actualiza el catálogo de respaldo de productos.js con lo que hay hoy en Supabase.
   Ese respaldo es lo que ven los clientes si la base no responde: conviene correrlo cada tanto
   (por ejemplo, después de cambiar varios precios) y subir el cambio.

       node herramientas/actualizar-respaldo.js

   Solo lee la base (con la clave pública): no pide contraseña ni cambia nada en Supabase.
   Los productos ocultos no se incluyen. Del stock guarda solo el 0 (sin stock): el resto cambia seguido. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const PRODUCTOS = path.join(__dirname, "..", "productos.js");
const MARCA = "/* ===== CATÁLOGO GENERADO";

(async () => {
  const original = fs.readFileSync(PRODUCTOS, "utf8"), js = original.replace(/\r\n/g, "\n");
  const ctx = {};
  vm.runInNewContext(js + ";this.cfg=CONFIG;this.cat=CATALOGO;", ctx);
  const { url, anonKey } = ctx.cfg.supabase;
  const r = await fetch(`${url.replace(/\/$/, "")}/rest/v1/productos?select=*&activo=eq.true&order=orden.asc.nullslast,codigo.asc`, { headers: { apikey: anonKey } });
  if (!r.ok) throw new Error(`Supabase respondió ${r.status}. No se cambió nada.`);
  const filas = await r.json();

  // Mismo armado que construirCatalogo() en app.js
  const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const viejos = new Map(ctx.cat.flatMap(l => l.subcategorias.flatMap(s => s.productos)).map(p => [p.codigo, p]));
  const catalogo = ctx.cat.map(l => ({ id: l.id, nombre: l.nombre, bajada: l.bajada, subcategorias: [] }));
  let total = 0, nuevos = 0, precios = 0;
  for (const f of filas) {
    const l = catalogo.find(x => x.id === f.linea);
    if (!l || !f.categoria) continue;
    const id = slug(`${f.linea}-${f.categoria}`);
    let s = l.subcategorias.find(x => x.id === id);
    if (!s) l.subcategorias.push(s = { id, nombre: f.categoria, productos: [] });
    s.productos.push({
      codigo: f.codigo, stock: f.stock === 0 ? 0 : null, nombre: f.nombre || f.codigo, desc: f.descripcion, precio: f.precio, img: f.img,
      ...(f.material ? { material: f.material } : {}), ...(f.media && f.media.length ? { media: f.media } : {})
    });
    total++;
    const v = viejos.get(f.codigo);
    if (!v) nuevos++; else if ((v.precio ?? null) !== (f.precio ?? null)) precios++;
    viejos.delete(f.codigo);
  }
  catalogo.forEach(l => l.subcategorias.sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { numeric: true, sensitivity: "base" })));

  // Si la base devuelve muchos menos productos que antes, algo anda mal: mejor no pisar el respaldo
  const antes = ctx.cat.reduce((n, l) => n + l.subcategorias.reduce((m, s) => m + s.productos.length, 0), 0);
  if (total < antes * .8) throw new Error(`La base devolvió ${total} productos y el respaldo tiene ${antes}. No se cambió nada.`);

  const corte = js.indexOf(MARCA);
  if (corte < 0) throw new Error("No encontré dónde empieza el catálogo en productos.js. No se cambió nada.");
  const nuevo = js.slice(0, corte) + `${MARCA} — no editar a mano: se reescribe con herramientas/actualizar-respaldo.js ===== */
/* Respaldo de ${total} productos, copiado de Supabase el ${new Date().toLocaleDateString("es-AR")}. Se muestra solo si la base no responde.
   Cada producto: codigo, stock (null = sin dato; 0 = sin stock), nombre, desc, precio (null = a consultar),
   img (foto principal), media (galería, si tiene), material (sección dentro de la categoría).
   Los productos se editan desde el panel de administrador (Supabase), no acá. */
const CATALOGO = ${JSON.stringify(catalogo, null, 2)};
`;
  fs.writeFileSync(PRODUCTOS, original.includes("\r\n") ? nuevo.replace(/\n/g, "\r\n") : nuevo);
  console.log(`Respaldo actualizado: ${total} productos (${nuevos} nuevos, ${viejos.size} que ya no están, ${precios} precios corregidos).`);
})().catch(e => { console.error("ERROR:", e.message); process.exitCode = 1; });
