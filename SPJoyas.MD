# SP Joyas — resumen del proyecto

Landing y catálogo de **SP Joyas**, tienda de joyas y accesorios para mujer, hombre y unisex en Díaz, Santa Fe
(Argentina); local en Estanislao López 114. Dueños: Sofía y Jeremias Calzada. Instagram de la tienda: @spjoyasdiaz.
Los clientes miran el catálogo y consultan o compran **por WhatsApp** (3466 403887); no hay carrito ni pagos online.

- Sitio: **https://spjoyas.com.ar** (también https://sp-joyas.netlify.app).
- Repositorio: GitHub `Jeremias284/SP-Joyas`, rama `main`.
- Más detalle: `README.md` (archivos), `DISENO.md` (identidad visual), `COMO-USAR.md` (guía para la vendedora).

## Cómo trabajar en este proyecto

- Todo en **español rioplatense** (voseo): textos de la página, mensajes de error, comentarios y respuestas al usuario.
- **Commit y push solo cuando el usuario lo aprueba** ("Sí, subilo"). Netlify publica solo al hacer push a `main`.
- Después de cambiar algo visible, probarlo en el modo de prueba (compu, tablet y celular) y, después de subirlo,
  revisarlo en spjoyas.com.ar. No dar algo por arreglado sin haberlo medido o visto.
- El usuario hace él mismo los pasos con cuentas y contraseñas (Supabase, Netlify, NIC Argentina, GitHub).
  Claude solo guía.

## Cómo está armada

Página estática sin frameworks ni build: HTML + CSS + JavaScript puro.

| Archivo | Qué hace |
|---|---|
| `index.html` | Estructura, textos y diálogos (login, editor de producto, editor de oferta, detalle de combo) |
| `styles.css` | Todo el diseño (ver `DISENO.md`) |
| `app.js` | Catálogo, vitrina, mensajes de WhatsApp, stock, ofertas y modo administrador |
| `productos.js` | `CONFIG` (WhatsApp, Supabase, oferta de respaldo) y el catálogo de respaldo con fotos |
| `supabase/setup.sql` | Tablas, permisos (RLS) y datos iniciales. **Se genera** con `herramientas/generar-sql.js` |
| `prueba/servidor-prueba.js` | Servidor local que simula Supabase para probar sin tocar la base real |
| `herramientas/` | `actualizar-respaldo.js` (copia el catálogo de Supabase a `productos.js`), `generar-sql.js`, `importar-fotos.js` (achica fotos de `fotos-originales/`), `copia-de-seguridad.js`, `optimizar.ps1` |
| `fotos/` | Fotos optimizadas del catálogo, favicon e íconos |

### Datos: Supabase

- La página lee productos y ofertas de Supabase (API REST `/rest/v1`). Si la base no responde, usa el catálogo
  de `productos.js` y **no muestra ofertas** (para no prometer un precio vencido). Ese respaldo se actualiza con
  `node herramientas/actualizar-respaldo.js` (solo lee la base) y después se sube; última vez: 24/12/2026.
- La clave de `productos.js` es la **publishable/anon** y es pública a propósito: la seguridad la dan los permisos
  de `setup.sql` (`public.es_admin()` + RLS + permisos por columna). **Nunca** poner la clave `service_role`/secret
  en el código ni pedirla en el chat.
- Tablas principales: productos (código, nombre, descripción, material, precio, stock, `img` = portada, `media` jsonb
  con la galería `{ tipo: 'foto'|'video', url, poster }` de hasta 10, activo), `admins`,
  `ofertas` (nombre, descripción, `items` jsonb con hasta 8 productos, `incluye`, precio_separado, precio, img,
  orden, `activo`). La tabla vieja `oferta` (una sola) queda solo como respaldo.
- Fotos y videos subidos en el bucket de Storage `productos` (hasta 50 MB por archivo; la página limita los videos
  a 30 MB y les saca una miniatura). Las fotos de ofertas van en la carpeta `ofertas/`.
  Al borrar o reemplazar una oferta solo se borran fotos de `ofertas/` u `oferta/`, nunca las del catálogo.
  Al quitar fotos/videos de un producto (al guardar), descartar o eliminar el producto, se borran los archivos
  que ya no usa nadie (`archivoEnUso` revisa productos y ofertas).
- `setup.sql` es idempotente: se puede volver a ejecutar entero en el SQL Editor de Supabase. Para cambiar la base,
  editar `herramientas/generar-sql.js`, regenerar `setup.sql`, y que el usuario lo ejecute.

### Modo administrador

- No hay botón visible para los clientes. Se entra solo con la dirección **spjoyas.com.ar/#gestion-spj**, que queda en la
  barra mientras se está en modo administrador (`ponerDireccion`); al salir o cancelar el ingreso vuelve a spjoyas.com.ar.
- La sesión (email + contraseña de Supabase) se guarda en `localStorage` (`spj_sesion`): con ella, la dirección secreta entra
  sin pedir contraseña, también al recargar. **spjoyas.com.ar sola siempre abre como cliente**, aunque haya sesión.
  "Salir" cierra la sesión del todo.
- **Categorías:** no hay tabla propia; salen del campo `categoria` de los productos. "+ Nueva categoría" (pestaña del
  catálogo, solo para el administrador) la crea junto con su primer producto; sin productos, desaparece.
- La vendedora puede: editar precio, stock y descripción; crear categorías; crear y borrar productos; cambiar fotos; crear, editar,
  ocultar ("Visible para los compradores") y borrar ofertas; armar combos con productos del catálogo o cargados a mano.

### Visor de fotos y videos

- Tocar la foto de un producto, de una oferta o de un producto del combo abre `#visor` a pantalla completa.
- Zoom con dos dedos, doble toque o ruedita (hasta 4x); deslizar o miniaturas para pasar; cerrar con ✕, Esc,
  deslizando hacia abajo o con "atrás" (el visor agrega una entrada al historial).
- Gestos propios con Pointer Events (`touch-action: none` en el escenario); no hay librerías.
- Las tarjetas de producto con varias fotos o con video muestran una insignia (📷 N ▶ Video).

### Ofertas del día

- Varias tarjetas en un carrusel. Cada oferta es simple (un producto) o **combo** (varios productos, cada uno con
  foto, detalle y precio; sin foto principal se arma un collage). "Ver qué incluye" abre el detalle del combo.
- El precio "Antes" es `precio_separado` o, en combos, la suma de los productos si todos tienen precio.
- El mensaje de WhatsApp de cada oferta incluye la lista de productos.
- **Enlace con el catálogo:** en el editor de la oferta se elige qué producto(s) están en oferta. Se guarda en `items` como
  `{ codigo, enlace: true }` (sin nombre, así no cuenta como combo); los productos de combo elegidos del catálogo guardan
  también su `codigo`. En el catálogo esos productos muestran "✦ En oferta" (con el precio de la oferta) o "✦ En combo", y
  "Ver la oferta" lleva a la tarjeta. Al ocultar o borrar la oferta, el cartel se va solo. En el panel, las ofertas sin
  producto dicen "sin enlazar".

- **De la oferta al catálogo:** cada oferta simple tiene un botón que abre la categoría en el catálogo (`destinoDeOferta`).
  Con producto enlazado dice "Ver en el catálogo", baja hasta él y lo marca; sin enlazar dice "Ver similares" y va a
  la categoría de la primera palabra del nombre ("Gorra…" → Gorras). "Volver" regresa a la oferta.

### Cartel de stock

- "¡Última unidad!" sale solo si el stock 1 está confirmado. El 21/12/2026 se cargó stock 1 a 450 productos de una vez
  (misma `updated_at`): ese valor es de relleno y no se anuncia (`stockDeRelleno` en `construirCatalogo`). Al guardar el
  producto desde el panel pasa a contar como confirmado. Los personalizados nunca lo muestran.

### Fotos livianas

- Las tarjetas, el logo y la portada muestran versiones livianas; el visor usa la original, y si la liviana falla se carga la original
  (`livianas` en `app.js`). Las de `fotos/` están ya hechas en `fotos/mini/` (unos 47 KB): si se agrega o cambia una foto ahí, correr
  `node herramientas/fotos-livianas.js` y subir también `fotos/mini/`. No se generan al vuelo porque la primera vez Netlify tarda el doble.
- Las subidas desde el panel las achica Netlify Image CDN (`/.netlify/images`; sitios permitidos en `netlify.toml`).
- Las fotos del catálogo se piden antes de verse: `adelantarFotos` (al abrir el menú o apoyar el dedo) y `vigilarFotos` (al bajar).
- Plan de Netlify: Free Legacy (100 GB y 300 minutos de build por mes, no usa créditos).
- El modo de prueba entrega la original; con `SIN_LIVIANAS=1` simula que la función está caída.

### Datos del local

- Dirección, horarios e Instagram salen de `CONFIG` en `productos.js` y se muestran en el pie; la dirección (con link a Google
  Maps), también en la garantía de las ofertas. El local **no tiene horarios fijos**: se consultan por WhatsApp
  (decisión del usuario, no pedirlos de nuevo).
- Los productos sin precio quedan así a propósito, con el aviso "Consultá el precio con la vendedora".

### Buscador

- Se abre con la lupa del menú o el campo de la portada; dentro del catálogo está siempre arriba. Busca en todo el catálogo
  mientras se escribe (`buscarProductos`): nombre, categoría, línea, material, código, descripción y nombre de la oferta;
  alcanza con las primeras letras ("car" → carteras),
  ignora acentos y plurales y conoce sinónimos (`SINONIMOS`: collar → cadena, cartera → marroquinería…).
- También encuentra las ofertas sin enlazar y los combos por su nombre (salen con su propia tarjeta). Si nada coincide con
  todas las palabras, muestra lo parecido con un aviso.
- Filtros: línea y "En oferta"; orden por precio. Sin resultados, ofrece preguntar por WhatsApp.

## Decisiones de diseño

- Concepto **"Vitrina editorial"**: como una revista de moda, con mucho aire, tipografía protagonista y destellos ✦.
  Todo sale del logo (monograma SP art déco en cobalto).
- Paleta: cobalto `#1E4FC2`, cobalto noche `#0B1E4D`, champagne `#E9C98B`, porcelana `#F7F5F0`, tinta `#121418`,
  grafito `#5B5F68`, lino `#E4DED3`. Tipografías: Bodoni Moda (títulos), Josefin Sans (etiquetas), DM Sans (texto).
- Fotos de la portada: **cuadradas con puntas redondeadas** (como las de las ofertas), apenas inclinadas. El usuario
  rechazó el formato de arco. En compu van en los márgenes, a los costados del texto; en pantallas de menos
  de 1240 px (tablet y celular) van dos y dos a los costados del logo. Están en `fotos/portada/`.
- **Todos los botones que llevan a WhatsApp son verdes** (`#25D366`), para que se reconozcan al instante.
- La sección de ofertas es la única pintada entera de cobalto, con el sello "OFERTA"/"COMBO" en champagne.
- Tarjetas de oferta: **todas del mismo alto**, con precio y botón de WhatsApp alineados abajo. El usuario rechazó
  las tarjetas de alto variable ("queda mal"). Nombre hasta 2 líneas y descripción hasta 3.
- Carrusel de ofertas: **nunca muestra tarjetas cortadas**. Se ven 3 enteras en compu, 2 en tablet y 1 en celular;
  cada flecha avanza una tarjeta exacta y las flechas van afuera, en los márgenes. El sello no puede asomarse
  por el borde: si se cambia el tamaño del sello, revisar `--gap` y `--pad` en `.offers__track`.
- Ofertas de gorras, pilusos y sombreros (por el nombre, `VA_EN_LA_CABEZA`): la foto se recorta desde arriba para que se vea la prenda.
- El botón flotante de WhatsApp se esconde mientras pasa por arriba de la flecha de las ofertas (`despejarFlecha`).
- Vista previa al compartir el link: etiquetas `og:` de `index.html` e imagen `fotos/compartir.jpg` (1200 × 630).
- Se oculta el cartel "Powered by Netlify" (`#nl-badge-frame { display: none !important; }`).
- Favicon e íconos con el logo de SP Joyas (`favicon.ico` y `fotos/*.png`).

## Cómo se publica

1. Probar en local: `node prueba/servidor-prueba.js` (o el preview "sp-joyas" de `.claude/launch.json`),
   en http://localhost:5173. Al modo administrador de prueba se entra con http://localhost:5173/#gestion-spj;
   las credenciales de prueba están en `prueba/credenciales-prueba.txt` (no se sube, no copiarlas al chat).
2. Commit y push a `main` (solo con aprobación del usuario).
3. Netlify publica solo en unos 20 segundos. El build copia únicamente
   `index.html styles.css app.js productos.js favicon.ico fotos` a `dist/` (ver `netlify.toml`).
   **Si se agrega un archivo que la página necesita, sumarlo a ese comando.**
4. Si el cambio toca la base, el usuario debe ejecutar `supabase/setup.sql` en Supabase → SQL Editor.
5. Revisar en spjoyas.com.ar. Si el navegador muestra la versión vieja: Ctrl + Shift + R.

**Nunca subir a GitHub:** `fotos-originales/`, `copias-de-seguridad/`, `videos/`, `prueba/credenciales-prueba.txt`,
`.claude/`, `node_modules/` (todos están en `.gitignore`).

**Dominio:** spjoyas.com.ar está registrado por Sofía en NIC Argentina, con los DNS en Netlify.
**Vence el 21/12/2027** y hay que renovarlo antes.

## Qué falta hacer

Pendientes del usuario (no de código):

- Cambiar el link de la bio de Instagram a spjoyas.com.ar.
- Publicar el video de la historia (`videos/sp-joyas-historia-spjoyas.com.ar.mp4`, queda solo en la PC).
- Guardar spjoyas.com.ar/#gestion-spj en favoritos del navegador de la vendedora.
- Hacer una copia de seguridad semanal (`node herramientas/copia-de-seguridad.js`, ver `COMO-USAR.md`).
- Renovar el dominio antes del 21/12/2027.

Ideas de mejora que se propusieron y todavía no se eligieron:

- Mostrar el % de descuento en el sello de la oferta.
- Fecha de vencimiento de cada oferta ("Válida hasta …").
- Flechas para reordenar las ofertas desde el panel.
- Puntitos indicadores del carrusel en el celular.

Estado al 22/12/2026: el `setup.sql` con `items` (combos) y `media` (galería) ya está ejecutado en Supabase.
Falta confirmar que Storage acepta videos: se ve al subir el primero desde el panel.
