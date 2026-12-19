/* SP Joyas — lógica de la landing (catálogo, vitrina, stock, WhatsApp y modo administrador) */
(async () => {
  const $ = (s, el = document) => el.querySelector(s);
  const money = n => "$" + Number(n).toLocaleString("es-AR");
  const waLink = msg => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* =========================================================
     SUPABASE (base de datos)
     La estructura del catálogo (líneas, categorías, fotos) vive en productos.js.
     Supabase guarda lo que edita la vendedora: precio, stock y descripción.
     ========================================================= */
  const SB = CONFIG.supabase || {};
  const sbActivo = !!(SB.url && SB.anonKey);
  const SESION_KEY = "spj_sesion";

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

  let CAT = structuredClone(CATALOGO);
  async function cargarCatalogo() {
    if (!sbActivo) return false;
    try {
      const filas = await sb("/rest/v1/productos?select=codigo,precio,stock,descripcion");
      const porCodigo = new Map(filas.map(f => [f.codigo, f]));
      const nuevo = structuredClone(CATALOGO);
      for (const l of nuevo) for (const s of l.subcategorias) for (const p of s.productos) {
        const f = porCodigo.get(p.codigo);
        if (f) { p.precio = f.precio; p.stock = f.stock; p.desc = f.descripcion; }
      }
      CAT = nuevo;
      return true;
    } catch (e) {
      console.warn("No se pudo leer Supabase; se muestran los datos de productos.js.", e);
      return false;
    }
  }
  await cargarCatalogo();

  // Sin foto (img: null) o si la imagen no carga: placeholder con el destello de marca
  const PH = '<span class="ph" role="img" aria-label="Foto próximamente"><b>✦</b><small>Foto próximamente</small></span>';
  const imgTag = (src, alt) => src
    ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.outerHTML='${PH.replace(/"/g, "&quot;")}'">`
    : PH;
  const firstImg = sub => (sub.productos.find(p => p.img) || {}).img;
  const tienePrecio = p => typeof p.precio === "number";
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
            <span class="chip__txt"><strong>Ver todo ${esc(line.nombre)}</strong><small>${totalLinea(line)} modelos</small><small class="chip__from">ordenados por categoría</small></span>
          </button>
          ${line.subcategorias.map(sub => `
            <button class="chip" data-line="${line.id}" data-sub="${sub.id}">
              ${imgTag(firstImg(sub), sub.nombre)}
              <span class="chip__txt"><strong>${esc(sub.nombre)}</strong><small>${sub.productos.length} modelos</small><small class="chip__from">${desde(sub)}</small></span>
            </button>`).join("")}
        </div>
      </div>
    </li>`).join("") + `
    <li class="nav__item"><a class="nav__link nav__link--offer" href="#oferta">✦ Oferta del día</a></li>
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

  /* ---------- Vitrina (página de productos) ---------- */
  const vit = $("#vitrina");
  let lastFocus = null;
  let vistaActual = null; // { lineId, subId }

  // Etiqueta de stock sobre la foto
  function stockBadge(p) {
    if (typeof p.stock !== "number") return "";
    if (p.stock === 0) return `<span class="stock stock--out">Sin stock</span>`;
    if (p.stock <= 3) return `<span class="stock stock--low">¡${p.stock === 1 ? "Última unidad" : `Últimas ${p.stock}`}!</span>`;
    return `<span class="stock stock--ok">${p.stock} disponibles</span>`;
  }

  const card = (p, line, sub) => {
    const admin = modoAdmin;
    const out = sinStock(p);
    // Formato de WhatsApp: *texto* = negrita. Solo símbolos clásicos (✦ ✨ ▸):
    // los emojis "nuevos" (cámara, caritas) se rompen al precargarlos desde WhatsApp Web/Escritorio.
    const msg = [
      "¡Hola *SP Joyas*! ✨",
      "Quiero consultar por este producto:",
      "",
      `✦ *Producto:* ${p.nombre}`,
      `✦ *Línea:* ${line.nombre} · ${sub.nombre}`,
      `✦ *Código:* ${p.codigo}`,
      `✦ *Precio web:* ${tienePrecio(p) ? money(p.precio) : "a consultar"}`,
      ...(p.img ? [`✦ *Foto:* ${new URL(p.img, location.href).href}`] : []), // dirección completa, para que se pueda tocar
      ...(p.grabado ? ["✦ *Texto a grabar:* "] : []),
      "",
      "▸ ¿Qué colores tienen disponibles?",
      "▸ Me gustaría coordinar para verlo en el local."
    ].join("\n");

    const vista = `
            <p class="product__desc">${esc(p.desc)}</p>
            <p class="product__price${tienePrecio(p) ? "" : " product__price--ask"}">${precioTxt(p)}</p>
            ${out
              ? `<span class="btn btn--block btn--disabled" aria-disabled="true">Sin stock por ahora</span>`
              : `<a class="btn btn--wa btn--block" href="${waLink(msg)}" target="_blank" rel="noopener">
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>
              Consultar por WhatsApp
            </a>`}`;

    const edicion = `
            <div class="adm" data-codigo="${esc(p.codigo)}">
              <label class="adm__f"><span>Precio ($)</span>
                <input type="number" min="0" step="100" inputmode="numeric" data-field="precio" value="${p.precio ?? ""}" placeholder="A consultar"></label>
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
        <article class="product${out ? " product--out" : ""}${admin && pendientes[p.codigo] ? " is-dirty" : ""}">
          <div class="product__media">
            ${imgTag(p.img, p.nombre)}
            ${p.tag && !out ? `<span class="product__tag">${esc(p.tag)}</span>` : ""}
            ${stockBadge(p)}
          </div>
          <div class="product__body">
            <p class="product__code">${p.material ? `<span class="product__mat">${esc(p.material)}</span> · ` : ""}${esc(p.codigo)}</p>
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
    const scroll = $(".vitrina__sheet").scrollTop;

    const tab = (id, label, extra = "") =>
      `<button class="tab${extra}${id === subId ? " is-active" : ""}" data-line="${line.id}" data-sub="${id}" ${id === subId ? 'aria-current="true"' : ""}>${esc(label)}</button>`;
    $("#vitrina-lines").innerHTML = CAT.map(l =>
      `<button class="vitrina__line${l.id === line.id ? " is-active" : ""}" data-line="${l.id}" data-sub="todo">${esc(l.nombre)}</button>`).join("");
    $("#vitrina-tabs").innerHTML = tab("todo", "✦ Ver todo", " tab--all") + line.subcategorias.map(s => tab(s.id, s.nombre)).join("");

    if (todo) {
      $("#vitrina-crumb").textContent = `${line.nombre} ✦ ${totalLinea(line)} modelos en ${line.subcategorias.length} categorías`;
      $("#vitrina-title").textContent = `Todo ${line.nombre}`;
      $("#vitrina-grid").innerHTML = line.subcategorias.map(s => `
        <h3 class="vitrina__group"><span>${esc(s.nombre)}</span><small>${s.productos.length} modelos · ${desde(s)}</small></h3>
        ${s.productos.map(p => card(p, line, s)).join("")}`).join("");
    } else {
      $("#vitrina-crumb").textContent = `${line.nombre} ✦ ${sub.productos.length} modelos`;
      $("#vitrina-title").textContent = sub.nombre;
      const grupos = porMaterial(sub.productos);
      $("#vitrina-grid").innerHTML = grupos.length > 1 || grupos[0][0]
        ? grupos.map(([mat, ps]) => `
        <h3 class="vitrina__group"><span>${esc(mat || "Otros")}</span><small>${ps.length} modelos · ${desde({ productos: ps })}</small></h3>
        ${ps.map(p => card(p, line, sub)).join("")}`).join("")
        : sub.productos.map(p => card(p, line, sub)).join("");
    }
    $(".vitrina__sheet").scrollTop = keepScroll ? scroll : 0;
    centerActiveTab();
  }

  function openVitrina(lineId, subId, opener) {
    if (vit.hidden) lastFocus = opener || document.activeElement;
    renderVitrina(lineId, subId);
    if (!vit.hidden) return;
    vit.hidden = false;
    centerActiveTab();
    document.body.classList.add("no-scroll");
    if (!(history.state && history.state.vitrina)) history.pushState({ vitrina: true }, "");
    requestAnimationFrame(() => vit.classList.add("is-open"));
    $(".vitrina__back").focus({ preventScroll: true });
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
  window.addEventListener("popstate", () => { if (!vit.hidden) hideVitrina(); });

  vit.addEventListener("click", e => {
    if (e.target.closest("[data-close]")) return closeVitrina();
    const t = e.target.closest(".tab, .vitrina__line");
    if (t) renderVitrina(t.dataset.line, t.dataset.sub);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !vit.hidden && !$("#admin-login").open) closeVitrina(); });

  /* ---------- Oferta ---------- */
  const o = CONFIG.oferta;
  $("#offer-name").textContent = o.nombre;
  $("#offer-list").innerHTML = o.incluye.map(i => `<li>${esc(i)}</li>`).join("");
  $("#offer-was").textContent = money(o.precioSeparado);
  $("#offer-now").textContent = money(o.precioCombo);
  $("#offer-save").textContent = `Ahorrás ${money(o.precioSeparado - o.precioCombo)} y te llevás el regalo listo para entregar`;
  document.querySelectorAll(".js-offer").forEach(a =>
    a.dataset.msg = [
      "¡Hola *SP Joyas*! ✨",
      "Quiero la *oferta del día:*",
      "",
      `✦ *Combo:* ${o.nombre}`,
      `✦ *Precio:* ${money(o.precioCombo)}`,
      "",
      "▸ ¿Qué modelos de cadenita y aros tienen disponibles hoy?"
    ].join("\n"));

  /* ---------- Links genéricos de WhatsApp ---------- */
  document.querySelectorAll(".js-wa").forEach(a => {
    a.href = waLink(a.dataset.msg || "¡Hola *SP Joyas*! ✨");
    a.target = "_blank";
    a.rel = "noopener";
    if (a.classList.contains("btn")) { a.classList.remove("btn--primary"); a.classList.add("btn--wa"); }
  });

  /* ---------- Footer: qué vendemos ---------- */
  $("#footer-sell").innerHTML = CAT.map(l => `
    <div>
      <p class="footer__line">${esc(l.nombre)}</p>
      <ul><li><button class="footer__all" data-line="${l.id}" data-sub="todo">✦ Ver todo</button></li>${l.subcategorias.map(s => `<li><button data-line="${l.id}" data-sub="${s.id}">${esc(s.nombre)}</button></li>`).join("")}</ul>
    </div>`).join("");
  $("#footer-sell").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b) openVitrina(b.dataset.line, b.dataset.sub, b);
  });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Aparición suave al hacer scroll ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".offer__card").forEach(el => { el.classList.add("reveal"); io.observe(el); });

  /* =========================================================
     MODO ADMINISTRADOR
     Editar precio, stock y descripción desde la misma página.
     ========================================================= */
  let modoAdmin = false;
  let pendientes = {}; // { CODIGO: { precio, stock, desc } }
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
    if (!vit.hidden && vistaActual) renderVitrina(vistaActual.lineId, vistaActual.subId, true);
  }

  function setModoAdmin(on) {
    modoAdmin = on;
    document.body.classList.toggle("is-admin", on);
    bar.hidden = !on;
    actualizarBarra();
    rerender();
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

  // Entrar
  $("#admin-open").addEventListener("click", () => {
    if (modoAdmin) return toast("Ya estás en modo administrador.");
    $("#admin-error").textContent = sbActivo ? "" : "Falta conectar la base de datos: completá CONFIG.supabase en productos.js (ver COMO-USAR.md).";
    $("#admin-submit").disabled = !sbActivo;
    loginDlg.showModal();
    $("#admin-pass").value = "";
    $("#admin-email").focus();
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

  // Editar: cada cambio se guarda en "pendientes" hasta tocar "Guardar"
  function registrarCambio(input) {
    const box = input.closest(".adm");
    const codigo = box.dataset.codigo;
    const p = buscar(codigo);
    const campo = input.dataset.field;
    let valor = input.value;
    if (campo !== "desc") {
      valor = String(valor).trim() === "" ? null : Math.max(0, Math.round(Number(valor)));
      if (valor !== null && !Number.isFinite(valor)) return;
    }
    p[campo] = valor;
    (pendientes[codigo] ||= {})[campo] = valor;
    const card = box.closest(".product");
    card.classList.add("is-dirty");
    if (campo === "stock") {
      card.classList.toggle("product--out", valor === 0);
      card.querySelector(".stock")?.remove();
      card.querySelector(".product__media").insertAdjacentHTML("beforeend", stockBadge(p));
    }
    actualizarBarra();
  }
  vit.addEventListener("input", e => { if (modoAdmin && e.target.matches("[data-field]")) registrarCambio(e.target); });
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
      try {
        const res = await sb(`/rest/v1/productos?codigo=eq.${encodeURIComponent(codigo)}`,
          { method: "PATCH", body: fila, token: t, prefer: "return=representation" });
        if (!Array.isArray(res) || res.length === 0) throw new Error("sin permiso para editarlo o no existe en la base");
        delete pendientes[codigo];
        ok++;
      } catch (err) {
        const m = /check constraint/i.test(err.message) ? "algún valor no es válido (precio/stock ≥ 0, descripción de 1 a 400 letras)" : mensajeError(err);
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
    await cargarCatalogo();
    actualizarBarra();
    rerender();
    toast("Se descartaron los cambios.");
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
    await cargarCatalogo();
    setModoAdmin(false);
    toast("Saliste del modo administrador.");
  });

  // Aviso si se cierra la página con cambios sin guardar
  window.addEventListener("beforeunload", e => { if (cantPendientes()) { e.preventDefault(); e.returnValue = ""; } });

  // Si ya había una sesión abierta en este navegador, entra directo al modo administrador
  if (sbActivo && leerSesion()) {
    try {
      const t = await token();
      if (t && await esAdministrador(t)) setModoAdmin(true);
      else borrarSesion();
    } catch { /* sin conexión: queda como cliente */ }
  }

  // Los clientes ven los cambios nuevos sin recargar: se actualiza al volver a la pestaña y cada 60 s
  async function refrescar() {
    if (modoAdmin || document.hidden) return;
    if (await cargarCatalogo()) rerender();
  }
  document.addEventListener("visibilitychange", refrescar);
  setInterval(refrescar, 60e3);
})();
