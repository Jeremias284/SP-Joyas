# SP Joyas — Landing y catálogo

Sistema creado para la venta de la empresa SP Joyas.

Página de **SP Joyas** (joyas y accesorios para mujer, hombre y unisex): catálogo por línea y categoría,
consulta directa por WhatsApp con el producto precargado, oferta del día y panel de administrador
para que la vendedora edite **precio, stock y descripción** desde la misma página.

Creado por **Sofia Calzada** y **Jeremias Calzada**.

## Cómo está armado

| Archivo | Qué es |
|---|---|
| `index.html` | Estructura y textos de la página |
| `styles.css` | Diseño (identidad visual en `DISENO.md`) |
| `app.js` | Catálogo, vitrina, WhatsApp, stock y modo administrador |
| `productos.js` | Configuración (WhatsApp, Supabase, oferta) y catálogo: líneas, categorías, productos y fotos |
| `supabase/setup.sql` | Tabla, permisos y datos iniciales de la base de datos |
| `prueba/servidor-prueba.js` | Modo de prueba local que simula Supabase |
| `fotos/` | Fotos del catálogo, optimizadas (las genera la herramienta) |
| `herramientas/` | `importar-fotos.js` (convierte y achica las fotos de `fotos-originales/` y arma el catálogo), `fotos-livianas.js` (crea las versiones chicas de `fotos/mini/`) y `copia-de-seguridad.js` (descarga productos, oferta y fotos de Supabase) |
| `COMO-USAR.md` | Guía paso a paso: Supabase, publicación en Netlify y uso del panel |

## Probar en tu PC

```
node prueba/servidor-prueba.js
```

Abrí http://localhost:5173. Las credenciales de prueba se generan en `prueba/credenciales-prueba.txt`
(ese archivo no se sube al repositorio).

## Publicar

Es una página estática: se publica gratis en Netlify. Los datos editables viven en Supabase.
Ver `COMO-USAR.md`.
