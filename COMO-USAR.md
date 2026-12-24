# SP Joyas — Puesta en marcha y uso del panel de administrador

La página es estática (no necesita un servidor encendido). Lo que edita la vendedora
(**precio, stock y descripción**) se guarda en **Supabase**, una base de datos en la nube con plan gratuito.

---

## PROBAR EL PANEL SIN SUPABASE (modo de prueba local)

Para practicar o mostrar el panel antes de crear la cuenta de Supabase:

```
node prueba/servidor-prueba.js
```

- Abrí **http://localhost:5173/#gestion-spj** (acceso de administrador).
- El email y la contraseña de prueba están en `prueba/credenciales-prueba.txt`.
- Los cambios quedan en memoria: al cerrar el programa (Ctrl + C) se pierden.
- La carpeta `prueba` es solo para tu PC: **no la subas a Netlify**.

---

## PARTE A · Configurar Supabase (una sola vez, ~15 minutos)

### 1. Crear el proyecto
1. Entrá a **supabase.com** → **Start your project** y creá una cuenta.
2. **New project**:
   - Nombre: `sp-joyas`
   - Database password: inventá una y **guardala** (no va en la página).
   - Región: **South America (São Paulo)** (la más cercana).
3. Esperá un par de minutos a que termine de crearse.

### 2. Crear la tabla y los permisos
1. Menú izquierdo → **SQL Editor** → **New query**.
2. Abrí el archivo `supabase/setup.sql` de este proyecto, copiá **todo** y pegalo.
3. Tocá **Run**. Tiene que decir *Success*.

### 3. Cerrar el registro público (importante)
**Authentication** → **Sign In / Providers** (o *Settings*) → desactivá **"Allow new users to sign up"** → Guardar.
Así nadie puede crearse una cuenta desde afuera.

### 4. Crear el usuario de la vendedora
1. **Authentication** → **Users** → **Add user** → **Create new user**.
2. Poné su email y una contraseña segura. Marcá **Auto Confirm User**.
3. Volvé a **SQL Editor** y ejecutá (con el email de ella):

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'email-de-la-vendedora@ejemplo.com'
on conflict do nothing;
```

> Solo los usuarios que estén en la tabla `admins` pueden editar. Para sumar otra persona, se repiten los pasos 4.1 a 4.3.

### 5. Conectar la página
1. **Project Settings** → **API** (o **API Keys**).
2. Copiá la **Project URL** y la clave **anon / publishable**.
3. Pegalas en `productos.js`, en `CONFIG.supabase`:

```js
supabase: {
  url: "https://xxxxxxxx.supabase.co",
  anonKey: "sb_publishable_xxxxx"   // o la que empieza con eyJ...
},
```

> La clave **anon / publishable** es pública por diseño. **Nunca** pongas en la página la clave **service_role / secret**.

---

## PARTE B · Publicar la página (gratis)

1. Entrá a **netlify.com** y creá una cuenta.
2. **Add new site** → **Deploy manually**.
3. Arrastrá la carpeta del proyecto. Netlify te da una dirección (por ejemplo `sp-joyas.netlify.app`).
4. Cada vez que cambies `productos.js` (fotos, productos nuevos), volvé a arrastrar la carpeta.
   **Para cambiar precio, stock o descripción NO hace falta**: se hace desde el panel.

---

## PARTE C · Uso diario (para la vendedora)

1. Entrá a la dirección secreta **https://spjoyas.com.ar/#gestion-spj** (guardala en favoritos; los clientes
   no ven ningún botón de acceso) e ingresá **email y contraseña**. La sesión queda guardada en ese navegador:
   las próximas veces, esa misma dirección entra directo sin pedir la contraseña.
   **spjoyas.com.ar** sola siempre muestra la página como la ve un cliente. Para cerrar la sesión del todo, tocá **Salir**.
2. Aparece abajo la barra **✎ Modo administrador**. Tocá **Catálogo** o abrí cualquier categoría.
3. En cada producto podés cambiar:
   - **Nombre**.
   - **Fotos y videos** (hasta 10 por producto): tocá **+ Foto o video** y elegí uno o varios del celular o la PC.
     - La **primera** es la portada (la que se ve en la tarjeta). Tocá **★** en otra para hacerla portada.
     - **✕** la quita. Al guardar, el archivo se borra de Supabase.
     - Las fotos se achican solas. Los **videos** se suben tal cual: **hasta 30 MB** (unos 30 segundos).
       Videos cortos cargan más rápido para el cliente y gastan menos del plan gratis de Supabase.
     - En iPhone, para que los videos se vean en todos los celulares y compus: Ajustes → Cámara → Formatos →
       **Más compatible**.
   - **Visible en la tienda**: destildalo para **ocultar** un producto por un tiempo (por ejemplo, sin mercadería).
     Los clientes dejan de verlo; vos lo seguís viendo con el cartel rojo "Oculto" y lo podés volver a mostrar.
   - **🗑 Eliminar**: lo borra **definitivamente** (pide confirmación y no se puede deshacer).
   - **Precio** (en pesos, sin centavos). Vacío = "Consultá el precio con la vendedora".
   - **Stock**: con **−** y **+** o escribiendo el número. **0 = Sin stock**: el producto se ve gris y se desactiva WhatsApp.
     - **1 = "¡Última unidad!"**. A la mayoría de los productos se les cargó 1 de una sola vez, sin contarlos: esos no
       muestran el cartel. Para mostrarlo, tocá **+** y después **−** (queda en 1) y **Guardar**.
     - Al guardar **cualquier** cambio de un producto, su stock pasa a contar como revisado: fijate que sea el real.
   - **Descripción** (hasta 400 caracteres).
4. Lo que cambiaste se marca en dorado ("sin guardar"). Tocá **Guardar**.
5. Los clientes ven los cambios al entrar o, si ya tienen la página abierta, en menos de un minuto.
6. **Descartar** vuelve a lo último guardado. **Salir** cierra la sesión.

**Crear un producto nuevo:** en la barra de abajo tocá **+ Nuevo producto**.
Elegí la línea y la categoría (o **+ Nueva categoría…** para crear una), completá nombre, precio, stock,
descripción, material (opcional) y foto, y tocá **Crear producto**. El código (SP-M-AROS-01…) se arma solo
y el producto aparece al instante en la tienda.

**Crear una categoría nueva:** abrí el catálogo en la línea donde la querés (Mujer, Hombre o Unisex) y tocá
**+ Nueva categoría**, arriba, al lado de "Ver todo". Escribí el nombre, completá los datos de su primer producto
y tocá **Crear categoría**. Aparece sola en el menú, en el catálogo y en el buscador; después sumás más productos
con **+ Nuevo producto**. Una categoría existe mientras tenga productos: si eliminás el último, desaparece.

**Ofertas del día (pueden ser varias):** con la sesión iniciada, bajá hasta la sección de ofertas.
- **+ Nueva oferta** — crea otra tarjeta: nombre, descripción, precio antes (tachado), precio de la oferta
  y foto. Tocá **Crear oferta**.
- **¿Qué producto del catálogo está en oferta?** — escribí el nombre, la categoría o el código y tocá el producto
  en la lista. En el catálogo le aparece el cartel **✦ En oferta** con el precio nuevo. Si la oferta se oculta o se
  elimina, el cartel desaparece solo. Las ofertas que dicen **"sin enlazar"** todavía no tienen producto elegido.
- **Combos** (varios productos en una misma oferta) — en **Productos del combo**:
  - escribí en **🔍 Buscar en el catálogo** (ej: "anillo") y elegí el producto: se carga solo con su foto,
    nombre, características y precio;
  - o tocá **+ Agregar a mano** y completá nombre, características, precio suelto y foto (📷);
  - **✕** quita un producto. Hasta 8 por combo.
  - Si dejás vacío el **Precio antes**, se usa la suma de los precios de los productos.
  - Si el combo no tiene foto principal, la tarjeta arma un collage con las fotos de los productos.
  - El cliente toca **Ver qué incluye** y ve cada producto con su foto y características.
- **✎ Editar** (en cada tarjeta) — cambiás cualquier dato y tocás **Guardar oferta**.
- **Visible para los compradores** (dentro de Editar) — si la destildás, la oferta queda guardada pero
  los compradores no la ven. Vos la seguís viendo marcada como **Oculta** para volver a mostrarla cuando quieras
  (sirve para ofertas que se repiten, como Día de la Madre o Navidad).
- **🗑 Eliminar oferta** (dentro de Editar) — la borra para siempre.

Los clientes ven las tarjetas una al lado de la otra: en el celular las deslizan con el dedo y en la compu
con las flechas. Si no queda ninguna oferta, la sección se oculta sola.

**Qué ve el cliente al tocar una foto:** se abre a pantalla completa. Puede hacer zoom (pellizcando con dos
dedos, tocando dos veces o con la ruedita del mouse), pasar a la siguiente foto o video deslizando o con las
miniaturas de abajo, y cerrar con ✕, deslizando hacia abajo o con el botón "atrás" del celular. Funciona en los
productos, en las ofertas y en las fotos de cada producto de un combo.

> Fotos de iPhone (HEIC): desde el mismo iPhone se suben bien. Desde una PC con Windows, pasalas antes a JPG.

La sesión queda abierta en ese navegador hasta que toques **Salir**.

---

**Buscar un producto rápido:** tocá la lupa 🔍 y escribí el nombre o el código. Con la sesión iniciada, podés
editarlo ahí mismo, desde los resultados.

## Copia de seguridad (recomendado: una vez por semana)

Desde la carpeta del proyecto:

```
node herramientas/copia-de-seguridad.js
```

Te pide el email y la contraseña de administrador (para incluir los productos ocultos; no se guardan).
Crea `copias-de-seguridad/AAAA-MM-DD_HH-MM/` con:

- `productos.csv` — todos los productos, para abrir con Excel.
- `productos.json` y `ofertas.json` — los datos completos, para poder restaurarlos.
- `fotos/` — las fotos y videos subidos desde el panel.

Esa carpeta queda solo en tu PC (no se sube a GitHub). Conviene copiarla también a Drive o a un pendrive.

### Catálogo de respaldo de la página

Si Supabase no responde, los clientes ven una copia del catálogo guardada en `productos.js` (sin las ofertas). Para que
no quede con precios viejos, actualizala después de cambiar varios precios:

```
node herramientas/actualizar-respaldo.js
```

No pide contraseña y no cambia nada en Supabase. Después hay que subir el cambio a GitHub para que se publique.

---

## Preguntas frecuentes

**¿Cómo veo o corrijo los datos directamente?**
Supabase → **Table Editor** → `productos`. Ahí se ve todo y también se puede editar.

**¿Cómo cargo muchas fotos de una vez?** (para uno o dos productos, usá **+ Nuevo producto** en el panel)
1. Poné las fotos en `fotos-originales/`, en la carpeta de su línea y categoría
   (por ejemplo `MUJER/AROS/PLATA 925/`). Nombre de la foto: **código y precio**, ej. `SP-M-AROPLATA-N102.$14500.jpg`.
   - Varias fotos del mismo producto: mismo código (`…N102.$14500.jpg`, `…N102 (2).jpg`).
   - Una carpeta nueva crea una categoría nueva.
2. Ejecutá (desde la carpeta del proyecto):
   ```
   node herramientas/importar-fotos.js
   ```
   Convierte las fotos de iPhone (HEIC), las achica y actualiza `productos.js` y `supabase/setup.sql`.
   Revisá `herramientas/reporte-importacion.txt`: avisa precios repetidos, fotos sin precio, etc.
3. En Supabase → SQL Editor, volvé a ejecutar `supabase/setup.sql`: suma los productos nuevos
   **sin pisar** lo que la vendedora ya cargó o creó desde el panel.
4. Subí los cambios a GitHub (Netlify publica solo).

> La primera vez en una PC nueva, instalá la herramienta: `cd herramientas` y `npm install heic-convert@2`.

**¿Cómo cambio el nombre de un producto?**
El nombre sale del archivo de la foto (los productos con código se llaman, por ejemplo, "Aro de plata 925 · N01").
Para cambiarlo, renombrá la foto en `fotos-originales/` y volvé a importar.

**El plan gratis, ¿tiene algún límite a tener en cuenta?**
Supabase pausa los proyectos gratuitos que pasan muchos días sin ningún uso. Con la tienda recibiendo visitas
no debería pasar; si pasa, se reactiva desde el panel de Supabase con un botón.
