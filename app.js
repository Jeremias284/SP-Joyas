/* SP Joyas — lógica de la landing (catálogo, vitrina, stock, WhatsApp y modo administrador) */
(async () => {
  const $ = (s, el = document) => el.querySelector(s);
  const money = n => "$" + Number(n).toLocaleString("es-AR");
  const waLink = msg => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* =========================================================
     SUPABASE (base de datos)
     El catálogo completo (categoría, nombre, foto, precio, stock, descripción, visible)
     vive en Supabase y lo edita la vendedora desde el panel.
     productos.js define las líneas (Mujer/Hombre/Unisex) y sirve de respaldo
     si la base no está disponible.
     ========================================================= */
  const SB = CONFIG.supabase || {};
  const sbActivo = !!(SB.url && SB.anonKey);
  const SESION_KEY = "spj_sesion";
  // Dirección del panel: spjoyas.com.ar/#gestion-spj. Queda a la vista mientras se está en modo administrador;
  // spjoyas.com.ar sola siempre abre como cliente.
  const ACCESO_SECRETO = "#gestion-spj";

  async function sb(ruta, { method = "GET", body, token, prefer } = {}) {
    const headers = { apikey: SB.anonKey };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body) headers["Content-Type"] = "application/json";
    if (prefer) headers.Prefer = prefer;
    const r = await fetch(SB.url.replace(/\/$/, "") + ruta, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    const txt = await r.text();
    const data = txt ? JSON.parse(txt) : null;
    if (!r.ok) {
      const err = new Error((data && (data.msg || data.message || data.error_description || data.error)) || `Error ${r.status}`);
      err.status = r.status;
      throw err;
    }
    return data;
  }

  const sinAcentos = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const slug = s => sinAcentos(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const natural = (a, b) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });
  const LINEAS = CATALOGO.map(l => ({ id: l.id, nombre: l.nombre, bajada: l.bajada }));
  const LETRA = { mujer: "M", hombre: "H", unisex: "U" };

  // Ofertas del día: se declaran acá porque el menú las usa. La de productos.js se usa solo si no hay base configurada:
  // si la base no responde, no se muestra ninguna (una oferta vieja sería un precio que ya no vale)
  const ofertaDeConfig = CONFIG.oferta && !sbActivo ? [{
    id: null, nombre: CONFIG.oferta.nombre, descripcion: CONFIG.oferta.descripcion || "", incluye: CONFIG.oferta.incluye || [],
    precio_separado: CONFIG.oferta.precioSeparado ?? null, precio: CONFIG.oferta.precioCombo ?? null, img: CONFIG.oferta.img || null
  }] : [];
  let OFERTAS = ofertaDeConfig;
  let ofertasEnBase = false;

  // Arma Línea → Categoría → Productos a partir de las filas de la base
  function construirCatalogo(filas) {
    const lineas = LINEAS.map(l => ({ ...l, subcategorias: [] }));
    const porLinea = new Map(lineas.map(l => [l.id, l]));
    // Stock 1 puesto a muchos productos de una sola vez (misma fecha exacta de edición): es un valor de relleno,
    // nadie contó esas unidades. No se anuncia "¡Última unidad!" hasta que se guarde el producto desde el panel.
    const porFecha = new Map();
    for (const f of filas) if (f.stock === 1 && f.updated_at) porFecha.set(f.updated_at, (porFecha.get(f.updated_at) || 0) + 1);
    for (const f of filas) {
      const l = porLinea.get(f.linea);
      if (!l || !f.categoria) continue;
      const id = slug(`${f.linea}-${f.categoria}`);
      let s = l.subcategorias.find(x => x.id === id);
      if (!s) l.subcategorias.push(s = { id, nombre: f.categoria, productos: [] });
      s.productos.push({
        codigo: f.codigo, nombre: f.nombre || f.codigo, desc: f.descripcion, precio: f.precio,
        stock: f.stock, stockDeRelleno: f.stock === 1 && porFecha.get(f.updated_at) > 5, img: f.img, material: f.material, orden: f.orden, activo: f.activo !== false,
        media: Array.isArray(f.media) ? f.media : []
      });
    }
    lineas.forEach(l => l.subcategorias.sort((a, b) => natural(a.nombre, b.nombre)));
    return lineas;
  }

  let modoAdmin = false;
  let pendientes = {}; // { CODIGO: { precio, stock, desc, nombre, img, activo } }
  let CAT = structuredClone(CATALOGO);
  let catalogoEnBase = false; // true cuando la base ya tiene el catálogo completo
  async function cargarCatalogo() {
    if (!sbActivo) return false;
    try {
      const t = modoAdmin ? await token() : undefined;
      let filas;
      try {
        filas = await sb("/rest/v1/productos?select=*&order=orden.asc.nullslast,codigo.asc", { token: t });
      } catch (e) {
        if (e.status !== 400) throw e;
        // Base todavía sin las columnas nuevas (falta ejecutar supabase/setup.sql)
        filas = await sb("/rest/v1/productos?select=codigo,precio,stock,descripcion", { token: t });
      }
      if (filas.some(f => f.linea)) {
        CAT = construirCatalogo(filas);
        catalogoEnBase = true;
        return true;
      }
      // Base sin actualizar (solo precio/stock/descripción): se combinan con productos.js
      const porCodigo = new Map(filas.map(f => [f.codigo, f]));
      const nuevo = structuredClone(CATALOGO);
      for (const l of nuevo) for (const s of l.subcategorias) for (const p of s.productos) {
        const f = porCodigo.get(p.codigo);
        if (f) { p.precio = f.precio; p.stock = f.stock; p.desc = f.descripcion; }
      }
      CAT = nuevo;
      catalogoEnBase = false;
      return true;
    } catch (e) {
      console.warn("No se pudo leer Supabase; se muestran los datos de productos.js.", e);
      return false;
    }
  }
  // Las ofertas se piden al mismo tiempo que el catálogo, para que aparezcan antes (las usa cargarOfertas)
  const RUTA_OFERTAS = "/rest/v1/ofertas?select=*&order=orden.asc,id.asc";
  let ofertasPedidas = sbActivo ? sb(RUTA_OFERTAS) : null;
  ofertasPedidas?.catch(() => {}); // si falla, lo resuelve cargarOfertas
  await cargarCatalogo();

  // Versiones livianas de las fotos para las tarjetas. La original se usa en el visor, y también si la liviana no
  // carga (onerror en imgTag). Las de fotos/ ya están hechas en fotos/mini/ (herramientas/fotos-livianas.js).
  // Las subidas desde el panel las genera Netlify (Image CDN) la primera vez que se piden; los sitios permitidos
  // están en netlify.toml (remote_images). Pocos anchos a propósito: cada uno es una transformación más.
  const ANCHOS = [400, 640];
  const FOTOS_SUBIDAS = (SB.url || "").replace(/\/$/, "") + "/storage/v1/object/public/productos/";
  function livianas(src) {
    if (src.startsWith("fotos/")) return src.replace("fotos/", "fotos/mini/");
    if (!sbActivo || !src.startsWith(FOTOS_SUBIDAS)) return "";
    return ANCHOS.map(w => `/.netlify/images?url=${encodeURIComponent(src)}&w=${w}&q=75 ${w}w`).join(", ");
  }
  // Baja de antemano las fotos livianas de unos productos, para que ya estén cuando se abre su categoría
  const adelantadas = new Set();
  function adelantarFotos(productos) {
    if (navigator.connection?.saveData) return; // el cliente pidió ahorrar datos
    for (const { img } of productos) {
      if (!img?.startsWith("fotos/") || adelantadas.has(img)) continue;
      adelantadas.add(img);
      new Image().src = livianas(img);
    }
  }
  const productosDe = (lineId, subId) => {
    const l = CAT.find(x => x.id === lineId);
    return l ? l.subcategorias.filter(s => subId === "todo" || s.id === subId).flatMap(s => s.productos) : [];
  };

  // Sin foto (img: null) o si la imagen no carga: placeholder con el destello de marca
  const PH = '<span class="ph" role="img" aria-label="Foto próximamente"><b>✦</b><small>Foto próximamente</small></span>';
  // "medida" es el ancho con que se ve la foto: con eso el navegador elige qué versión liviana bajar.
  // srcset y sizes van antes de src para que no empiece a bajar la original.
  const imgTag = (src, alt, medida = "(max-width: 600px) 92vw, 345px") => src
    ? `<img loading="lazy"${livianas(src) ? ` srcset="${esc(livianas(src))}" sizes="${medida}"` : ""} src="${esc(src)}" alt="${esc(alt)}" onerror="if(this.srcset)this.removeAttribute('srcset');else this.outerHTML='${PH.replace(/"/g, "&quot;")}'">`
    : PH;
  const firstImg = sub => (sub.productos.find(p => p.img) || {}).img;

  // Galería de un producto: lista de { tipo: "foto" | "video", url, poster }. La primera es la portada.
  // Productos viejos (sin galería) usan su única foto.
  const galeria = p => (Array.isArray(p.media) && p.media.length ? p.media : p.img ? [{ tipo: "foto", url: p.img }] : [])
    .filter(m => m && m.url);
  // Imagen de portada para la tarjeta: la foto del primer elemento (o la miniatura si es un video)
  const portadaDe = lista => {
    const m = lista[0];
    if (!m) return null;
    return (m.tipo === "video" ? m.poster : m.url) || (lista.find(x => x.tipo === "foto") || {}).url || null;
  };

  /* ---------- Visor de fotos y videos: zoom (pellizcar, doble toque, ruedita) y deslizar ---------- */
  const visor = $("#visor"), vStage = $("#visor-stage"), vTrack = $("#visor-track");
  let vItems = [], vIdx = 0, vTitulo = "";
  const Z = { s: 1, x: 0, y: 0 }; // zoom de la foto actual: escala y desplazamiento
  const ZOOM_MAX = 4, ZOOM_DOBLE = 2.5;
  const vSlide = () => vTrack.children[vIdx];
  const vZoomEl = () => vSlide()?.querySelector(".visor__zoom");
  const vEsFoto = () => vItems[vIdx]?.tipo !== "video";

  function abrirVisor(items, inicio = 0, titulo = "") {
    vItems = items.filter(m => m && m.url);
    if (!vItems.length) return;
    vTitulo = titulo;
    vTrack.innerHTML = vItems.map(m => `<div class="visor__slide">${m.tipo === "video"
      ? `<video src="${esc(m.url)}"${m.poster ? ` poster="${esc(m.poster)}"` : ""} controls playsinline preload="metadata"></video>`
      : `<div class="visor__zoom"><img src="${esc(m.url)}" alt="${esc(m.titulo || titulo)}" draggable="false"></div>`}</div>`).join("");
    $("#visor-thumbs").innerHTML = vItems.length > 1 ? vItems.map((m, i) => {
      const src = m.tipo === "video" ? m.poster : m.url;
      return `<button type="button" data-i="${i}" aria-label="Ver ${m.tipo === "video" ? "video" : "foto"} ${i + 1}">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : ""}${m.tipo === "video" ? `<svg class="visor__play" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-play"/></svg>` : ""}</button>`;
    }).join("") : "";
    visor.classList.toggle("is-uno", vItems.length === 1);
    document.documentElement.classList.add("visor-abierto");
    if (!visor.open) {
      visor.showModal();
      history.pushState({ ...(history.state || {}), visor: true }, ""); // el botón "atrás" del celular cierra el visor
    }
    irA(inicio, false);
    $("#visor-close").focus({ preventScroll: true });
  }

  function irA(i, animar = true) {
    if (vZoomEl()) { Z.s = 1; Z.x = 0; Z.y = 0; aplicarZoom(false); }
    vTrack.querySelectorAll("video").forEach(v => v.pause());
    vIdx = Math.max(0, Math.min(vItems.length - 1, i));
    vTrack.style.transition = animar ? "transform .32s cubic-bezier(.2,.8,.2,1)" : "none";
    vTrack.style.transform = `translateX(${-vIdx * 100}%)`;
    const m = vItems[vIdx];
    $("#visor-title").textContent = m.titulo || vTitulo;
    $("#visor-count").textContent = vItems.length > 1 ? `${vIdx + 1} / ${vItems.length}` : "";
    $("#visor-prev").hidden = vIdx === 0;
    $("#visor-next").hidden = vIdx === vItems.length - 1;
    $("#visor-hint").hidden = !vEsFoto();
    $("#visor-thumbs").querySelectorAll("button").forEach((b, n) => b.classList.toggle("is-active", n === vIdx));
    $("#visor-thumbs").querySelector(".is-active")?.scrollIntoView({ block: "nearest", inline: "center" });
  }

  // Si se recargó la página con el visor abierto, esa marca del historial ya no sirve
  if (history.state && history.state.visor) { const { visor: _, ...resto } = history.state; history.replaceState(resto, ""); }
  let vCierraAtras = false;
  function cerrarVisor(desdeAtras = false) {
    if (!visor.open) return;
    vCierraAtras = desdeAtras;
    visor.close();
  }
  // Al cerrar (✕, Esc, deslizar o tocar afuera) se saca la entrada del historial que agregó el visor
  visor.addEventListener("close", () => {
    vTrack.querySelectorAll("video").forEach(v => v.pause());
    vTrack.innerHTML = ""; // corta la descarga de videos
    vStage.style.transform = visor.style.background = "";
    document.documentElement.classList.remove("visor-abierto");
    if (!vCierraAtras && history.state && history.state.visor) history.back();
    vCierraAtras = false;
  });

  // Posición y tamaño reales de la foto dentro de su espacio (object-fit: contain)
  function medidasFoto() {
    const el = vZoomEl(), img = el?.querySelector("img");
    if (!el || !img) return null;
    const W = el.clientWidth, H = el.clientHeight;
    const r = img.naturalWidth ? Math.min(W / img.naturalWidth, H / img.naturalHeight) : 1;
    const iw = img.naturalWidth ? img.naturalWidth * r : W, ih = img.naturalWidth ? img.naturalHeight * r : H;
    return { W, H, iw, ih, ox: (W - iw) / 2, oy: (H - ih) / 2 };
  }
  // Que la foto agrandada nunca se vaya de la pantalla (y quede centrada si es más chica)
  function limitarZoom() {
    const m = medidasFoto();
    if (!m) return;
    const eje = (t, tam, cont, off) => Z.s * tam <= cont
      ? (cont - Z.s * tam) / 2 - Z.s * off
      : Math.min(-Z.s * off, Math.max(cont - Z.s * (off + tam), t));
    Z.x = eje(Z.x, m.iw, m.W, m.ox);
    Z.y = eje(Z.y, m.ih, m.H, m.oy);
  }
  function aplicarZoom(animar) {
    const el = vZoomEl();
    if (!el) return;
    el.style.transition = animar ? "transform .25s ease" : "none";
    el.style.transform = `translate(${Z.x}px, ${Z.y}px) scale(${Z.s})`;
    visor.classList.toggle("is-zoom", Z.s > 1.01);
  }
  // Agranda o achica manteniendo quieto el punto (px, py) que está bajo el dedo o el mouse
  function zoomEn(px, py, s, animar) {
    s = Math.max(1, Math.min(ZOOM_MAX, s));
    const lx = (px - Z.x) / Z.s, ly = (py - Z.y) / Z.s;
    Z.s = s; Z.x = px - lx * s; Z.y = py - ly * s;
    limitarZoom();
    aplicarZoom(animar);
  }
  const puntoEn = (e, el) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  // Gestos con el dedo o el mouse
  const punteros = new Map();
  let gesto = null, ultimoToque = null;
  vStage.addEventListener("pointerdown", e => {
    if (e.target.closest("video, .visor__arrow") || e.button > 0) return; // los controles del video y las flechas funcionan normal
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { vStage.setPointerCapture(e.pointerId); } catch { /* algunos navegadores no lo permiten: el gesto sigue igual */ }
    const el = vZoomEl();
    if (punteros.size === 2 && el && vEsFoto()) {
      const [a, b] = [...punteros.values()];
      const r = el.getBoundingClientRect();
      vTrack.style.transition = "transform .2s"; vTrack.style.transform = `translateX(${-vIdx * 100}%)`;
      gesto = { tipo: "pellizco", d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, s0: Z.s, x0: Z.x, y0: Z.y,
        mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top };
    } else if (punteros.size === 1) {
      gesto = { tipo: Z.s > 1.01 ? "mover" : "deslizar", x0: e.clientX, y0: e.clientY, zx: Z.x, zy: Z.y, t0: performance.now(), dir: null, sobreFoto: e.target.tagName === "IMG" };
    }
  });
  vStage.addEventListener("pointermove", e => {
    if (!punteros.has(e.pointerId) || !gesto) return;
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const el = vZoomEl();
    if (gesto.tipo === "pellizco" && punteros.size === 2 && el) {
      const [a, b] = [...punteros.values()];
      const r = el.getBoundingClientRect();
      const s = Math.max(1, Math.min(ZOOM_MAX, gesto.s0 * Math.hypot(a.x - b.x, a.y - b.y) / gesto.d0));
      const mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
      const lx = (gesto.mx - gesto.x0) / gesto.s0, ly = (gesto.my - gesto.y0) / gesto.s0;
      Z.s = s; Z.x = mx - lx * s; Z.y = my - ly * s;
      limitarZoom(); aplicarZoom(false);
      return;
    }
    const dx = e.clientX - gesto.x0, dy = e.clientY - gesto.y0;
    if (gesto.tipo === "mover") {
      Z.x = gesto.zx + dx; Z.y = gesto.zy + dy;
      limitarZoom(); aplicarZoom(false);
    } else if (gesto.tipo === "deslizar") {
      if (!gesto.dir && Math.hypot(dx, dy) > 8) gesto.dir = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
      if (gesto.dir === "h") {
        const borde = (vIdx === 0 && dx > 0) || (vIdx === vItems.length - 1 && dx < 0);
        vTrack.style.transition = "none";
        vTrack.style.transform = `translateX(calc(${-vIdx * 100}% + ${borde ? dx * .3 : dx}px))`;
      } else if (gesto.dir === "v" && dy > 0) { // deslizar hacia abajo cierra
        vStage.style.transition = "none";
        vStage.style.transform = `translateY(${dy}px)`;
        visor.style.background = `rgba(6, 12, 30, ${Math.max(.3, .96 - dy / 500)})`;
      }
    }
  });
  function soltar(e) {
    if (!punteros.has(e.pointerId)) return;
    punteros.delete(e.pointerId);
    if (!gesto) return;
    if (gesto.tipo === "pellizco") {
      if (Z.s < 1.05) { Z.s = 1; Z.x = 0; Z.y = 0; aplicarZoom(true); }
      const resto = [...punteros.values()][0];
      gesto = resto ? { tipo: Z.s > 1.01 ? "mover" : "deslizar", x0: resto.x, y0: resto.y, zx: Z.x, zy: Z.y, t0: 0, dir: "x" } : null;
      return;
    }
    const dx = e.clientX - gesto.x0, dy = e.clientY - gesto.y0, dt = performance.now() - gesto.t0;
    const fue = gesto;
    gesto = null;
    if (e.type === "pointercancel") { irA(vIdx); vStage.style.transform = visor.style.background = ""; return; }
    if (fue.tipo === "deslizar" && fue.dir === "h") {
      const ancho = vStage.clientWidth;
      const paso = Math.abs(dx) > ancho * .18 || (Math.abs(dx) > 30 && dt < 260) ? (dx < 0 ? 1 : -1) : 0;
      return irA(vIdx + paso);
    }
    if (fue.tipo === "deslizar" && fue.dir === "v") {
      if (dy > 110) return cerrarVisor();
      vStage.style.transition = "transform .25s ease"; vStage.style.transform = ""; visor.style.background = "";
      return;
    }
    // Toque (sin moverse): doble toque = zoom; un toque fuera de la foto = cerrar
    if (Math.hypot(dx, dy) < 10 && dt < 350 && fue.dir !== "x") {
      const ahora = performance.now();
      const el = vZoomEl();
      if (ultimoToque && ahora - ultimoToque.t < 320 && Math.hypot(e.clientX - ultimoToque.x, e.clientY - ultimoToque.y) < 40 && el) {
        ultimoToque = null;
        if (Z.s > 1.01) { Z.s = 1; Z.x = 0; Z.y = 0; aplicarZoom(true); visor.classList.remove("is-zoom"); }
        else { const p = puntoEn(e, el); zoomEn(p.x, p.y, ZOOM_DOBLE, true); }
        return;
      }
      ultimoToque = { t: ahora, x: e.clientX, y: e.clientY };
      if (!fue.sobreFoto && Z.s <= 1.01 && !e.target.closest("video")) cerrarVisor();
    }
  }
  vStage.addEventListener("pointerup", soltar);
  vStage.addEventListener("pointercancel", soltar);
  // Ruedita del mouse (o pellizco del touchpad): zoom donde está el puntero
  vStage.addEventListener("wheel", e => {
    const el = vZoomEl();
    if (!el || !vEsFoto()) return;
    e.preventDefault();
    const p = puntoEn(e, el);
    zoomEn(p.x, p.y, Z.s * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), false);
  }, { passive: false });
  $("#visor-prev").addEventListener("click", () => irA(vIdx - 1));
  $("#visor-next").addEventListener("click", () => irA(vIdx + 1));
  $("#visor-close").addEventListener("click", () => cerrarVisor());
  $("#visor-thumbs").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) irA(Number(b.dataset.i)); });
  visor.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") irA(vIdx - 1);
    if (e.key === "ArrowRight") irA(vIdx + 1);
  });
  window.addEventListener("resize", () => { if (visor.open && Z.s > 1) { Z.s = 1; Z.x = 0; Z.y = 0; aplicarZoom(false); } });
  vTrack.addEventListener("load", e => { if (e.target.tagName === "IMG" && Z.s > 1) { limitarZoom(); aplicarZoom(false); } }, true);
  const tienePrecio = p => typeof p.precio === "number";
  // Mensaje de los productos sin precio: es solo texto; para hablar con la vendedora está el botón de WhatsApp
  const SIN_PRECIO = "Consultá el precio con la vendedora";
  const precioTxt = p => tienePrecio(p) ? money(p.precio) : "Consultar precio";
  // "desde $X" o "precio a consultar" si ningún producto tiene precio cargado
  const desde = sub => {
    const ps = sub.productos.filter(tienePrecio).map(p => p.precio);
    return ps.length ? "desde " + money(Math.min(...ps)) : "precio a consultar";
  };
  // Agrupa por material (Plata 925, Acero blanco…) respetando el orden del catálogo
  const porMaterial = productos => {
    const m = new Map();
    productos.forEach(p => { const k = p.material || ""; (m.get(k) || m.set(k, []).get(k)).push(p); });
    return [...m.entries()];
  };
  const modelos = n => `${n} modelo${n === 1 ? "" : "s"}`;
  const totalLinea = line => line.subcategorias.reduce((n, s) => n + s.productos.length, 0);
  const sinStock = p => p.stock === 0;

  /* ---------- Barra de navegación: Mujer / Hombre / Unisex ---------- */
  const menu = $("#nav-menu");
  function renderMenu() {
    const abierto = menu.querySelector('button.nav__link[aria-expanded="true"]')?.getAttribute("aria-controls");
    menu.innerHTML = CAT.map(line => `
    <li class="nav__item">
      <button class="nav__link" aria-expanded="false" aria-controls="drop-${line.id}">${esc(line.nombre)}<span class="nav__caret" aria-hidden="true"></span></button>
      <div class="nav__drop" id="drop-${line.id}" hidden>
        <div class="nav__drop-head">
          <p class="nav__drop-title">${esc(line.nombre)}</p>
          <p class="nav__drop-sub">${esc(line.bajada)} · ${line.subcategorias.length} categorías</p>
        </div>
        <div class="chips">
          <button class="chip chip--all" data-line="${line.id}" data-sub="todo">
            <span class="chip__all-ico" aria-hidden="true">✦</span>
            <span class="chip__txt"><strong>Ver todo ${esc(line.nombre)}</strong><small>${modelos(totalLinea(line))}</small><small class="chip__from">ordenados por categoría</small></span>
          </button>
          ${line.subcategorias.map(sub => `
            <button class="chip" data-line="${line.id}" data-sub="${sub.id}">
              ${imgTag(firstImg(sub), sub.nombre, "100px")}
              <span class="chip__txt"><strong>${esc(sub.nombre)}</strong><small>${modelos(sub.productos.length)}</small><small class="chip__from">${desde(sub)}</small></span>
            </button>`).join("")}
        </div>
      </div>
    </li>`).join("") + `
    <li class="nav__item" id="nav-oferta"${OFERTAS.length || modoAdmin ? "" : " hidden"}><a class="nav__link nav__link--offer" href="#oferta">${OFERTAS.length > 1 ? "✦ Ofertas del día" : "✦ Oferta del día"}</a></li>
    <li class="nav__item nav__item--cta"><a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="${waLink("¡Hola *SP Joyas*! ✨ Estoy mirando la web y me gustaría que me asesoren.")}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>WhatsApp</a></li>`;
    if (abierto) menu.querySelector(`[aria-controls="${abierto}"]`)?.click();
  }
  renderMenu();

  const navLinks = () => menu.querySelectorAll("button.nav__link");
  const closeDrops = except => navLinks().forEach(b => {
    if (b === except) return;
    b.setAttribute("aria-expanded", "false");
    $("#" + b.getAttribute("aria-controls")).hidden = true;
  });
  const burger = $(".nav__burger");
  const setMobileMenu = open => {
    burger.setAttribute("aria-expanded", open);
    document.body.classList.toggle("menu-open", open);
  };
  burger.addEventListener("click", () => setMobileMenu(burger.getAttribute("aria-expanded") !== "true"));

  menu.addEventListener("click", e => {
    const link = e.target.closest("button.nav__link");
    if (link) {
      const open = link.getAttribute("aria-expanded") !== "true";
      closeDrops(link);
      link.setAttribute("aria-expanded", open);
      $("#" + link.getAttribute("aria-controls")).hidden = !open;
      // Las primeras fotos de cada categoría del menú abierto (la primera es la misma de su botón)
      if (open) CAT.find(l => "drop-" + l.id === link.getAttribute("aria-controls"))?.subcategorias.forEach(s => adelantarFotos(s.productos.slice(0, 2)));
      return;
    }
    const chip = e.target.closest(".chip");
    if (chip) { closeDrops(); setMobileMenu(false); openVitrina(chip.dataset.line, chip.dataset.sub, chip); return; }
    if (e.target.closest("a")) { closeDrops(); setMobileMenu(false); }
  });
  document.addEventListener("click", e => { if (!e.target.closest(".nav")) closeDrops(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeDrops(); setMobileMenu(false); } });

  // Botones del hero: abren la página con todo el catálogo de esa línea
  document.querySelectorAll("[data-open-line]").forEach(b =>
    b.addEventListener("click", () => openVitrina(b.dataset.openLine, "todo", b)));

  // Al apoyar el dedo o el mouse en una categoría ya se piden sus primeras fotos, antes de que termine el toque
  document.addEventListener("pointerover", e => {
    const b = e.target.closest?.("[data-line][data-sub], [data-open-line]");
    if (b) adelantarFotos(productosDe(b.dataset.openLine || b.dataset.line, b.dataset.sub || "todo").slice(0, 8));
  });
  // Con la página ya cargada, las primeras de cada línea (Mujer, Hombre y Unisex)
  const adelantarInicio = () => setTimeout(() => CAT.forEach(l => adelantarFotos(productosDe(l.id, "todo").slice(0, 3))), 800);
  if (document.readyState === "complete") adelantarInicio(); else window.addEventListener("load", adelantarInicio, { once: true });

  /* ---------- Vitrina (página de productos) ---------- */
  const vit = $("#vitrina");
  // Las fotos se piden cuando faltan unas dos pantallas para llegar. loading="lazy" solo no alcanza: la lista
  // se desplaza dentro de la vitrina y ahí el navegador las pide recién cuando están por verse.
  const porLlegar = new IntersectionObserver(vistas => vistas.forEach(v => {
    if (!v.isIntersecting) return;
    porLlegar.unobserve(v.target);
    v.target.loading = "eager";
  }), { root: $(".vitrina__sheet"), rootMargin: "1600px 0px" });
  function vigilarFotos() {
    porLlegar.disconnect();
    $("#vitrina-grid").querySelectorAll("img[loading=lazy]").forEach(i => porLlegar.observe(i));
  }
  let lastFocus = null;
  let vistaActual = null; // { lineId, subId }

  // Productos personalizados (hechos a pedido para una persona): Anillos/Lapiceras/Pulseras personalizadas,
  // Cadenas con iniciales… No muestran "¡Última unidad!" ni "N disponibles": se hacen a medida.
  const CATEGORIA_PERSONALIZADA = /personaliz|inicial/i;
  const esPersonalizado = sub => !!sub && CATEGORIA_PERSONALIZADA.test(sub.nombre);
  const subDe = p => CAT.flatMap(l => l.subcategorias).find(s => s.productos.includes(p));

  // Etiqueta de stock sobre la foto (en personalizados solo "Sin stock", si la vendedora lo marca en 0)
  function stockBadge(p, personalizado = esPersonalizado(subDe(p))) {
    if (typeof p.stock !== "number") return "";
    if (p.stock === 0) return `<span class="stock stock--out">Sin stock</span>`;
    if (personalizado || p.stockDeRelleno) return "";
    if (p.stock <= 3) return `<span class="stock stock--low">¡${p.stock === 1 ? "Última unidad" : `Últimas ${p.stock}`}!</span>`;
    return `<span class="stock stock--ok">${p.stock} disponibles</span>`;
  }

  // Insignia sobre la foto: cuántas fotos tiene y si tiene video (así se nota que hay más para ver)
  function insigniaGaleria(p) {
    const g = galeria(p);
    const videos = g.filter(m => m.tipo === "video").length, fotos = g.length - videos;
    if (g.length < 2 && !videos) return "";
    return `<span class="product__mas">${fotos ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-cam"/></svg>${fotos}` : ""}${videos ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-play"/></svg>${videos > 1 ? videos : "Video"}` : ""}</span>`;
  }
  // Panel: miniaturas de la galería con "hacer portada" y "quitar", y el botón para sumar fotos o videos
  const MAX_MEDIA = 10;
  function galeriaEdicionHTML(p) {
    const g = galeria(p);
    return g.map((m, i) => {
      const src = m.tipo === "video" ? m.poster : m.url;
      return `<div class="gal__it${i === 0 ? " is-portada" : ""}">
          ${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : `<span class="gal__sin">Video</span>`}
          ${m.tipo === "video" ? `<svg class="gal__play" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-play"/></svg>` : ""}
          ${i === 0 ? `<span class="gal__tag">Portada</span>` : `<button type="button" class="gal__btn gal__btn--portada" data-gal-portada="${i}" title="Usar como portada">★</button>`}
          <button type="button" class="gal__btn gal__btn--quitar" data-gal-quitar="${i}" title="Quitar">✕</button>
        </div>`;
    }).join("") + (g.length < MAX_MEDIA ? `
        <label class="gal__add"><input type="file" accept="image/*,video/mp4,video/quicktime,video/webm,.mov" multiple data-media hidden>
          <b>+</b><small>Foto o video</small></label>` : "");
  }

  // Oferta visible en la que está un producto (null si no está en ninguna). El enlace es el código del producto,
  // guardado en "items" de la oferta; si falta, también vale que usen la misma foto.
  // Si está en una oferta simple y en un combo, gana la simple (tiene precio propio).
  let ofertasIdx = null, ofertasIdxDe = null;
  function ofertaDe(p) {
    if (ofertasIdxDe !== OFERTAS) {
      ofertasIdx = new Map();
      ofertasIdxDe = OFERTAS;
      const visibles = OFERTAS.filter(visibleOf);
      for (const o of [...visibles.filter(o => !itemsDe(o).length), ...visibles.filter(o => itemsDe(o).length)])
        for (const k of [...codigosDe(o), o.img, ...itemsDe(o).map(i => i.img)]) if (k && !ofertasIdx.has(k)) ofertasIdx.set(k, o);
    }
    return ofertasIdx.get(p.codigo) || (p.img && ofertasIdx.get(p.img)) || null;
  }
  // Oferta con precio propio para el producto suelto (los combos no cambian el precio de cada producto)
  const ofertaSimple = p => { const o = ofertaDe(p); return o && !itemsDe(o).length && typeof o.precio === "number" ? o : null; };
  const precioFinal = p => ofertaSimple(p)?.precio ?? p.precio;

  const card = (p, line, sub, conLugar = false) => {
    const admin = modoAdmin;
    const out = sinStock(p);
    const oferta = out ? null : ofertaDe(p);
    const simple = oferta && ofertaSimple(p);
    const antes = simple ? precioAntesDe(simple) ?? p.precio : null;
    // Formato de WhatsApp: *texto* = negrita. Solo símbolos clásicos (✦ ✨ ▸):
    // los emojis "nuevos" (cámara, caritas) se rompen al precargarlos desde WhatsApp Web/Escritorio.
    const msg = [
      "¡Hola *SP Joyas*! ✨",
      "Quiero consultar por este producto:",
      "",
      `✦ *Producto:* ${p.nombre}`,
      `✦ *Línea:* ${line.nombre} · ${sub.nombre}`,
      `✦ *Código:* ${p.codigo}`,
      simple ? `✦ *Precio de oferta:* ${money(simple.precio)}` : `✦ *Precio web:* ${tienePrecio(p) ? money(p.precio) : "a consultar"}`,
      ...(p.img ? [`✦ *Foto:* ${new URL(p.img, location.href).href}`] : []), // dirección completa, para que se pueda tocar
      ...(p.grabado ? ["✦ *Texto a grabar:* "] : []),
      "",
      "▸ ¿Qué colores tienen disponibles?",
      "▸ Me gustaría coordinar para verlo en el local."
    ].join("\n");

    const vista = `
            <p class="product__desc">${esc(p.desc)}</p>
            ${simple
              ? `<p class="product__price product__price--oferta">${antes > simple.precio ? `<s>${money(antes)}</s> ` : ""}${money(simple.precio)}</p>`
              : `<p class="product__price${tienePrecio(p) ? "" : " product__price--ask"}">${tienePrecio(p) ? precioTxt(p) : SIN_PRECIO}</p>`}
            ${oferta ? `<button type="button" class="product__ver-oferta" data-ir-oferta="${oferta.id ?? ""}">${simple || !itemsDe(oferta).length ? "Ver la oferta" : `Viene en el combo “${esc(oferta.nombre)}”`} →</button>` : ""}
            ${out
              ? `<span class="btn btn--block btn--disabled" aria-disabled="true">Sin stock por ahora</span>`
              : `<a class="btn btn--wa btn--block" href="${waLink(msg)}" target="_blank" rel="noopener">
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>
              Consultar por WhatsApp
            </a>`}`;

    const edicion = `
            <div class="adm" data-codigo="${esc(p.codigo)}">
              ${catalogoEnBase ? `
              <label class="adm__f adm__f--full"><span>Nombre</span>
                <input type="text" maxlength="120" data-field="nombre" value="${esc(p.nombre)}"></label>
              <div class="adm__f adm__f--full adm__galeria">
                <span>Fotos y videos <small>· la primera es la portada</small></span>
                <div class="gal" data-gal>${galeriaEdicionHTML(p)}</div>
              </div>
              <div class="adm__f adm__f--full adm__foto">
                <label class="adm__check"><input type="checkbox" data-field="activo" ${p.activo !== false ? "checked" : ""}> Visible en la tienda</label>
                <button type="button" class="adm__del" data-eliminar>🗑 Eliminar</button>
              </div>` : ""}
              <label class="adm__f"><span>Precio ($)</span>
                <input type="number" min="0" step="1" inputmode="numeric" data-field="precio" value="${p.precio ?? ""}" placeholder="A consultar"></label>
              <div class="adm__f"><span>Stock</span>
                <div class="adm__stock">
                  <button type="button" data-step="-1" aria-label="Restar una unidad">−</button>
                  <input type="number" min="0" step="1" inputmode="numeric" data-field="stock" value="${p.stock ?? ""}" placeholder="—" aria-label="Stock (vacío = sin dato)">
                  <button type="button" data-step="1" aria-label="Sumar una unidad">+</button>
                </div></div>
              <label class="adm__f adm__f--full"><span>Descripción</span>
                <textarea rows="4" maxlength="400" data-field="desc">${esc(p.desc)}</textarea></label>
            </div>`;

    return `
        <article class="product${out ? " product--out" : ""}${p.activo === false ? " product--oculto" : ""}${admin && pendientes[p.codigo] ? " is-dirty" : ""}" data-producto="${esc(p.codigo)}">
          <div class="product__media"${galeria(p).length ? ` data-ver-fotos role="button" tabindex="0" aria-label="Ver fotos de ${esc(p.nombre)}"` : ""}>
            ${imgTag(p.img, p.nombre)}
            ${insigniaGaleria(p)}
            ${p.activo === false ? `<span class="product__oculto">Oculto</span>` : ""}
            ${oferta ? `<span class="product__oferta">✦ ${itemsDe(oferta).length ? "En combo" : "En oferta"}</span>`
              : p.tag && !out ? `<span class="product__tag">${esc(p.tag)}</span>` : ""}
            ${stockBadge(p, esPersonalizado(sub))}
          </div>
          <div class="product__body">
            <p class="product__code">${conLugar ? `${esc(line.nombre)} · ${esc(sub.nombre)} · ` : ""}${p.material ? `<span class="product__mat">${esc(p.material)}</span> · ` : ""}${esc(p.codigo)}</p>
            <h3>${esc(p.nombre)}</h3>
            ${admin ? edicion : vista}
          </div>
        </article>`;
  };

  // Deja visible (centrada) la pestaña de la categoría elegida
  function centerActiveTab() {
    const t = $("#vitrina-tabs"), a = $("#vitrina-tabs .is-active");
    if (a) t.scrollLeft = a.offsetLeft - t.offsetLeft - t.clientWidth / 2 + a.offsetWidth / 2;
  }

  function renderVitrina(lineId, subId, keepScroll = false) {
    const line = CAT.find(l => l.id === lineId);
    if (!line) return;
    const todo = subId === "todo";
    const sub = todo ? null : line.subcategorias.find(s => s.id === subId);
    if (!todo && !sub) return;
    vistaActual = { lineId, subId };
    busq.q = $("#busq").value = "";
    $("#busq-x").hidden = true;
    const scroll = $(".vitrina__sheet").scrollTop;

    const tab = (id, label, extra = "") =>
      `<button class="tab${extra}${id === subId ? " is-active" : ""}" data-line="${line.id}" data-sub="${id}" ${id === subId ? 'aria-current="true"' : ""}>${esc(label)}</button>`;
    $("#vitrina-lines").innerHTML = CAT.map(l =>
      `<button class="vitrina__line${l.id === line.id ? " is-active" : ""}" data-line="${l.id}" data-sub="todo">${esc(l.nombre)}</button>`).join("");
    $("#vitrina-tabs").innerHTML = tab("todo", "✦ Ver todo", " tab--all")
      + (modoAdmin && catalogoEnBase ? `<button type="button" class="tab tab--nueva" data-nueva-cat="${line.id}">+ Nueva categoría</button>` : "")
      + line.subcategorias.map(s => tab(s.id, s.nombre)).join("");

    if (todo) {
      $("#vitrina-crumb").textContent = `${line.nombre} ✦ ${modelos(totalLinea(line))} en ${line.subcategorias.length} categorías`;
      $("#vitrina-title").textContent = `Todo ${line.nombre}`;
      $("#vitrina-grid").innerHTML = line.subcategorias.map(s => `
        <h3 class="vitrina__group"><span>${esc(s.nombre)}</span><small>${modelos(s.productos.length)} · ${desde(s)}</small></h3>
        ${s.productos.map(p => card(p, line, s)).join("")}`).join("");
    } else {
      $("#vitrina-crumb").textContent = `${line.nombre} ✦ ${modelos(sub.productos.length)}`;
      $("#vitrina-title").textContent = sub.nombre;
      const grupos = porMaterial(sub.productos);
      $("#vitrina-grid").innerHTML = grupos.length > 1 || grupos[0][0]
        ? grupos.map(([mat, ps]) => `
        <h3 class="vitrina__group"><span>${esc(mat || "Otros")}</span><small>${modelos(ps.length)} · ${desde({ productos: ps })}</small></h3>
        ${ps.map(p => card(p, line, sub)).join("")}`).join("")
        : sub.productos.map(p => card(p, line, sub)).join("");
    }
    $(".vitrina__sheet").scrollTop = keepScroll ? scroll : 0;
    vigilarFotos();
    centerActiveTab();
  }

  /* ---------- Buscador: busca en todo el catálogo mientras se escribe ---------- */
  const busq = { q: "", linea: "", oferta: false, orden: "" };
  let vistaAntesDeBuscar = null; // para volver ahí al borrar la búsqueda
  const palabras = s => sinAcentos(s ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const SIN_VALOR = new Set(["de", "del", "la", "el", "los", "las", "para", "con", "y", "en", "un", "una", "o"]);
  // Otras formas de decir lo mismo: también encuentran la categoría de la derecha (salen después de lo exacto)
  const SINONIMOS = {
    collar: "cadena", cadenita: "cadena", gargantilla: "cadena", arito: "aro", arete: "aro", pendiente: "aro", argolla: "aro",
    sortija: "anillo", brazalete: "pulsera", pulserita: "pulsera", sombrero: "piluso", gorro: "piluso", gorrito: "gorra",
    cartera: "marroquineria", bolso: "marroquineria", bolsa: "marroquineria", sobre: "marroquineria", mochila: "marroquineria", rinonera: "marroquineria", morral: "bandolera",
    birome: "lapicera", poncho: "ruana", chalina: "panuelo", dama: "mujer", chica: "mujer", varon: "hombre", chico: "hombre"
  };
  // Plurales: "anillos" → "anillo", "collares" → "collar"
  const raiz = t => t.length > 3 && t.endsWith("s") ? t.slice(0, -1).replace(/([lrndz])e$/, "$1") : t;
  const coincide = (ws, t) => ws.some(w => w.startsWith(t) || (/^\d+$/.test(t) && w.endsWith(t)));
  // Sinónimos que empiezan con lo escrito: "car" ya vale por "cartera" → marroquinería
  // (chica, dama, varón… recién con 4 letras: si no, "c" traería toda la línea)
  const sinonimosDe = t => Object.keys(SINONIMOS).filter(k => k.startsWith(t) && (t.length > 3 || !/^(mujer|hombre)$/.test(SINONIMOS[k]))).map(k => SINONIMOS[k]);
  // La frase que se repite en casi todas las descripciones no sirve para buscar ("c" encontraría todo por "Consultá")
  const FRASE_COMUN = /consult[aá] por whatsapp.*$/i;
  // Todas las palabras tienen que estar (alcanza con las primeras letras). Primero lo que coincide en el nombre; al final, lo que no tiene stock.
  // Devuelve una función que puntúa un producto u oferta (null = no coincide).
  // Con parcial = true alcanza con que coincida alguna palabra (para sugerir algo parecido).
  function puntuador(texto, parcial = false) {
    const terminos = palabras(texto).filter((t, _, todos) => !SIN_VALOR.has(t) || todos.length === 1).map(raiz);
    // Mientras se escribe "anillos de…", la última palabra a medias ("d") no descarta resultados
    const ultima = terminos.length > 1 ? terminos[terminos.length - 1] : null;
    const aMedias = ultima && (/^[a-z]$/.test(ultima) || [...SIN_VALOR].some(x => x.startsWith(ultima))) ? ultima : null;
    const sinonimos = new Map(terminos.map(t => [t, sinonimosDe(t)]));
    return (nombreTxt, restoTxt, descTxt) => {
      const nombre = palabras(nombreTxt), resto = palabras(restoTxt);
      const desc = palabras(String(descTxt ?? "").replace(FRASE_COMUN, ""));
      let puntos = 0, aciertos = 0;
      for (const t of terminos) {
        const n = coincide(nombre, t) ? 3 : coincide(resto, t) ? 2
          : sinonimos.get(t).some(x => coincide([...nombre, ...resto], x)) || (t.length > 2 && coincide(desc, t)) ? 1 : 0;
        if (n && (!parcial || t.length > 2)) { puntos += n; aciertos++; }
        else if (!parcial && t !== aMedias) return null;
      }
      if (parcial) return terminos.length > 1 && aciertos ? aciertos * 10 + puntos : null;
      return puntos;
    };
  }
  function buscarProductos(texto, parcial) {
    const puntuar = puntuador(texto, parcial), res = [];
    for (const line of CAT) for (const sub of line.subcategorias) for (const p of sub.productos) {
      const puntos = puntuar(p.nombre, [sub.nombre, line.nombre, p.material, p.codigo, ofertaDe(p)?.nombre].join(" "), p.desc);
      if (puntos !== null) res.push({ p, line, sub, puntos: puntos - (sinStock(p) ? 100 : 0) });
    }
    return res.sort((a, b) => b.puntos - a.puntos);
  }
  // Ofertas que no se ven a través de un producto del catálogo (sin enlazar) y combos: salen con su propia tarjeta.
  // Tienen la misma forma que un resultado común, pero sin línea ni categoría.
  function buscarOfertas(texto, parcial) {
    const puntuar = puntuador(texto, parcial), codigos = new Set(productosCatalogo().filter(p => !sinStock(p)).map(p => p.codigo));
    return OFERTAS.filter(visibleOf).filter(o => itemsDe(o).length || !codigosDe(o).some(c => codigos.has(c))).flatMap(o => {
      const puntos = puntuar(o.nombre, itemsDe(o).map(i => i.nombre).join(" ") + " oferta", o.descripcion);
      return puntos === null ? [] : [{ o, p: { nombre: o.nombre, precio: o.precio }, line: { id: "" }, sub: null, puntos }];
    });
  }
  // Ofertas primero cuando empatan (el orden de sort es estable)
  const buscarTodo = (texto, parcial) => [...buscarOfertas(texto, parcial), ...buscarProductos(texto, parcial)].sort((a, b) => b.puntos - a.puntos);

  function tarjetaOfertaBuscada(o) {
    const d = datosOferta(o), foto = o.img || d.items.find(i => i.img)?.img;
    return `
        <article class="product">
          <div class="product__media"${foto ? ` data-foto-oferta="${OFERTAS.indexOf(o)}" role="button" tabindex="0" aria-label="Ver fotos de ${esc(o.nombre)}"` : ""}>
            ${imgTag(foto, o.nombre)}
            <span class="product__oferta">✦ ${d.combo ? "Combo" : "En oferta"}</span>
          </div>
          <div class="product__body">
            <p class="product__code">Oferta del día</p>
            <h3>${esc(o.nombre)}</h3>
            <p class="product__desc">${esc(o.descripcion)}</p>
            <p class="product__price ${d.conPrecio ? "product__price--oferta" : "product__price--ask"}">${d.conAntes ? `<s>${money(d.antes)}</s> ` : ""}${d.conPrecio ? money(o.precio) : SIN_PRECIO}</p>
            <button type="button" class="product__ver-oferta" data-ir-oferta="${o.id ?? ""}">Ver ${d.combo ? "el combo" : "la oferta"} →</button>
            <a class="btn btn--wa btn--block" href="${waLink(d.msg)}" target="_blank" rel="noopener">
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>
              Consultar por WhatsApp
            </a>
          </div>
        </article>`;
  }

  function renderBusqueda(keepScroll = false) {
    vistaActual = { buscar: true };
    const scroll = $(".vitrina__sheet").scrollTop;
    $("#busq-x").hidden = !busq.q;
    $("#vitrina-lines").innerHTML = CAT.map(l => `<button class="vitrina__line" data-line="${l.id}" data-sub="todo">${esc(l.nombre)}</button>`).join("");
    let todos = buscarTodo(busq.q);
    // Nada con todas las palabras ("gorra nike"): se muestra lo que coincide con alguna, avisando
    let parecidos = false;
    if (!todos.length && busq.q.trim()) { todos = buscarTodo(busq.q, true); parecidos = todos.length > 0; }
    const enOferta = r => r.o || (!sinStock(r.p) && ofertaDe(r.p));
    const hayOfertas = todos.some(enOferta);
    if (!busq.q.trim() && !busq.oferta) {
      // Todavía no escribió nada: accesos a las categorías con más productos
      const cats = CAT.flatMap(l => l.subcategorias.map(s => ({ l, s }))).sort((a, b) => b.s.productos.length - a.s.productos.length).slice(0, 10);
      $("#vitrina-crumb").textContent = `${todos.filter(r => !r.o).length} productos en el catálogo`;
      $("#vitrina-title").textContent = "¿Qué estás buscando?";
      $("#vitrina-tabs").innerHTML = "";
      $("#vitrina-grid").innerHTML = `<div class="busq-vacio"><p>Escribí un producto, un material o un código. O empezá por acá:</p>
        <div class="busq-ideas">${hayOfertas ? `<button class="tab tab--oferta" data-f="oferta">✦ En oferta</button>` : ""}${cats.map(({ l, s }) => `<button class="tab" data-line="${l.id}" data-sub="${s.id}">${esc(s.nombre)}</button>`).join("")}</div></div>`;
      return;
    }
    // Los números de cada filtro tienen en cuenta el otro (línea y oferta)
    const porOferta = busq.oferta ? todos.filter(enOferta) : todos;
    if (busq.linea && !porOferta.some(r => r.line.id === busq.linea)) busq.linea = "";
    const deLinea = r => !busq.linea || r.line.id === busq.linea;
    const lista = porOferta.filter(deLinea);
    if (busq.orden) {
      const signo = busq.orden === "menor" ? 1 : -1;
      const v = r => { const n = precioFinal(r.p); return typeof n === "number" ? n * signo : Infinity; }; // sin precio: al final
      lista.sort((a, b) => sinStock(a.p) - sinStock(b.p) || (v(a) === v(b) ? 0 : v(a) - v(b)));
    }
    const chip = (f, texto, n, on, extra = "") => `<button class="tab${extra}${on ? " is-active" : ""}" data-f="${f}" aria-pressed="${!!on}">${esc(texto)} <small>${n}</small></button>`;
    $("#vitrina-crumb").textContent = `${lista.length} ${parecidos ? (lista.length === 1 ? "parecido" : "parecidos") : lista.length === 1 ? "resultado" : "resultados"}`;
    $("#vitrina-title").textContent = busq.q.trim() ? `“${busq.q.trim()}”` : "Productos en oferta";
    $("#vitrina-tabs").innerHTML = !todos.length ? "" : chip("linea:", "Todo", porOferta.length, !busq.linea)
      + CAT.map(l => { const n = porOferta.filter(r => r.line.id === l.id).length; return n ? chip("linea:" + l.id, l.nombre, n, busq.linea === l.id) : ""; }).join("")
      + (hayOfertas || busq.oferta ? chip("oferta", "✦ En oferta", todos.filter(r => enOferta(r) && deLinea(r)).length, busq.oferta, " tab--oferta") : "")
      + `<select class="tab tab--orden" id="busq-orden" aria-label="Ordenar resultados">${[["", "Más parecidos"], ["menor", "Menor precio"], ["mayor", "Mayor precio"]].map(([v, t]) => `<option value="${v}"${busq.orden === v ? " selected" : ""}>${t}</option>`).join("")}</select>`;
    // Categorías que aparecen en los resultados: con pocas letras ("ca") ayudan a elegir entre Cadenas, Marroquinería…
    const cats = [...new Set(lista.map(r => r.sub).filter(Boolean))];
    const ideas = busq.q.trim() && !busq.oferta && cats.length > 1
      ? `<div class="busq-ideas busq-ideas--cats">${cats.slice(0, 8).map(s => { const r = lista.find(x => x.sub === s); return `<button class="tab" data-line="${r.line.id}" data-sub="${s.id}">${esc(s.nombre)}${cats.some(o => o !== s && o.nombre === s.nombre) ? ` ${esc(r.line.nombre)}` : ""} →</button>`; }).join("")}</div>` : "";
    $("#vitrina-grid").innerHTML = lista.length ? (parecidos ? `<p class="busq-parecidos">No encontramos “${esc(busq.q.trim())}” tal cual, pero esto se parece:</p>` : "") + ideas
        + lista.map(r => r.o ? tarjetaOfertaBuscada(r.o) : card(r.p, r.line, r.sub, true)).join("")
      : `<div class="busq-vacio"><p>No encontramos nada${busq.q.trim() ? ` con “${esc(busq.q.trim())}”` : ""}${busq.oferta ? " en oferta" : ""}. Probá con otra palabra o preguntanos: quizás lo tenemos en el local.</p>
        <a class="btn btn--wa" target="_blank" rel="noopener" href="${waLink(`¡Hola *SP Joyas*! ✨ Estoy buscando: ${busq.q.trim() || "ofertas"}. ¿Tienen algo así?`)}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>Preguntar por WhatsApp</a></div>`;
    $(".vitrina__sheet").scrollTop = keepScroll ? scroll : 0;
    vigilarFotos();
  }

  function abrirBuscador(opener) {
    if (vit.hidden) { lastFocus = opener || document.activeElement; vistaAntesDeBuscar = null; }
    Object.assign(busq, { q: "", linea: "", oferta: false, orden: "" });
    $("#busq").value = "";
    renderBusqueda();
    mostrarVitrina();
    $("#busq").focus({ preventScroll: true }); // en el mismo toque, para que el celular abra el teclado
  }
  let busqT;
  $("#busq").addEventListener("input", e => {
    if (vistaActual && !vistaActual.buscar) { vistaAntesDeBuscar = vistaActual; Object.assign(busq, { linea: "", oferta: false, orden: "" }); }
    vistaActual = { buscar: true };
    busq.q = e.target.value;
    $("#busq-x").hidden = !busq.q;
    clearTimeout(busqT);
    busqT = setTimeout(() => {
      if (!vistaActual?.buscar) return; // eligió una categoría mientras tanto
      if (!busq.q.trim() && !busq.oferta && vistaAntesDeBuscar) renderVitrina(vistaAntesDeBuscar.lineId, vistaAntesDeBuscar.subId);
      else renderBusqueda();
    }, 140);
  });
  const borrarBusqueda = () => { const i = $("#busq"); i.value = ""; i.dispatchEvent(new Event("input")); i.focus({ preventScroll: true }); };
  $("#busq-x").addEventListener("click", borrarBusqueda);
  $("#busq").addEventListener("keydown", e => {
    if (e.key === "Escape" && e.target.value) { e.preventDefault(); e.stopPropagation(); borrarBusqueda(); } // el primer Esc borra; el segundo cierra
  });
  $("#buscador").addEventListener("submit", e => { e.preventDefault(); $("#busq").blur(); }); // "Buscar" del teclado: lo esconde y deja ver los resultados
  $("#vitrina-tabs").addEventListener("change", e => { if (e.target.id === "busq-orden") { busq.orden = e.target.value; renderBusqueda(); } });
  document.querySelectorAll("[data-buscar]").forEach(b => b.addEventListener("click", () => {
    closeDrops(); setMobileMenu(false);
    abrirBuscador(b);
  }));
  $("#vitrina-buscar").addEventListener("click", () => { $(".vitrina__sheet").scrollTop = 0; $("#busq").focus({ preventScroll: true }); });

  function openVitrina(lineId, subId, opener) {
    if (vit.hidden) lastFocus = opener || document.activeElement;
    renderVitrina(lineId, subId);
    if (!vit.hidden) return;
    mostrarVitrina();
    $(".vitrina__back").focus({ preventScroll: true });
  }
  function mostrarVitrina() {
    if (!vit.hidden) return;
    vit.hidden = false;
    $(".vitrina__sheet").scrollTop = 0; // mientras estaba oculta no se podía mover: si no, abriría donde quedó la vez anterior
    centerActiveTab();
    document.body.classList.add("no-scroll");
    if (!(history.state && history.state.vitrina)) history.pushState({ vitrina: true }, "");
    requestAnimationFrame(() => vit.classList.add("is-open"));
  }

  function hideVitrina() {
    vit.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
    setTimeout(() => { vit.hidden = true; }, 250);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  // Cerrar = volver atrás en el historial (así funciona también el botón atrás del navegador)
  function closeVitrina() {
    if (history.state && history.state.vitrina) history.back();
    else hideVitrina();
  }
  window.addEventListener("popstate", () => {
    if (visor.open) return cerrarVisor(true);           // "atrás" con el visor abierto: cierra solo el visor
    if (history.state && history.state.vitrina) return; // volvió del visor a la vitrina: sigue abierta
    if (!vit.hidden) hideVitrina();
  });

  // Tocar la foto de un producto abre el visor con todas sus fotos y videos
  const verFotosProducto = el => {
    const p = buscar(el.closest("[data-producto]").dataset.producto);
    if (p) abrirVisor(galeria(p), 0, p.nombre);
  };
  const verFotosBuscada = el => { const o = OFERTAS[Number(el.dataset.fotoOferta)]; if (o) abrirVisor(fotosOferta(o), 0, o.nombre); };
  vit.addEventListener("click", e => {
    const m = e.target.closest("[data-ver-fotos]"), f = e.target.closest("[data-foto-oferta]");
    if (m) verFotosProducto(m);
    if (f) verFotosBuscada(f);
  });
  vit.addEventListener("keydown", e => {
    const m = (e.key === "Enter" || e.key === " ") && e.target.closest("[data-ver-fotos]");
    if (m) { e.preventDefault(); verFotosProducto(m); }
    const f = (e.key === "Enter" || e.key === " ") && e.target.closest("[data-foto-oferta]");
    if (f) { e.preventDefault(); verFotosBuscada(f); }
  });

  vit.addEventListener("click", e => {
    if (e.target.closest("[data-close]")) return closeVitrina();
    const f = e.target.closest("[data-f]");
    if (f) { // filtros del buscador
      if (f.dataset.f === "oferta") busq.oferta = !busq.oferta;
      else busq.linea = f.dataset.f.slice(6);
      return renderBusqueda();
    }
    const of = e.target.closest("[data-ir-oferta]");
    if (of) return irAOferta(of.dataset.irOferta);
    const nc = e.target.closest("[data-nueva-cat]");
    if (nc) return abrirNuevo(true);
    const t = e.target.closest(".tab, .vitrina__line");
    if (t) renderVitrina(t.dataset.line, t.dataset.sub);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !vit.hidden && !$("#admin-login").open && !$("#nuevo-dlg").open && !visor.open) closeVitrina(); });

  /* ---------- Ofertas del día ---------- */
  // Se leen de Supabase (tabla "ofertas", pueden ser varias). Si la base no responde, la sección no se muestra.
  // Ofertas ocultas (activo = false): Supabase no se las manda a los compradores;
  // el administrador, con su sesión, las recibe igual para poder volver a mostrarlas.
  const visibleOf = o => o.activo !== false;
  async function cargarOfertas() {
    if (!sbActivo) return;
    try {
      const t = modoAdmin ? await token() : undefined;
      const pedidas = modoAdmin ? null : ofertasPedidas; // el pedido del comienzo se usa una sola vez
      ofertasPedidas = null;
      const filas = await (pedidas || sb(RUTA_OFERTAS, { token: t }));
      if (Array.isArray(filas)) { OFERTAS = modoAdmin ? filas : filas.filter(visibleOf); ofertasEnBase = true; return; }
    } catch { /* sin conexión: quedan las que ya estaban cargadas */ }
    ofertasEnBase = false;
  }

  const track = $("#offers-track");
  // De la oferta al catálogo: a qué categoría lleva y qué producto(s) marca. Si la oferta no tiene un producto
  // enlazado (o está oculto), lleva a la categoría que corresponde a la primera palabra del nombre: "Gorra…" → Gorras.
  function destinoDeOferta(o) {
    const codigos = codigosDe(o);
    for (const line of CAT) for (const sub of line.subcategorias) {
      const suyos = sub.productos.map(p => p.codigo).filter(c => codigos.includes(c));
      if (suyos.length) return { line, sub, codigos: suyos };
    }
    const res = buscarProductos(palabras(o.nombre).find(t => !SIN_VALOR.has(t)) || "");
    const mejores = res.filter(r => r.puntos === res[0].puntos), votos = new Map();
    for (const r of mejores) votos.set(r.sub, (votos.get(r.sub) || 0) + 1);
    const r = mejores.sort((a, b) => votos.get(b.sub) - votos.get(a.sub))[0];
    return r ? { line: r.line, sub: r.sub, codigos: [] } : null;
  }
  function irAlCatalogo(o, opener) {
    const d = destinoDeOferta(o);
    if (!d) return;
    openVitrina(d.line.id, d.sub.id, opener);
    const cards = [...$("#vitrina-grid").querySelectorAll("[data-producto]")].filter(c => d.codigos.includes(c.dataset.producto));
    cards.forEach(c => c.classList.add("product--elegido"));
    if (!cards[0]) return;
    // Justo debajo de las pestañas, que quedan fijas arriba y si no taparían la foto
    cards[0].scrollIntoView({ block: "start", behavior: "instant" });
    $(".vitrina__sheet").scrollBy({ top: cards[0].getBoundingClientRect().top - $("#vitrina-tabs").getBoundingClientRect().bottom - 18, behavior: "instant" });
  }
  // Del catálogo a la oferta: cierra la vitrina y deja su tarjeta a la vista
  function irAOferta(id) {
    closeVitrina();
    setTimeout(() => {
      const c = [...track.children].find(x => x.dataset.oferta === id);
      if (!c) return;
      $("#oferta").scrollIntoView({ block: "start" });
      track.scrollTo({ left: track.scrollLeft + c.getBoundingClientRect().left - track.getBoundingClientRect().left - (parseFloat(getComputedStyle(track).paddingLeft) || 0) });
    }, 320); // cuando terminó de cerrarse
  }
  // Códigos de los productos del catálogo enlazados a una oferta. En "items" hay dos clases de elementos:
  // los productos de un combo (con nombre) y los enlaces { codigo, enlace: true }, que no se muestran como combo.
  const codigosDe = o => (Array.isArray(o.items) ? o.items : []).map(i => i && i.codigo).filter(Boolean);
  const enlacesDe = o => (Array.isArray(o.items) ? o.items : []).filter(i => i && i.enlace && i.codigo).map(i => i.codigo);
  // Productos del combo. Los combos viejos (solo texto en "incluye") se leen como productos sin foto.
  const itemsDe = o => Array.isArray(o.items) && o.items.length
    ? o.items.filter(i => i && i.nombre).map(i => ({ nombre: String(i.nombre), detalle: String(i.detalle || ""), precio: typeof i.precio === "number" ? i.precio : null, img: i.img || null, codigo: i.codigo || null }))
    : (o.incluye || []).filter(Boolean).map(n => ({ nombre: String(n), detalle: "", precio: null, img: null }));
  // "Precio antes": el que cargó la vendedora o, si lo dejó vacío, la suma de los productos del combo
  const precioAntesDe = o => {
    if (typeof o.precio_separado === "number") return o.precio_separado;
    const it = itemsDe(o);
    return it.length > 1 && it.every(i => typeof i.precio === "number") ? it.reduce((s, i) => s + i.precio, 0) : null;
  };
  function datosOferta(o) {
    const items = itemsDe(o);
    const conPrecio = typeof o.precio === "number";
    const antes = precioAntesDe(o);
    const conAntes = typeof antes === "number" && conPrecio && antes > o.precio;
    const combo = items.length > 0;
    const msg = [
      "¡Hola *SP Joyas*! ✨",
      combo ? "Quiero este *combo de la oferta del día:*" : "Quiero esta *oferta del día:*",
      "",
      `✦ *Oferta:* ${o.nombre}`,
      ...(combo ? [`✦ *Incluye:* ${items.map(i => i.nombre).join(", ")}`] : []),
      `✦ *Precio:* ${conPrecio ? money(o.precio) : "a consultar"}`,
      ...(o.img ? [`✦ *Foto:* ${new URL(o.img, location.href).href}`] : []),
      "",
      "▸ ¿Qué opciones tienen disponibles hoy?"
    ].join("\n");
    return { items, conPrecio, antes, conAntes, combo, msg };
  }
  // Precio. En la tarjeta: "Antes $X · Ahorrás $Y" en un renglón y el precio grande abajo (más compacto)
  const precioHTML = (o, d, enTarjeta = false) => `
        <div class="offer__price">
          ${d.conAntes ? (enTarjeta
            ? `<p class="offer__was">Antes <s>${money(d.antes)}</s> <span class="offer__save">Ahorrás ${money(d.antes - o.precio)}</span></p>`
            : `<p class="offer__was">${d.combo ? "Comprado por separado" : "Antes"} <s>${money(d.antes)}</s></p>`) : ""}
          <p class="offer__now">${d.conPrecio ? money(o.precio) : `<span class="offer__ask">Consultá el precio</span>`}</p>
          ${d.conAntes && !enTarjeta ? `<p class="offer__save">Ahorrás ${money(d.antes - o.precio)}</p>` : ""}
        </div>`;

  // Gorras, pilusos y sombreros van en la cabeza: el recorte de la foto muestra la parte de arriba
  const VA_EN_LA_CABEZA = /\b(gorr[ao]s?|gorrit[ao]s?|pilusos?|sombreros?|viseras?|boinas?)\b/i;
  function tarjetaOferta(o, idx) {
    const d = datosOferta(o);
    const destino = d.combo ? null : destinoDeOferta(o); // los combos ya tienen "Ver qué incluye"
    const conFotos = d.items.filter(i => i.img);
    // Foto: la principal; si un combo no tiene, un collage con las fotos de sus productos
    const visual = o.img ? `<div class="offer__img${!d.combo && VA_EN_LA_CABEZA.test(o.nombre) ? " offer__img--arriba" : ""}" data-ver-oferta="${idx}" role="button" tabindex="0" aria-label="Ver fotos">${imgTag(o.img, o.nombre)}</div>`
      : conFotos.length ? `<div class="offer__img offer__collage" data-ver-oferta="${idx}" role="button" tabindex="0" aria-label="Ver fotos" data-n="${Math.min(conFotos.length, 4)}">${conFotos.slice(0, 4).map(i => imgTag(i.img, i.nombre)).join("")}</div>`
      : "";
    let incluye = "";
    if (d.combo) {
      const fotos = d.items.some(i => i.img);
      const max = fotos ? 4 : 2; // miniaturas: 4 por fila; lista de texto: 2 renglones (el resto en "Ver qué incluye")
      const visibles = d.items.length > max ? d.items.slice(0, max - 1) : d.items;
      const resto = d.items.length - visibles.length;
      incluye = `
        <div class="offer__inc">
          <p class="offer__inc-tit">Incluye ${d.items.length} producto${d.items.length > 1 ? "s" : ""}</p>
          ${fotos
            ? `<div class="offer__thumbs">${visibles.map(i => `<button type="button" class="offer__thumb" data-ver-combo="${idx}" title="${esc(i.nombre)}">${i.img ? imgTag(i.img, i.nombre, "100px") : "<b>✦</b>"}<small>${esc(i.nombre)}</small></button>`).join("")}${resto ? `<button type="button" class="offer__thumb offer__thumb--mas" data-ver-combo="${idx}"><b>+${resto}</b><small>más</small></button>` : ""}</div>`
            : `<ul class="offer__list">${visibles.map(i => `<li>${esc(i.nombre)}</li>`).join("")}${resto ? `<li>y ${resto} más</li>` : ""}</ul>`}
          <button type="button" class="offer__ver" data-ver-combo="${idx}">Ver qué incluye →</button>
        </div>`;
    }
    return `
      <article class="offer__card${visibleOf(o) ? "" : " offer__card--oculta"}${d.combo ? " offer__card--combo" : ""}" data-oferta="${o.id ?? ""}">
        <div class="offer__stamp" aria-hidden="true"><span>${d.combo ? "COMBO" : "OFERTA"}</span></div>
        ${visibleOf(o) ? "" : `<p class="offer__oculta">👁 Oculta · los compradores no la ven</p>`}
        ${modoAdmin && ofertasEnBase ? `<button type="button" class="offer__edit" data-editar-oferta="${o.id}">✎ Editar${d.combo || codigosDe(o).length ? "" : " · sin enlazar"}</button>` : ""}
        ${visual}
        <h3 class="offer__name">${esc(o.nombre)}</h3>
        <p class="offer__lead">${esc(o.descripcion)}</p>
        ${incluye}
        ${precioHTML(o, d, true)}
        <a class="btn btn--offer btn--wa" href="${waLink(d.msg)}" target="_blank" rel="noopener">
          <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>
          ${d.combo ? "Lo quiero por WhatsApp" : "La quiero por WhatsApp"}
        </a>
        ${destino ? `<button type="button" class="offer__catalogo" data-al-catalogo="${idx}">${destino.codigos.length ? "Ver en el catálogo" : "Ver similares"} →</button>` : ""}
      </article>`;
  }

  // Detalle de un combo: cada producto con su foto, características y precio suelto
  // Fotos de una oferta para el visor: la principal y la de cada producto del combo (con su nombre)
  const fotosOferta = o => {
    const vistas = new Set();
    return [o.img && { tipo: "foto", url: o.img, titulo: o.nombre }, ...itemsDe(o).map(i => i.img && { tipo: "foto", url: i.img, titulo: i.nombre })]
      .filter(m => m && !vistas.has(m.url) && vistas.add(m.url));
  };
  const comboDlg = $("#combo-dlg");
  let comboActual = null;
  function abrirCombo(o) {
    const d = datosOferta(o);
    comboActual = o;
    $("#cd-title").textContent = o.nombre;
    $("#cd-lead").textContent = o.descripcion;
    $("#cd-items").innerHTML = d.items.map(i => `
      <li class="cd-item">
        <div class="cd-item__img"${i.img ? ` data-ver-item="${esc(i.img)}" role="button" tabindex="0" aria-label="Ver foto de ${esc(i.nombre)}"` : ""}>${i.img ? imgTag(i.img, i.nombre, "100px") : "<b>✦</b>"}</div>
        <div class="cd-item__txt">
          <strong>${esc(i.nombre)}</strong>
          ${i.detalle ? `<span>${esc(i.detalle)}</span>` : ""}
          ${typeof i.precio === "number" ? `<small>Suelto: ${money(i.precio)}</small>` : ""}
        </div>
      </li>`).join("");
    $("#cd-total").innerHTML = precioHTML(o, d);
    $("#cd-wa").href = waLink(d.msg);
    comboDlg.showModal();
  }
  $("#cd-close").addEventListener("click", () => comboDlg.close());
  comboDlg.addEventListener("click", e => {
    if (e.target === comboDlg) return comboDlg.close(); // tocar afuera cierra
    const f = e.target.closest("[data-ver-item]");
    if (f && comboActual) {
      const fotos = fotosOferta({ ...comboActual, img: null });
      abrirVisor(fotos, Math.max(0, fotos.findIndex(m => m.url === f.dataset.verItem)), comboActual.nombre);
    }
  });
  const verFotosOferta = el => { const o = OFERTAS[Number(el.dataset.verOferta)]; if (o) abrirVisor(fotosOferta(o), 0, o.nombre); };
  $("#offers-track").addEventListener("click", e => {
    const b = e.target.closest("[data-ver-combo]");
    if (b) return abrirCombo(OFERTAS[Number(b.dataset.verCombo)]);
    const cat = e.target.closest("[data-al-catalogo]");
    if (cat) return irAlCatalogo(OFERTAS[Number(cat.dataset.alCatalogo)], cat);
    const v = e.target.closest("[data-ver-oferta]");
    if (v) verFotosOferta(v);
  });
  $("#offers-track").addEventListener("keydown", e => {
    const v = (e.key === "Enter" || e.key === " ") && e.target.closest("[data-ver-oferta]");
    if (v) { e.preventDefault(); verFotosOferta(v); }
  });

  function renderOfertas() {
    // Los textos cuentan solo las que ven los compradores
    const n = OFERTAS.filter(visibleOf).length, plural = n > 1;
    const ocultas = OFERTAS.length - n;
    const admin = modoAdmin && ofertasEnBase;
    $("#oferta").hidden = !n && !admin;
    $("#offer-title").textContent = plural ? `${n} ofertas del día` : n ? "La oferta del día" : "Ofertas del día";
    if (admin && ocultas) $("#offer-title").insertAdjacentHTML("beforeend", ` <small class="offer__ocultas">+ ${ocultas} oculta${ocultas > 1 ? "s" : ""}</small>`);
    $("#offer-new").hidden = !admin;
    $("#offer-empty").hidden = !(admin && !OFERTAS.length);
    track.innerHTML = OFERTAS.map((o, i) => tarjetaOferta(o, i)).join("");
    track.classList.toggle("is-single", OFERTAS.length === 1);
    track.scrollLeft = 0;
    // Textos y accesos que dicen "oferta" u "ofertas"
    document.querySelectorAll(".js-ir-oferta").forEach(a => { a.textContent = plural ? a.dataset.plur : a.dataset.sing; a.hidden = !n; });
    const nav = $("#nav-oferta");
    if (nav) { nav.hidden = !n && !modoAdmin; nav.firstElementChild.textContent = plural ? "✦ Ofertas del día" : "✦ Oferta del día"; }
    actualizarFlechas();
  }
  // Flechas (compu) y aviso de deslizar (celular): solo si las tarjetas no entran a lo ancho
  function actualizarFlechas() {
    const desborda = track.scrollWidth > track.clientWidth + 4;
    $("#offer-hint").hidden = !desborda;
    $("#offers-prev").hidden = !desborda || track.scrollLeft < 8;
    $("#offers-next").hidden = !desborda || track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    despejarFlecha();
  }
  // Una tarjeta exacta (ancho + separación): al moverse siempre quedan tarjetas enteras
  const pasoTarjeta = () => (track.querySelector(".offer__card")?.offsetWidth || 320) + (parseFloat(getComputedStyle(track).columnGap) || 24);
  $("#offers-prev").addEventListener("click", () => track.scrollBy({ left: -pasoTarjeta(), behavior: "smooth" }));
  $("#offers-next").addEventListener("click", () => track.scrollBy({ left: pasoTarjeta(), behavior: "smooth" }));
  track.addEventListener("scroll", actualizarFlechas, { passive: true });
  window.addEventListener("resize", actualizarFlechas);
  // El botón flotante de WhatsApp se esconde mientras pasa por arriba de la flecha de las ofertas
  // (cada tarjeta ya tiene su propio botón de WhatsApp a la vista)
  const flotante = $(".wa-float");
  function despejarFlecha() {
    const a = $("#offers-next").getBoundingClientRect(), b = flotante.getBoundingClientRect(), m = 10;
    flotante.classList.toggle("is-tapando", a.width > 0 && a.right > b.left - m && a.left < b.right + m && a.bottom > b.top - m && a.top < b.bottom + m);
  }
  window.addEventListener("scroll", despejarFlecha, { passive: true });
  window.addEventListener("resize", despejarFlecha);

  await cargarOfertas();
  renderOfertas();

  /* ---------- Instagram (pie de página): sale de CONFIG.instagram ---------- */
  if (CONFIG.instagram) {
    $("#footer-ig").href = CONFIG.instagram;
    $("#footer-ig-user").textContent = "@" + CONFIG.instagram.replace(/\/+$/, "").split("/").pop();
    $("#footer-ig").hidden = false;
  }

  /* ---------- Dirección del local: sale de CONFIG.direccion y CONFIG.horarios ---------- */
  if (CONFIG.direccion) {
    const [calle, ...lugar] = CONFIG.direccion.split(",").map(t => t.trim());
    $("#footer-dir").innerHTML = `${esc(calle)}<br>${esc(lugar.join(", "))}`;
    $("#footer-horarios").textContent = CONFIG.horarios || "";
    $("#footer-local").hidden = false;
    document.querySelectorAll(".js-mapa").forEach(a => {
      a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.direccion + ", Argentina");
      a.hidden = false;
    });
    $(".offer__local").textContent = `Estamos en ${calle}, ${lugar[0] || ""}`;
  }

  /* ---------- Links genéricos de WhatsApp ---------- */
  document.querySelectorAll(".js-wa").forEach(a => {
    a.href = waLink(a.dataset.msg || "¡Hola *SP Joyas*! ✨");
    a.target = "_blank";
    a.rel = "noopener";
    if (a.classList.contains("btn")) { a.classList.remove("btn--primary"); a.classList.add("btn--wa"); }
  });

  /* ---------- Footer: qué vendemos ---------- */
  function renderFooter() {
    $("#footer-sell").innerHTML = CAT.map(l => `
    <div>
      <p class="footer__line">${esc(l.nombre)}</p>
      <ul><li><button class="footer__all" data-line="${l.id}" data-sub="todo">✦ Ver todo</button></li>${l.subcategorias.map(s => `<li><button data-line="${l.id}" data-sub="${s.id}">${esc(s.nombre)}</button></li>`).join("")}</ul>
    </div>`).join("");
  }
  renderFooter();
  $("#footer-sell").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b) openVitrina(b.dataset.line, b.dataset.sub, b);
  });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Aparición suave al hacer scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".offer__head, .offers").forEach(el => { el.classList.add("reveal"); io.observe(el); });

  /* =========================================================
     MODO ADMINISTRADOR
     Editar precio, stock y descripción desde la misma página.
     ========================================================= */
  const loginDlg = $("#admin-login");
  const bar = $("#admin-bar");

  const buscar = codigo => {
    for (const l of CAT) for (const s of l.subcategorias) for (const p of s.productos) if (p.codigo === codigo) return p;
  };
  const cantPendientes = () => Object.keys(pendientes).length;

  function toast(texto, tipo = "ok") {
    const t = $("#toast");
    t.textContent = texto;
    t.className = `toast toast--${tipo} is-on`;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("is-on"), 3200);
  }

  function actualizarBarra() {
    const n = cantPendientes();
    $("#admin-status").textContent = n ? `${n} producto${n > 1 ? "s" : ""} con cambios sin guardar` : "Todo guardado";
    $("#admin-status").classList.toggle("is-dirty", n > 0);
    $("#admin-save").disabled = n === 0;
    $("#admin-discard").disabled = n === 0;
  }

  function rerender() {
    renderMenu();
    renderFooter();
    if (!vit.hidden && vistaActual?.buscar) renderBusqueda(true);
    else if (!vit.hidden && vistaActual) {
      const l = CAT.find(x => x.id === vistaActual.lineId);
      const existe = vistaActual.subId === "todo" || (l && l.subcategorias.some(s => s.id === vistaActual.subId));
      renderVitrina(vistaActual.lineId, existe ? vistaActual.subId : "todo", true);
    }
  }

  // Pone o saca "#gestion-spj" de la barra de direcciones sin recargar ni sumar pasos al historial.
  // La marca "panel" distingue volver con "atrás" de escribir la dirección (ver hashchange)
  function ponerDireccion(admin) {
    const { panel: _, ...estado } = history.state || {};
    history.replaceState(admin ? { ...estado, panel: true } : estado, "", location.pathname + location.search + (admin ? ACCESO_SECRETO : ""));
  }
  async function setModoAdmin(on) {
    modoAdmin = on;
    ponerDireccion(on);
    document.body.classList.toggle("is-admin", on);
    bar.hidden = !on;
    $("#admin-new").hidden = !(on && catalogoEnBase);
    renderOfertas();
    actualizarBarra();
    rerender();
    // El administrador ve también los productos y las ofertas ocultas (al salir, se dejan de ver)
    if (await cargarCatalogo()) { $("#admin-new").hidden = !(on && catalogoEnBase); rerender(); }
    if (!on) OFERTAS = OFERTAS.filter(visibleOf);
    await cargarOfertas();
    renderOfertas();
    if (!vit.hidden) rerender(); // carteles de oferta
  }

  /* ---------- Sesión de Supabase (se guarda en este navegador) ---------- */
  const leerSesion = () => { try { return JSON.parse(localStorage.getItem(SESION_KEY)); } catch { return null; } };
  const guardarSesion = d => localStorage.setItem(SESION_KEY, JSON.stringify({
    access_token: d.access_token, refresh_token: d.refresh_token,
    expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600)
  }));
  const borrarSesion = () => localStorage.removeItem(SESION_KEY);

  // Devuelve un token válido; si está por vencer lo renueva solo
  async function token() {
    const s = leerSesion();
    if (!s) return null;
    if (s.expires_at * 1000 - Date.now() > 60e3) return s.access_token;
    try {
      const d = await sb("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: s.refresh_token } });
      guardarSesion(d);
      return d.access_token;
    } catch {
      borrarSesion();
      return null;
    }
  }

  async function esAdministrador(t) {
    const filas = await sb("/rest/v1/admins?select=user_id", { token: t });
    return Array.isArray(filas) && filas.length > 0;
  }

  const mensajeError = err => {
    const m = (err && err.message) || "";
    if (/invalid login credentials/i.test(m)) return "Email o contraseña incorrectos.";
    if (/email not confirmed/i.test(m)) return "El email todavía no está confirmado en Supabase.";
    if (err && err.status === 429) return "Demasiados intentos. Esperá unos minutos y volvé a probar.";
    if (err instanceof TypeError) return "No hay conexión con la base de datos. Revisá internet.";
    return m || "Ocurrió un error.";
  };

  // Entrar: no hay botón a la vista de los clientes. El ingreso se abre solo
  // con la dirección secreta  spjoyas.com.ar/#gestion-spj  (guardala en favoritos).
  async function abrirLogin() {
    if (location.hash !== ACCESO_SECRETO || modoAdmin || loginDlg.open) return;
    // Con la sesión guardada en este navegador entra directo, sin volver a pedir la contraseña
    if (sbActivo && leerSesion()) {
      try {
        const t = await token();
        if (t && await esAdministrador(t)) { await setModoAdmin(true); return toast("Entraste al modo administrador."); }
        borrarSesion();
      } catch { /* sin conexión: se pide el ingreso */ }
    }
    $("#admin-error").textContent = sbActivo ? "" : "Falta conectar la base de datos: completá CONFIG.supabase en productos.js (ver COMO-USAR.md).";
    $("#admin-submit").disabled = !sbActivo;
    loginDlg.showModal();
    $("#admin-pass").value = "";
    $("#admin-email").focus();
  }
  window.addEventListener("hashchange", () => {
    // Después de "Salir", el botón "atrás" puede traer de vuelta la dirección del panel: no vuelve a pedir el ingreso
    if (location.hash === ACCESO_SECRETO && !modoAdmin && history.state?.panel) return ponerDireccion(false);
    abrirLogin();
  });
  // Si se cierra el ingreso sin entrar, la dirección vuelve a ser la de los clientes
  loginDlg.addEventListener("close", () => { if (!modoAdmin) ponerDireccion(false); });
  // En el panel, los accesos internos (#inicio, #oferta) bajan hasta la sección sin cambiar la dirección
  document.addEventListener("click", e => {
    const a = modoAdmin && e.target.closest('a[href^="#"]'), destino = a && a.hash.length > 1 && document.getElementById(a.hash.slice(1));
    if (destino) { e.preventDefault(); destino.scrollIntoView(); }
  });
  $("#admin-cancel").addEventListener("click", () => loginDlg.close());
  $("#admin-form").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("#admin-submit");
    btn.disabled = true;
    $("#admin-error").textContent = "";
    try {
      const d = await sb("/auth/v1/token?grant_type=password", {
        method: "POST", body: { email: $("#admin-email").value.trim(), password: $("#admin-pass").value }
      });
      if (!(await esAdministrador(d.access_token))) {
        await sb("/auth/v1/logout", { method: "POST", token: d.access_token }).catch(() => {});
        throw new Error("Este usuario no tiene permiso de administrador.");
      }
      guardarSesion(d);
      loginDlg.close();
      setModoAdmin(true);
      toast("Bienvenida/o al modo administrador. Abrí el catálogo para editar.");
    } catch (err) {
      $("#admin-error").textContent = mensajeError(err);
    } finally {
      btn.disabled = false;
    }
  });

  // "21.950" escrito con punto es 21950 (el navegador lo tomaría como 21,95)
  const sinPuntoDeMiles = v => /^\d{1,3}\.\d{3}$/.test(v) ? v.replace(".", "") : v;
  document.addEventListener("change", e => {
    if (!e.target.matches?.('#np-precio, #of-precio, #of-antes, [data-k="precio"], [data-field="precio"]')) return;
    const v = sinPuntoDeMiles(e.target.value);
    if (v !== e.target.value) { e.target.value = v; e.target.dispatchEvent(new Event("input", { bubbles: true })); }
  }, true);

  // Editar: cada cambio se guarda en "pendientes" hasta tocar "Guardar"
  function registrarCambio(input) {
    const box = input.closest(".adm");
    const codigo = box.dataset.codigo;
    const p = buscar(codigo);
    const campo = input.dataset.field;
    let valor = campo === "precio" ? sinPuntoDeMiles(input.value) : input.value;
    if (campo === "precio" || campo === "stock") {
      valor = String(valor).trim() === "" ? null : Math.max(0, Math.round(Number(valor)));
      if (valor !== null && !Number.isFinite(valor)) return;
    } else if (campo === "activo") {
      valor = input.checked;
    }
    p[campo] = valor;
    (pendientes[codigo] ||= {})[campo] = valor;
    const card = box.closest(".product");
    card.classList.add("is-dirty");
    if (campo === "activo") {
      card.classList.toggle("product--oculto", !valor);
      card.querySelector(".product__oculto")?.remove();
      if (!valor) card.querySelector(".product__media").insertAdjacentHTML("beforeend", `<span class="product__oculto">Oculto</span>`);
    }
    if (campo === "nombre") card.querySelector("h3").textContent = valor;
    if (campo === "stock") {
      p.stockDeRelleno = false; // lo acaba de confirmar la vendedora
      card.classList.toggle("product--out", valor === 0);
      card.querySelector(".stock")?.remove();
      card.querySelector(".product__media").insertAdjacentHTML("beforeend", stockBadge(p));
    }
    actualizarBarra();
  }
  vit.addEventListener("input", e => { if (modoAdmin && e.target.matches("[data-field]:not([type=checkbox])")) registrarCambio(e.target); });
  vit.addEventListener("change", e => { if (modoAdmin && e.target.matches("input[type=checkbox][data-field]")) registrarCambio(e.target); });

  /* ---------- Fotos: se achican en el navegador y se suben a Supabase ---------- */
  async function prepararFoto(file) {
    let bmp;
    try { bmp = await createImageBitmap(file); }
    catch { throw new Error("No se pudo leer la foto. Si es de iPhone (HEIC), subila desde el celular o pasala a JPG."); }
    const escala = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * escala);
    c.height = Math.round(bmp.height * escala);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((ok, mal) => c.toBlob(b => b ? ok(b) : mal(new Error("No se pudo procesar la foto.")), "image/jpeg", 0.82));
  }
  // Sube un archivo al espacio "productos" de Supabase y devuelve su dirección pública
  let rutaN = 0;
  async function subirArchivo(blob, carpeta, codigo, ext, tipo) {
    const t = await token();
    if (!t) throw new Error("Tu sesión venció. Volvé a ingresar.");
    const ruta = `${carpeta}/${codigo.toLowerCase()}-${Date.now()}${rutaN++ % 100}.${ext}`;
    const base = SB.url.replace(/\/$/, "") + "/storage/v1/object";
    const r = await fetch(`${base}/productos/${ruta}`, {
      method: "POST", headers: { apikey: SB.anonKey, Authorization: `Bearer ${t}`, "Content-Type": tipo,
        "Cache-Control": "max-age=31536000" }, body: blob // cada archivo tiene un nombre único: se puede recordar un año
    });
    if (!r.ok) {
      const d = await r.json().catch(() => ({}));
      const m = String(d.message || d.error || r.status);
      // Videos sin habilitar todavía en Supabase (falta ejecutar el setup.sql nuevo)
      if (tipo.startsWith("video/") && (/mime|not supported|exceeded|too large|payload/i.test(m) || r.status === 413))
        throw new Error("Supabase todavía no acepta videos: ejecutá de nuevo supabase/setup.sql en Supabase.");
      throw new Error("No se pudo subir: " + m);
    }
    return `${base}/public/productos/${ruta}`;
  }
  async function subirFoto(file, carpeta, codigo) {
    return subirArchivo(await prepararFoto(file), carpeta, codigo, "jpg", "image/jpeg");
  }

  // Videos: se suben tal cual (no se pueden achicar en el navegador), con una miniatura sacada del propio video
  const MAX_VIDEO_MB = 30;
  const TIPOS_VIDEO = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" };
  const tipoVideo = f => f.type in TIPOS_VIDEO ? f.type
    : ({ mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm" })[(f.name.split(".").pop() || "").toLowerCase()];
  const esArchivoVideo = f => f.type.startsWith("video/") || !!tipoVideo(f);
  function miniaturaDeVideo(file) {
    return new Promise(listo => {
      const v = document.createElement("video");
      const url = URL.createObjectURL(file);
      let fin = false;
      const terminar = b => { if (fin) return; fin = true; URL.revokeObjectURL(url); v.removeAttribute("src"); listo(b); };
      setTimeout(() => terminar(null), 10000);
      v.muted = true; v.playsInline = true; v.preload = "auto";
      v.onloadeddata = () => { v.currentTime = Math.min(.5, (v.duration || 1) / 3); };
      v.onseeked = () => {
        if (!v.videoWidth) return terminar(null);
        const escala = Math.min(1, 1000 / Math.max(v.videoWidth, v.videoHeight));
        const c = document.createElement("canvas");
        c.width = Math.round(v.videoWidth * escala); c.height = Math.round(v.videoHeight * escala);
        try { c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); c.toBlob(b => terminar(b), "image/jpeg", .82); }
        catch { terminar(null); }
      };
      v.onerror = () => terminar(null);
      v.src = url;
    });
  }
  async function subirVideo(file, carpeta, codigo) {
    const tipo = tipoVideo(file);
    if (!tipo) throw new Error("Ese formato de video no se puede usar. Subí un video MP4 o MOV.");
    const mb = file.size / 1048576;
    if (mb > MAX_VIDEO_MB) throw new Error(`El video pesa ${Math.round(mb)} MB y el máximo es ${MAX_VIDEO_MB} MB. Probá con uno más corto (hasta 30 segundos).`);
    const mini = await miniaturaDeVideo(file);
    const url = await subirArchivo(file, carpeta, codigo, TIPOS_VIDEO[tipo], tipo);
    const poster = mini ? await subirArchivo(mini, carpeta, codigo, "jpg", "image/jpeg").catch(() => null) : null;
    return { tipo: "video", url, poster };
  }

  /* ---------- Galería del producto (panel): sumar fotos o videos, elegir portada, quitar ---------- */
  const mediaOriginal = {}; // galería guardada de cada producto con cambios sin guardar (para borrar después lo que se quitó)
  const urlsDe = lista => lista.flatMap(m => [m.url, m.poster]).filter(Boolean);
  function setGaleria(codigo, lista) {
    const p = buscar(codigo);
    if (!(codigo in mediaOriginal)) mediaOriginal[codigo] = galeria(p);
    p.media = lista;
    p.img = portadaDe(lista);
    Object.assign(pendientes[codigo] ||= {}, { media: lista, img: p.img });
    const tarjeta = vit.querySelector(`[data-producto="${CSS.escape(codigo)}"]`);
    if (tarjeta) {
      tarjeta.classList.add("is-dirty");
      tarjeta.querySelector("[data-gal]").innerHTML = galeriaEdicionHTML(p);
      const media = tarjeta.querySelector(".product__media");
      media.querySelector("img, .ph")?.remove();
      media.insertAdjacentHTML("afterbegin", imgTag(p.img, p.nombre));
      media.querySelector(".product__mas")?.remove();
      media.insertAdjacentHTML("beforeend", insigniaGaleria(p));
      if (lista.length) { media.setAttribute("data-ver-fotos", ""); media.setAttribute("role", "button"); media.tabIndex = 0; }
      else { media.removeAttribute("data-ver-fotos"); media.removeAttribute("role"); media.removeAttribute("tabindex"); }
    }
    actualizarBarra();
  }
  vit.addEventListener("change", async e => {
    const input = modoAdmin && e.target.closest("input[data-media]");
    if (!input || !input.files.length) return;
    const codigo = input.closest("[data-producto]").dataset.producto;
    const p = buscar(codigo);
    const l = CAT.find(x => x.subcategorias.some(s => s.productos.includes(p)));
    const s = l.subcategorias.find(x => x.productos.includes(p));
    const lugar = MAX_MEDIA - galeria(p).length;
    const archivos = [...input.files].slice(0, lugar);
    if (input.files.length > lugar) toast(`Cada producto puede tener hasta ${MAX_MEDIA} fotos y videos: se suben los primeros ${lugar}.`, "error");
    const etiqueta = input.closest(".gal__add");
    etiqueta.classList.add("is-busy");
    const nuevos = [], errores = [];
    for (const [n, f] of archivos.entries()) {
      etiqueta.querySelector("small").textContent = archivos.length > 1 ? `Subiendo ${n + 1} de ${archivos.length}…` : "Subiendo…";
      try {
        nuevos.push(esArchivoVideo(f) ? await subirVideo(f, `${l.id}/${slug(s.nombre)}`, codigo)
          : { tipo: "foto", url: await subirFoto(f, `${l.id}/${slug(s.nombre)}`, codigo) });
      } catch (err) { errores.push(`${f.name}: ${err.message}`); }
    }
    if (nuevos.length) setGaleria(codigo, [...galeria(p), ...nuevos]);
    else { etiqueta.classList.remove("is-busy"); etiqueta.querySelector("small").textContent = "Foto o video"; input.value = ""; }
    if (errores.length) toast(errores.join("\n"), "error");
    else if (nuevos.length) toast(`${nuevos.length > 1 ? `Se cargaron ${nuevos.length} archivos` : nuevos[0].tipo === "video" ? "Video cargado" : "Foto cargada"}. Tocá Guardar para que lo vean los clientes.`);
  });
  vit.addEventListener("click", e => {
    const b = modoAdmin && e.target.closest("[data-gal-quitar], [data-gal-portada]");
    if (!b) return;
    const codigo = b.closest("[data-producto]").dataset.producto;
    const lista = [...galeria(buscar(codigo))];
    if ("galQuitar" in b.dataset) lista.splice(Number(b.dataset.galQuitar), 1);
    else lista.unshift(...lista.splice(Number(b.dataset.galPortada), 1));
    setGaleria(codigo, lista);
  });
  vit.addEventListener("click", e => {
    const b = modoAdmin && e.target.closest("[data-step]");
    if (!b) return;
    const input = b.parentElement.querySelector('[data-field="stock"]');
    input.value = Math.max(0, (Number(input.value) || 0) + Number(b.dataset.step));
    registrarCambio(input);
  });

  // Guardar: un cambio por producto en Supabase
  $("#admin-save").addEventListener("click", async () => {
    const btn = $("#admin-save");
    btn.disabled = true;
    btn.textContent = "Guardando…";
    const t = await token();
    if (!t) {
      btn.innerHTML = 'Guardar<span class="hide-sm"> cambios</span>';
      setModoAdmin(false);
      return toast("Tu sesión venció. Volvé a ingresar (tus cambios siguen en pantalla hasta que recargues).", "error");
    }
    const errores = [];
    let ok = 0;
    for (const [codigo, c] of Object.entries(pendientes)) {
      const fila = {};
      if ("precio" in c) fila.precio = c.precio;
      if ("stock" in c) fila.stock = c.stock;
      if ("desc" in c) fila.descripcion = String(c.desc).trim();
      if ("nombre" in c) fila.nombre = String(c.nombre).trim();
      if ("img" in c) fila.img = c.img;
      if ("media" in c) fila.media = c.media;
      if ("activo" in c) fila.activo = c.activo;
      try {
        const res = await sb(`/rest/v1/productos?codigo=eq.${encodeURIComponent(codigo)}`,
          { method: "PATCH", body: fila, token: t, prefer: "return=representation" });
        if (!Array.isArray(res) || res.length === 0) throw new Error("sin permiso para editarlo o no existe en la base");
        delete pendientes[codigo];
        if (codigo in mediaOriginal) { await borrarQuitados(mediaOriginal[codigo], c.media || []); delete mediaOriginal[codigo]; }
        ok++;
      } catch (err) {
        const m = /media_lista/i.test(err.message) ? `hasta ${MAX_MEDIA} fotos y videos por producto`
          : /media/i.test(err.message) ? "falta actualizar la base: ejecutá de nuevo supabase/setup.sql en Supabase"
          : /check constraint/i.test(err.message) ? "algún valor no es válido (precio/stock ≥ 0, nombre y descripción no pueden quedar vacíos)" : mensajeError(err);
        errores.push(`${codigo}: ${m}`);
      }
    }
    btn.innerHTML = 'Guardar<span class="hide-sm"> cambios</span>';
    if (errores.length) {
      actualizarBarra();
      toast(`${ok ? `Se guardaron ${ok}. ` : ""}No se pudo guardar:\n${errores.join("\n")}`, "error");
      return;
    }
    await cargarCatalogo();
    actualizarBarra();
    rerender();
    toast(`✓ Se guardaron los cambios de ${ok} producto${ok > 1 ? "s" : ""}. Ya los ven los clientes.`);
  });

  // Descartar: vuelve a lo último guardado
  $("#admin-discard").addEventListener("click", async () => {
    if (!confirm("¿Descartar los cambios sin guardar?")) return;
    pendientes = {};
    // Fotos y videos subidos que no se llegaron a guardar: se borran de Supabase
    const sinGuardar = Object.keys(mediaOriginal).map(c => [galeria(buscar(c) || {}), mediaOriginal[c]]);
    for (const c of Object.keys(mediaOriginal)) delete mediaOriginal[c];
    await cargarCatalogo();
    for (const [ahora, antes] of sinGuardar) await borrarQuitados(ahora, antes);
    actualizarBarra();
    rerender();
    toast("Se descartaron los cambios.");
  });

  /* ---------- Eliminar producto ---------- */
  const PREFIJO_FOTOS = sbActivo ? SB.url.replace(/\/$/, "") + "/storage/v1/object/public/productos/" : null;
  async function borrarFotoSubida(url) {
    // Solo las fotos subidas desde el panel (las del catálogo original quedan en la página)
    if (!url || !PREFIJO_FOTOS || !url.startsWith(PREFIJO_FOTOS)) return;
    const t = await token();
    await fetch(SB.url.replace(/\/$/, "") + "/storage/v1/object/productos/" + url.slice(PREFIJO_FOTOS.length),
      { method: "DELETE", headers: { apikey: SB.anonKey, Authorization: `Bearer ${t}` } }).catch(() => {});
  }
  // ¿Algún producto u oferta sigue usando este archivo? (un combo puede usar la foto de un producto)
  const archivoEnUso = url =>
    CAT.some(l => l.subcategorias.some(s => s.productos.some(p => p.img === url || urlsDe(galeria(p)).includes(url)))) ||
    OFERTAS.some(o => o.img === url || itemsDe(o).some(i => i.img === url));
  // Borra de Supabase los archivos que estaban en "antes" y ya no están en "ahora" (si nadie más los usa)
  async function borrarQuitados(antes, ahora) {
    const quedan = new Set(urlsDe(ahora));
    for (const u of new Set(urlsDe(antes))) if (!quedan.has(u) && !archivoEnUso(u)) await borrarFotoSubida(u);
  }
  vit.addEventListener("click", async e => {
    const b = modoAdmin && e.target.closest("[data-eliminar]");
    if (!b) return;
    const codigo = b.closest(".adm").dataset.codigo;
    const p = buscar(codigo);
    if (!confirm(`¿Eliminar "${p.nombre}" (${codigo})?\n\nSe borra definitivamente y no se puede deshacer.\nSi solo querés que no se vea por un tiempo, destildá "Visible en la tienda".`)) return;
    b.disabled = true;
    try {
      const t = await token();
      if (!t) throw new Error("Tu sesión venció. Volvé a ingresar.");
      const res = await sb(`/rest/v1/productos?codigo=eq.${encodeURIComponent(codigo)}`, { method: "DELETE", token: t, prefer: "return=representation" });
      if (!Array.isArray(res) || !res.length) throw new Error("No se pudo eliminar (sin permiso o ya no existe).");
      delete pendientes[codigo];
      const archivos = [...galeria(p), ...(mediaOriginal[codigo] || []), ...(p.img ? [{ url: p.img }] : [])];
      delete mediaOriginal[codigo];
      await cargarCatalogo();
      await borrarQuitados(archivos, []); // fotos y videos del producto (salvo los que use una oferta)
      actualizarBarra();
      rerender();
      toast(`Se eliminó "${p.nombre}".`);
    } catch (err) {
      b.disabled = false;
      toast(mensajeError(err), "error");
    }
  });

  /* ---------- Ofertas del día: crear, editar y eliminar ---------- */
  const ofertaDlg = $("#oferta-dlg");
  let ofertaFoto = null;      // foto principal nueva (File)
  let quitarFotoPrincipal = false;
  let ofertaEditando = null;  // null = oferta nueva
  let itemsEdit = [];         // productos del combo mientras se edita: { nombre, detalle, precio, img, file, vista }
  const MAX_ITEMS = 8;

  // Solo se borran del almacenamiento las fotos subidas para ofertas (nunca las de productos del catálogo)
  const esFotoDeOferta = url => !!(url && PREFIJO_FOTOS && (url.startsWith(PREFIJO_FOTOS + "ofertas/") || url.startsWith(PREFIJO_FOTOS + "oferta/")));
  const fotosDeOferta = o => [o?.img, ...itemsDe(o || {}).map(i => i.img)].filter(esFotoDeOferta);

  // Buscador del catálogo: todos los productos visibles, "Nombre · CÓDIGO"
  const productosCatalogo = () => CAT.flatMap(l => l.subcategorias.flatMap(s => s.productos.filter(p => p.activo !== false)));
  const etiquetaProducto = p => `${p.nombre} · ${p.codigo}`;
  function cargarBuscador() {
    $("#of-catalogo").innerHTML = productosCatalogo().map(p => `<option value="${esc(etiquetaProducto(p))}"></option>`).join("");
  }

  // Enlace oferta → producto(s) del catálogo: les aparece el cartel "En oferta"
  let enlacesEdit = [];
  function renderEnlaces() {
    $("#of-enlaces").innerHTML = enlacesEdit.map(c => {
      const p = buscar(c);
      return `<span class="en-chip">${p?.img ? `<img src="${esc(p.img)}" alt="">` : ""}<span>${p ? esc(p.nombre) : "Ya no está en el catálogo"}<small>${esc(c)}</small></span><button type="button" data-desenlazar="${esc(c)}" aria-label="Quitar ${esc(p?.nombre || c)}">✕</button></span>`;
    }).join("");
  }
  function renderEnlazarRes() {
    const q = $("#of-enlazar").value;
    const res = q.trim() ? buscarProductos(q).filter(r => !enlacesEdit.includes(r.p.codigo)).slice(0, 12) : [];
    $("#of-enlazar-res").innerHTML = res.map(({ p, line, sub }) => `<button type="button" class="en-op" data-enlazar="${esc(p.codigo)}">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : ""}<span>${esc(p.nombre)}<small>${esc(line.nombre)} · ${esc(sub.nombre)} · ${esc(p.codigo)} · ${precioTxt(p)}</small></span></button>`).join("")
      || (q.trim() ? `<p class="cb-ayuda">No hay productos con ese nombre o código.</p>` : "");
  }
  $("#of-enlazar").addEventListener("input", renderEnlazarRes);
  $("#of-enlazar").addEventListener("keydown", e => { if (e.key === "Enter") e.preventDefault(); }); // que Enter no guarde la oferta
  $("#of-enlazar-res").addEventListener("click", e => {
    const b = e.target.closest("[data-enlazar]");
    if (!b) return;
    enlacesEdit.push(b.dataset.enlazar);
    $("#of-enlazar").value = "";
    renderEnlaces();
    renderEnlazarRes();
  });
  $("#of-enlaces").addEventListener("click", e => {
    const b = e.target.closest("[data-desenlazar]");
    if (!b) return;
    enlacesEdit = enlacesEdit.filter(c => c !== b.dataset.desenlazar);
    renderEnlaces();
    renderEnlazarRes();
  });

  function sumaPrecios(items) {
    return items.length > 1 && items.every(i => typeof i.precio === "number") ? items.reduce((s, i) => s + i.precio, 0) : null;
  }
  function ayudaPrecioAntes() {
    const suma = sumaPrecios(itemsEdit.filter(i => i.nombre.trim()));
    $("#of-antes-ayuda").textContent = suma ? `Si lo dejás vacío, se usa la suma de los productos: ${money(suma)}` : "";
  }

  function renderItemsEdit() {
    $("#of-items").innerHTML = itemsEdit.map((it, i) => `
      <div class="cb-item" data-i="${i}">
        <label class="cb-item__foto" title="Cambiar foto">
          ${it.vista || it.img ? `<img src="${esc(it.vista || it.img)}" alt="">` : `<span>📷<small>Foto</small></span>`}
          <input type="file" accept="image/*" hidden data-item-foto>
        </label>
        <div class="cb-item__datos">
          <input data-k="nombre" value="${esc(it.nombre)}" maxlength="80" placeholder="Nombre (ej: Anillo de plata 925)">
          <input data-k="detalle" value="${esc(it.detalle)}" maxlength="160" placeholder="Características (material, medida, color…)">
          <input data-k="precio" value="${it.precio ?? ""}" type="number" min="0" step="1" inputmode="numeric" placeholder="Precio suelto $ (opcional)">
        </div>
        <button type="button" class="cb-item__quitar" data-quitar aria-label="Quitar ${esc(it.nombre || "producto")}">✕</button>
      </div>`).join("");
    const lleno = itemsEdit.length >= MAX_ITEMS;
    $("#of-buscar").disabled = lleno;
    $("#of-item-nuevo").disabled = lleno;
    $("#of-buscar").placeholder = lleno ? `Máximo ${MAX_ITEMS} productos por combo` : "🔍 Buscar en el catálogo (ej: anillo, pulsera…)";
    ayudaPrecioAntes();
  }
  function agregarItem(it) {
    if (itemsEdit.length >= MAX_ITEMS) return;
    itemsEdit.push({ nombre: "", detalle: "", precio: null, img: null, file: null, vista: null, ...it });
    renderItemsEdit();
  }
  $("#of-item-nuevo").addEventListener("click", () => {
    agregarItem({});
    $("#of-items").lastElementChild?.querySelector("[data-k=nombre]").focus();
  });
  $("#of-buscar").addEventListener("input", e => {
    const p = productosCatalogo().find(x => etiquetaProducto(x) === e.target.value);
    if (!p) return;
    agregarItem({
      codigo: p.codigo,
      nombre: p.nombre,
      detalle: [p.material, p.desc].filter(Boolean).join(" · ").slice(0, 160),
      precio: typeof p.precio === "number" ? p.precio : null,
      img: p.img || null
    });
    e.target.value = "";
  });
  $("#of-items").addEventListener("input", e => {
    const k = e.target.dataset.k;
    if (!k) return;
    const it = itemsEdit[e.target.closest(".cb-item").dataset.i];
    it[k] = k === "precio" ? (e.target.value.trim() === "" ? null : Math.max(0, Math.round(Number(e.target.value)))) : e.target.value;
    if (k !== "detalle") ayudaPrecioAntes();
  });
  $("#of-items").addEventListener("change", e => {
    if (!e.target.matches("[data-item-foto]") || !e.target.files[0]) return;
    const it = itemsEdit[e.target.closest(".cb-item").dataset.i];
    it.file = e.target.files[0];
    it.vista = URL.createObjectURL(it.file);
    renderItemsEdit();
  });
  $("#of-items").addEventListener("click", e => {
    if (!e.target.closest("[data-quitar]")) return;
    itemsEdit.splice(Number(e.target.closest(".cb-item").dataset.i), 1);
    renderItemsEdit();
  });

  function vistaFotoPrincipal(src) {
    $("#of-preview").innerHTML = src ? `<img src="${esc(src)}" alt="">` : "";
    $("#of-foto-quitar").hidden = !src;
  }
  function abrirOferta(o) {
    ofertaEditando = o;
    $("#of-title").textContent = o ? "Editar oferta" : "Nueva oferta";
    $("#of-nombre").value = o?.nombre || "";
    $("#of-desc").value = o?.descripcion || "";
    $("#of-antes").value = o?.precio_separado ?? "";
    $("#of-precio").value = o?.precio ?? "";
    $("#of-foto").value = "";
    ofertaFoto = null;
    quitarFotoPrincipal = false;
    vistaFotoPrincipal(o?.img);
    // Los combos viejos (solo texto en "incluye") pasan a ser productos sin foto
    itemsEdit = itemsDe(o || {}).map(i => ({ ...i, file: null, vista: null }));
    enlacesEdit = enlacesDe(o || {});
    $("#of-enlazar").value = "";
    renderEnlaces();
    renderEnlazarRes();
    $("#of-buscar").value = "";
    cargarBuscador();
    renderItemsEdit();
    $("#of-error").textContent = "";
    $("#of-activo").checked = !o || visibleOf(o);
    $("#of-delete").hidden = !o;
    $("#of-submit").textContent = o ? "Guardar oferta" : "Crear oferta";
    ofertaDlg.showModal();
  }
  $("#offer-new").addEventListener("click", () => abrirOferta(null));
  track.addEventListener("click", e => {
    const b = modoAdmin && e.target.closest("[data-editar-oferta]");
    if (b) abrirOferta(OFERTAS.find(o => String(o.id) === b.dataset.editarOferta));
  });
  $("#of-cancel").addEventListener("click", () => ofertaDlg.close());
  $("#of-delete").addEventListener("click", async () => {
    const o = ofertaEditando;
    if (!o || !confirm(`¿Eliminar la oferta "${o.nombre}"?\n\nLos clientes dejan de verla al instante. No se puede deshacer.`)) return;
    const b = $("#of-delete");
    b.disabled = true;
    try {
      const t = await token();
      if (!t) throw new Error("Tu sesión venció. Volvé a ingresar.");
      const res = await sb(`/rest/v1/ofertas?id=eq.${encodeURIComponent(o.id)}`, { method: "DELETE", token: t, prefer: "return=representation" });
      if (!Array.isArray(res) || !res.length) throw new Error("No se pudo eliminar (sin permiso o ya no existe).");
      for (const f of fotosDeOferta(o)) await borrarFotoSubida(f);
      OFERTAS = OFERTAS.filter(x => x !== o);
      renderOfertas();
      ofertaDlg.close();
      toast(`Se eliminó la oferta "${o.nombre}".`);
    } catch (err) {
      $("#of-error").textContent = mensajeError(err);
    } finally {
      b.disabled = false;
    }
  });
  $("#of-foto").addEventListener("change", () => {
    ofertaFoto = $("#of-foto").files[0] || null;
    if (ofertaFoto) { quitarFotoPrincipal = false; vistaFotoPrincipal(URL.createObjectURL(ofertaFoto)); }
  });
  $("#of-foto-quitar").addEventListener("click", () => {
    ofertaFoto = null;
    quitarFotoPrincipal = true;
    $("#of-foto").value = "";
    vistaFotoPrincipal(null);
  });
  $("#oferta-form").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("#of-submit");
    $("#of-error").textContent = "";
    const items = itemsEdit.filter(i => i.nombre.trim() || i.file || i.img || i.detalle.trim());
    if (items.some(i => !i.nombre.trim())) { $("#of-error").textContent = "Poné el nombre de cada producto del combo (o quitá el que está vacío con ✕)."; return; }
    if (items.length + enlacesEdit.length > MAX_ITEMS) { $("#of-error").textContent = `Una oferta puede tener hasta ${MAX_ITEMS} productos en total (los del combo más los enlazados).`; return; }
    btn.disabled = true;
    btn.textContent = "Guardando…";
    try {
      const t = await token();
      if (!t) throw new Error("Tu sesión venció. Volvé a ingresar.");
      const numero = v => v.trim() === "" ? null : Math.max(0, Math.round(Number(v)));
      // Fotos nuevas de los productos del combo
      let n = 0;
      for (const it of items) if (it.file) {
        btn.textContent = `Subiendo fotos… (${++n})`;
        it.img = await subirFoto(it.file, "ofertas", "combo");
        it.file = null;
      }
      const fila = {
        nombre: $("#of-nombre").value.trim(),
        descripcion: $("#of-desc").value.trim(),
        items: [
          ...items.map(i => ({ nombre: i.nombre.trim(), detalle: i.detalle.trim(), precio: i.precio ?? null, img: i.img || null, ...(i.codigo ? { codigo: i.codigo } : {}) })),
          ...enlacesEdit.map(codigo => ({ codigo, enlace: true }))
        ],
        incluye: items.map(i => i.nombre.trim()),
        precio_separado: numero($("#of-antes").value),
        precio: numero($("#of-precio").value),
        activo: $("#of-activo").checked
      };
      const o = ofertaEditando;
      if (ofertaFoto) { btn.textContent = "Subiendo foto…"; fila.img = await subirFoto(ofertaFoto, "ofertas", "oferta"); }
      else if (quitarFotoPrincipal || !o) fila.img = null;
      let res;
      if (o) {
        res = await sb(`/rest/v1/ofertas?id=eq.${encodeURIComponent(o.id)}`, { method: "PATCH", body: fila, token: t, prefer: "return=representation" });
      } else {
        fila.orden = Math.max(0, ...OFERTAS.map(x => x.orden || 0)) + 10; // va al final
        res = await sb("/rest/v1/ofertas", { method: "POST", body: fila, token: t, prefer: "return=representation" });
      }
      if (!Array.isArray(res) || !res.length) throw new Error("No se pudo guardar (sin permiso).");
      // Fotos que ya no usa esta oferta
      const enUso = new Set(fotosDeOferta(res[0]));
      for (const f of fotosDeOferta(o)) if (!enUso.has(f)) await borrarFotoSubida(f);
      OFERTAS = o ? OFERTAS.map(x => x === o ? res[0] : x) : [...OFERTAS, res[0]];
      renderOfertas();
      ofertaDlg.close();
      if (!o) track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
      toast(!fila.activo ? "✓ Oferta guardada como oculta: los compradores no la ven."
        : o ? "✓ Se guardó la oferta. Ya la ven los clientes." : "✓ Oferta creada. Ya la ven los clientes.");
    } catch (err) {
      $("#of-error").textContent = /items_lista/i.test(err.message) ? `Un combo puede tener hasta ${MAX_ITEMS} productos.`
        : /check constraint/i.test(err.message) ? "El nombre y la descripción no pueden quedar vacíos."
        : /activo|items/i.test(err.message) ? "Falta actualizar la base: ejecutá de nuevo supabase/setup.sql en Supabase."
        : mensajeError(err);
    } finally {
      btn.disabled = false;
      btn.textContent = ofertaEditando ? "Guardar oferta" : "Crear oferta";
    }
  });

  /* ---------- Nuevo producto ---------- */
  const nuevoDlg = $("#nuevo-dlg");
  const NUEVA_CAT = "__nueva__";
  const textoCrear = () => $("#np-categoria").value === NUEVA_CAT ? "Crear categoría" : "Crear producto";
  function opcionesCategoria(lineId, elegida) {
    const l = CAT.find(x => x.id === lineId);
    const subs = l ? l.subcategorias : [];
    // "+ Nueva categoría…" va primera para que se vea sin recorrer toda la lista
    $("#np-categoria").innerHTML = `<option value="${NUEVA_CAT}">+ Nueva categoría…</option>` +
      subs.map(s => `<option value="${esc(s.nombre)}">${esc(s.nombre)}</option>`).join("");
    $("#np-categoria").value = elegida === NUEVA_CAT || !subs.length ? NUEVA_CAT
      : (subs.find(s => s.nombre === elegida) || subs[0]).nombre;
    actualizarCategoria();
  }
  function actualizarCategoria() {
    const nueva = $("#np-categoria").value === NUEVA_CAT;
    $("#np-cat-nueva-box").hidden = !nueva;
    $("#np-cat-nueva").required = nueva;
    $("#np-title").textContent = nueva ? "Nueva categoría" : "Nuevo producto";
    $("#np-submit").textContent = textoCrear();
    // Sugerencias de material según la categoría elegida
    const l = CAT.find(x => x.id === $("#np-linea").value);
    const s = l && l.subcategorias.find(x => x.nombre === $("#np-categoria").value);
    const mats = [...new Set((s ? s.productos : CAT.flatMap(x => x.subcategorias.flatMap(y => y.productos))).map(p => p.material).filter(Boolean))];
    $("#np-materiales").innerHTML = mats.map(m => `<option value="${esc(m)}">`).join("");
  }
  $("#np-linea").addEventListener("change", () => opcionesCategoria($("#np-linea").value, $("#np-categoria").value));
  $("#np-categoria").addEventListener("change", actualizarCategoria);
  $("#np-foto").addEventListener("change", () => {
    const f = $("#np-foto").files[0];
    $("#np-preview").innerHTML = f ? `<img src="${URL.createObjectURL(f)}" alt="">` : "";
  });
  $("#np-cancel").addEventListener("click", () => nuevoDlg.close());

  // Las categorías salen de los productos: una nueva se crea junto con su primer producto
  function abrirNuevo(conCategoriaNueva = false) {
    $("#nuevo-form").reset();
    $("#np-error").textContent = "";
    $("#np-preview").innerHTML = "";
    const lineId = vistaActual?.lineId || CAT[0].id;
    const l = CAT.find(x => x.id === lineId);
    const sub = vistaActual && l?.subcategorias.find(s => s.id === vistaActual.subId);
    $("#np-linea").innerHTML = CAT.map(x => `<option value="${x.id}"${x.id === lineId ? " selected" : ""}>${esc(x.nombre)}</option>`).join("");
    opcionesCategoria(lineId, conCategoriaNueva ? NUEVA_CAT : sub?.nombre);
    nuevoDlg.showModal();
    $(conCategoriaNueva ? "#np-cat-nueva" : "#np-nombre").focus();
  }
  $("#admin-new").addEventListener("click", () => abrirNuevo());

  // Código automático: SP-M-AROS-01, SP-M-AROS-02… (el siguiente libre)
  function nuevoCodigo(lineId, categoria) {
    const abrev = (sinAcentos(categoria).toUpperCase().replace(/[^A-Z]/g, "") || "PROD").slice(0, 4);
    const prefijo = `SP-${LETRA[lineId]}-${abrev}-`;
    const todos = new Set(CAT.flatMap(l => l.subcategorias.flatMap(s => s.productos.map(p => p.codigo))));
    let n = 1;
    for (const c of todos) if (c.startsWith(prefijo)) n = Math.max(n, (parseInt(c.slice(prefijo.length), 10) || 0) + 1);
    while (todos.has(prefijo + String(n).padStart(2, "0"))) n++;
    return prefijo + String(n).padStart(2, "0");
  }

  $("#nuevo-form").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("#np-submit");
    btn.disabled = true;
    btn.textContent = "Creando…";
    $("#np-error").textContent = "";
    try {
      const t = await token();
      if (!t) throw new Error("Tu sesión venció. Volvé a ingresar.");
      const lineId = $("#np-linea").value;
      const elegida = $("#np-categoria").value;
      const categoria = (elegida === NUEVA_CAT ? $("#np-cat-nueva").value : elegida).trim().replace(/\s+/g, " ");
      if (!categoria) throw new Error("Elegí o escribí una categoría.");
      if (!slug(categoria)) throw new Error("El nombre de la categoría tiene que tener letras o números.");
      // Si escribe una categoría que ya existe (con otra mayúscula), se usa la existente
      const l = CAT.find(x => x.id === lineId);
      const existente = l.subcategorias.find(s => slug(s.nombre) === slug(categoria));
      const catFinal = existente ? existente.nombre : categoria[0].toUpperCase() + categoria.slice(1);
      const precioTxt = $("#np-precio").value.trim(), stockTxt = $("#np-stock").value.trim();
      const orden = Math.max(0, ...CAT.flatMap(x => x.subcategorias.flatMap(s => s.productos.map(p => p.orden || 0)))) + 10;
      const codigo = nuevoCodigo(lineId, catFinal);
      const fila = {
        codigo, linea: lineId, categoria: catFinal,
        material: $("#np-material").value.trim() || null,
        nombre: $("#np-nombre").value.trim(),
        precio: precioTxt === "" ? null : Math.max(0, Math.round(Number(precioTxt))),
        stock: stockTxt === "" ? null : Math.max(0, Math.round(Number(stockTxt))),
        descripcion: $("#np-desc").value.trim(),
        img: null, orden, activo: true
      };
      const foto = $("#np-foto").files[0];
      if (foto) { btn.textContent = "Subiendo foto…"; fila.img = await subirFoto(foto, `${lineId}/${slug(catFinal)}`, codigo); }
      await sb("/rest/v1/productos", { method: "POST", body: fila, token: t, prefer: "return=representation" });
      nuevoDlg.close();
      await cargarCatalogo();
      $("#admin-new").hidden = false;
      rerender();
      openVitrina(lineId, slug(`${lineId}-${catFinal}`));
      toast(existente ? `✓ Se creó "${fila.nombre}" (${codigo})${elegida === NUEVA_CAT ? ` en "${catFinal}", que ya existía` : ""}. Ya lo ven los clientes.`
        : `✓ Se creó la categoría "${catFinal}" con "${fila.nombre}". Ya la ven los clientes.`);
    } catch (err) {
      const m = err.status === 409 ? "Ya existe un producto con ese código. Probá de nuevo." :
        /check constraint/i.test(err.message) ? "Revisá los datos: nombre y descripción no pueden quedar vacíos." : mensajeError(err);
      $("#np-error").textContent = m;
    } finally {
      btn.disabled = false;
      btn.textContent = textoCrear();
    }
  });

  // Ver catálogo desde la barra
  $("#admin-catalog").addEventListener("click", () => openVitrina(CAT[0].id, "todo", $("#admin-catalog")));

  // Salir
  $("#admin-logout").addEventListener("click", async () => {
    if (cantPendientes() && !confirm("Tenés cambios sin guardar. ¿Salir igual y perderlos?")) return;
    const s = leerSesion();
    if (s) await sb("/auth/v1/logout", { method: "POST", token: s.access_token }).catch(() => {});
    borrarSesion();
    pendientes = {};
    for (const c of Object.keys(mediaOriginal)) delete mediaOriginal[c];
    await cargarCatalogo();
    setModoAdmin(false);
    toast("Saliste del modo administrador.");
  });

  // Aviso si se cierra la página con cambios sin guardar
  window.addEventListener("beforeunload", e => { if (cantPendientes()) { e.preventDefault(); e.returnValue = ""; } });

  // El modo administrador depende solo de la dirección: spjoyas.com.ar abre como cliente y
  // spjoyas.com.ar/#gestion-spj (también al recargar) entra al panel.
  abrirLogin(); // si se entró con la dirección secreta

  // Los clientes ven los cambios nuevos sin recargar: se actualiza al volver a la pestaña y cada 60 s
  async function refrescar() {
    if (modoAdmin || document.hidden) return;
    const catalogoAntes = JSON.stringify(CAT);
    if (await cargarCatalogo() && JSON.stringify(CAT) !== catalogoAntes) rerender(); // si nada cambió, no redibuja las fotos
    const antes = JSON.stringify(OFERTAS);
    await cargarOfertas();
    if (JSON.stringify(OFERTAS) !== antes) { renderOfertas(); rerender(); } // no mueve el carrusel si nada cambió
  }
  document.addEventListener("visibilitychange", refrescar);
  setInterval(refrescar, 60e3);
})();
