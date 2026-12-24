/* =========================================================
   SP JOYAS — CONFIGURACIÓN Y CATÁLOGO
   Editá este archivo para cambiar número, precios, fotos y
   productos. No hace falta tocar el resto del código.
   ========================================================= */

const CONFIG = {
  // Número de WhatsApp con código de país, sin "+" ni espacios.
  // Ejemplo Argentina: 549 + característica sin 0 + número sin 15 → 5491123456789
  whatsapp: "5493466403887", // 3466 403887 (formato internacional: 54 + 9 + número sin 0 ni 15)

  // Supabase: base de datos donde se guardan precio, stock y descripción editados por la vendedora.
  // Se copian de Supabase → Project Settings → API (ver COMO-USAR.md).
  // La "anon key" / "publishable key" es PÚBLICA por diseño: la seguridad la dan los permisos de supabase/setup.sql.
  // Si quedan vacíos, la página muestra los datos de este archivo y el panel de administrador queda desactivado.
  supabase: {
    url: "https://kmtfyvrgtkrprbbfvwpw.supabase.co",
    anonKey: "sb_publishable_7DIvRMoqC8N_gHo49No15g_oUzEdP6-"
  },

  // Si lo dejás vacío, la web dice que la dirección se pasa por WhatsApp.
  direccion: "",
  horarios: "Coordinamos el día y horario de tu visita por WhatsApp.", // ej: "Lun a sáb de 10 a 20 h"
  instagram: "https://www.instagram.com/spjoyasdiaz/", // si queda vacío, el link del pie no se muestra

  logo: "fotos/logo.jpg",

  // Oferta principal (sección ✦ 07)
  oferta: {
    // Solo para el modo de prueba o si no hay base configurada: las ofertas reales se editan desde el panel (Supabase)
    nombre: "Combo Regalo Resuelto",
    descripcion: "El regalo que siempre queda bien, armado, envuelto y con tu dedicatoria. Vos solo lo entregás y te llevás el \"¡me encantó!\".",
    img: "fotos/portada/collar.jpg",
    precioSeparado: 25900,
    precioCombo: 19900,
    incluye: [
      "Cadenita a elección (con o sin dije)",
      "Par de aros a elección, para combinar",
      "Packaging de regalo listo para entregar",
      "Tarjeta con tu dedicatoria escrita a mano"
    ]
  }
};

/* ===== CATÁLOGO GENERADO — no editar a mano: se reescribe con herramientas/actualizar-respaldo.js ===== */
/* Respaldo de 501 productos, copiado de Supabase el 24/12/2026. Se muestra solo si la base no responde.
   Cada producto: codigo, stock (null = sin dato; 0 = sin stock), nombre, desc, precio (null = a consultar),
   img (foto principal), media (galería, si tiene), material (sección dentro de la categoría).
   Los productos se editan desde el panel de administrador (Supabase), no acá. */
const CATALOGO = [
  {
    "id": "mujer",
    "nombre": "Mujer",
    "bajada": "Joyas, bijouterie, marroquinería y accesorios para armar tu look",
    "subcategorias": [
      {
        "id": "mujer-abanicos",
        "nombre": "Abanicos",
        "productos": [
          {
            "codigo": "SP-M-ABAN-A01",
            "stock": null,
            "nombre": "Abanico · A01",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a01.jpg"
          },
          {
            "codigo": "SP-M-ABAN-A02",
            "stock": null,
            "nombre": "Abanico · A02",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a02.jpg"
          },
          {
            "codigo": "SP-M-ABAN-A03",
            "stock": null,
            "nombre": "Abanico · A03",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a03.jpg"
          },
          {
            "codigo": "SP-M-ABAN-A04",
            "stock": null,
            "nombre": "Abanico · A04",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a04.jpg"
          },
          {
            "codigo": "SP-M-ABAN-A05",
            "stock": null,
            "nombre": "Abanico · A05",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a05.jpg"
          },
          {
            "codigo": "SP-M-ABAN-A06",
            "stock": null,
            "nombre": "Abanico · A06",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a06.jpg"
          },
          {
            "codigo": "SP-M-ABAN-A07",
            "stock": null,
            "nombre": "Abanico · A07",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a07.jpg"
          },
          {
            "codigo": "SP-M-ABAN-A08",
            "stock": null,
            "nombre": "Abanico · A08",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a08.jpg"
          },
          {
            "codigo": "SP-M-ABAN-A09",
            "stock": null,
            "nombre": "Abanico · A09",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a09.jpg"
          },
          {
            "codigo": "SP-M-ABAN-A10",
            "stock": null,
            "nombre": "Abanico · A10",
            "desc": "Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/abanicos/sp-m-aban-a10.jpg"
          }
        ]
      },
      {
        "id": "mujer-anillos",
        "nombre": "Anillos",
        "productos": [
          {
            "codigo": "SP-M-ANI-N01",
            "stock": null,
            "nombre": "Anillo de plata 925 · N01",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 27900,
            "img": "fotos/mujer/anillos/sp-m-ani-n01.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N02",
            "stock": null,
            "nombre": "Anillo de plata 925 · N02",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28000,
            "img": "fotos/mujer/anillos/sp-m-ani-n02.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N03",
            "stock": null,
            "nombre": "Anillo de plata 925 · N03",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 29000,
            "img": "fotos/mujer/anillos/sp-m-ani-n03.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N05",
            "stock": null,
            "nombre": "Anillo de plata 925 · N05",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 29900,
            "img": "fotos/mujer/anillos/sp-m-ani-n05.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N06",
            "stock": null,
            "nombre": "Anillo de plata 925 · N06",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 31000,
            "img": "fotos/mujer/anillos/sp-m-ani-n06.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N07",
            "stock": null,
            "nombre": "Anillo de plata 925 · N07",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 31000,
            "img": "fotos/mujer/anillos/sp-m-ani-n07.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N08",
            "stock": null,
            "nombre": "Anillo de plata 925 · N08",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/anillos/sp-m-ani-n08.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N09",
            "stock": null,
            "nombre": "Anillo de plata 925 · N09",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32800,
            "img": "fotos/mujer/anillos/sp-m-ani-n09.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N10",
            "stock": null,
            "nombre": "Anillo de plata 925 · N10",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32500,
            "img": "fotos/mujer/anillos/sp-m-ani-n10.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N11",
            "stock": null,
            "nombre": "Anillo de plata 925 · N11",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 33000,
            "img": "fotos/mujer/anillos/sp-m-ani-n11.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N12",
            "stock": null,
            "nombre": "Anillo de plata 925 · N12",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 35000,
            "img": "fotos/mujer/anillos/sp-m-ani-n12.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N13",
            "stock": null,
            "nombre": "Anillo de plata 925 · N13",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 35000,
            "img": "fotos/mujer/anillos/sp-m-ani-n13.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N14",
            "stock": null,
            "nombre": "Anillo de plata 925 · N14",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 37000,
            "img": "fotos/mujer/anillos/sp-m-ani-n14.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N15",
            "stock": null,
            "nombre": "Anillo de plata 925 · N15",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 38000,
            "img": "fotos/mujer/anillos/sp-m-ani-n15.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N16",
            "stock": null,
            "nombre": "Anillo de plata 925 · N16",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 38000,
            "img": "fotos/mujer/anillos/sp-m-ani-n16.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N17",
            "stock": null,
            "nombre": "Anillo de plata 925 · N17",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 39000,
            "img": "fotos/mujer/anillos/sp-m-ani-n17.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N18",
            "stock": null,
            "nombre": "Anillo de plata 925 · N18",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/anillos/sp-m-ani-n18.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N19",
            "stock": null,
            "nombre": "Anillo de plata 925 · N19",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 49000,
            "img": "fotos/mujer/anillos/sp-m-ani-n19.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N20",
            "stock": null,
            "nombre": "Anillo de plata 925 · N20",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 52000,
            "img": "fotos/mujer/anillos/sp-m-ani-n20.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N21",
            "stock": null,
            "nombre": "Anillo de plata 925 · N21",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 44500,
            "img": "fotos/mujer/anillos/sp-m-ani-n21.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N22",
            "stock": null,
            "nombre": "Anillo de plata 925 · N22",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 58900,
            "img": "fotos/mujer/anillos/sp-m-ani-n22.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N23",
            "stock": null,
            "nombre": "Anillo de plata 925 · N23",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 82500,
            "img": "fotos/mujer/anillos/sp-m-ani-n23.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N24",
            "stock": null,
            "nombre": "Anillo de plata 925 · N24",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 72200,
            "img": "fotos/mujer/anillos/sp-m-ani-n24.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANI-N25",
            "stock": null,
            "nombre": "Anillo de plata 925 · N25",
            "desc": "Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 69900,
            "img": "fotos/mujer/anillos/sp-m-ani-n25.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-ANIAB-N02",
            "stock": null,
            "nombre": "Anillo de acero blanco · N02",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n02.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N03",
            "stock": null,
            "nombre": "Anillo de acero blanco · N03",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n03.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N04",
            "stock": null,
            "nombre": "Anillo de acero blanco · N04",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n04.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N05",
            "stock": null,
            "nombre": "Anillo de acero blanco · N05",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n05.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N06",
            "stock": null,
            "nombre": "Anillo de acero blanco · N06",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n06.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N07",
            "stock": null,
            "nombre": "Anillo de acero blanco · N07",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n07.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N08",
            "stock": null,
            "nombre": "Anillo de acero blanco · N08",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n08.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N09",
            "stock": null,
            "nombre": "Anillo de acero blanco · N09",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n09.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N10",
            "stock": null,
            "nombre": "Anillo de acero blanco · N10",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n10.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N11",
            "stock": null,
            "nombre": "Anillo de acero blanco · N11",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n11.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N12",
            "stock": null,
            "nombre": "Anillo de acero blanco · N12",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n12.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N13",
            "stock": null,
            "nombre": "Anillo de acero blanco · N13",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n13.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N14",
            "stock": null,
            "nombre": "Anillo de acero blanco · N14",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n14.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N15",
            "stock": null,
            "nombre": "Anillo de acero blanco · N15",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n15.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N16",
            "stock": null,
            "nombre": "Anillo de acero blanco · N16",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n16.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N17",
            "stock": null,
            "nombre": "Anillo de acero blanco · N17",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n17.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N18",
            "stock": null,
            "nombre": "Anillo de acero blanco · N18",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n18.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N19",
            "stock": null,
            "nombre": "Anillo de acero blanco · N19",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n19.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N20",
            "stock": null,
            "nombre": "Anillo de acero blanco · N20",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n20.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N21",
            "stock": null,
            "nombre": "Anillo de acero blanco · N21",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n21.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N22",
            "stock": null,
            "nombre": "Anillo de acero blanco · N22",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n22.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N23",
            "stock": null,
            "nombre": "Anillo de acero blanco · N23",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n23.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N24",
            "stock": null,
            "nombre": "Anillo de acero blanco · N24",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n24.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N25",
            "stock": null,
            "nombre": "Anillo de acero blanco · N25",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n25.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-ANIAB-N26",
            "stock": null,
            "nombre": "Anillo de acero blanco · N26",
            "desc": "Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/anillos/sp-m-aniab-n26.jpg",
            "material": "Acero blanco"
          }
        ]
      },
      {
        "id": "mujer-aros",
        "nombre": "Aros",
        "productos": [
          {
            "codigo": "SP-M-AROPLATA-N01",
            "stock": null,
            "nombre": "Aro de plata 925 · N01",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14200,
            "img": "fotos/mujer/aros/sp-m-aroplata-n01.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N02",
            "stock": null,
            "nombre": "Aro de plata 925 · N02",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12800,
            "img": "fotos/mujer/aros/sp-m-aroplata-n02.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N03",
            "stock": null,
            "nombre": "Aro de plata 925 · N03",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 9700,
            "img": "fotos/mujer/aros/sp-m-aroplata-n03.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N04",
            "stock": null,
            "nombre": "Aro de plata 925 · N04",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n04.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N05",
            "stock": null,
            "nombre": "Aro de plata 925 · N05",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n05.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N06",
            "stock": null,
            "nombre": "Aro de plata 925 · N06",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 9900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n06.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N07",
            "stock": null,
            "nombre": "Aro de plata 925 · N07",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n07.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N08",
            "stock": null,
            "nombre": "Aro de plata 925 · N08",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 18900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n08.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N09",
            "stock": null,
            "nombre": "Aro de plata 925 · N09",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19200,
            "img": "fotos/mujer/aros/sp-m-aroplata-n09.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N10",
            "stock": null,
            "nombre": "Aro de plata 925 · N10",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n10.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N11",
            "stock": null,
            "nombre": "Aro de plata 925 · N11",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 21200,
            "img": "fotos/mujer/aros/sp-m-aroplata-n11.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N12",
            "stock": null,
            "nombre": "Aro de plata 925 · N12",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 22500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n12.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N13",
            "stock": null,
            "nombre": "Aro de plata 925 · N13",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n13.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N14",
            "stock": null,
            "nombre": "Aro de plata 925 · N14",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 9200,
            "img": "fotos/mujer/aros/sp-m-aroplata-n14.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N15",
            "stock": null,
            "nombre": "Aro de plata 925 · N15",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 21200,
            "img": "fotos/mujer/aros/sp-m-aroplata-n15.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N16",
            "stock": null,
            "nombre": "Aro de plata 925 · N16",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 18200,
            "img": "fotos/mujer/aros/sp-m-aroplata-n16.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N17",
            "stock": null,
            "nombre": "Aro de plata 925 · N17",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 18700,
            "img": "fotos/mujer/aros/sp-m-aroplata-n17.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N18",
            "stock": null,
            "nombre": "Aro de plata 925 · N18",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n18.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N19",
            "stock": null,
            "nombre": "Aro de plata 925 · N19",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n19.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N20",
            "stock": null,
            "nombre": "Aro de plata 925 · N20",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/mujer/aros/sp-m-aroplata-n20.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N21",
            "stock": null,
            "nombre": "Aro de plata 925 · N21",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n21.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N22",
            "stock": null,
            "nombre": "Aro de plata 925 · N22",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n22.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N23",
            "stock": null,
            "nombre": "Aro de plata 925 · N23",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 18900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n23.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N24",
            "stock": null,
            "nombre": "Aro de plata 925 · N24",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 9800,
            "img": "fotos/mujer/aros/sp-m-aroplata-n24.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N25",
            "stock": null,
            "nombre": "Aro de plata 925 · N25",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n25.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N26",
            "stock": null,
            "nombre": "Aro de plata 925 · N26",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n26.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N27",
            "stock": null,
            "nombre": "Aro de plata 925 · N27",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n27.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N28",
            "stock": null,
            "nombre": "Aro de plata 925 · N28",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n28.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N29",
            "stock": null,
            "nombre": "Aro de plata 925 · N29",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 10500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n29.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N30",
            "stock": null,
            "nombre": "Aro de plata 925 · N30",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20400,
            "img": "fotos/mujer/aros/sp-m-aroplata-n30.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N31",
            "stock": null,
            "nombre": "Aro de plata 925 · N31",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 10500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n31.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N32",
            "stock": null,
            "nombre": "Aro de plata 925 · N32",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 10500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n32.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N33",
            "stock": null,
            "nombre": "Aro de plata 925 · N33",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n33.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N34",
            "stock": null,
            "nombre": "Aro de plata 925 · N34",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n34.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N35",
            "stock": null,
            "nombre": "Aro de plata 925 · N35",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 22500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n35.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N36",
            "stock": null,
            "nombre": "Aro de plata 925 · N36",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n36.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N37",
            "stock": null,
            "nombre": "Aro de plata 925 · N37",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n37.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N38",
            "stock": null,
            "nombre": "Aro de plata 925 · N38",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n38.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N39",
            "stock": null,
            "nombre": "Aro de plata 925 · N39",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n39.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N40",
            "stock": null,
            "nombre": "Aro de plata 925 · N40",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n40.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N41",
            "stock": null,
            "nombre": "Aro de plata 925 · N41",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n41.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N42",
            "stock": null,
            "nombre": "Aro de plata 925 · N42",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n42.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N43",
            "stock": null,
            "nombre": "Aro de plata 925 · N43",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n43.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N44",
            "stock": null,
            "nombre": "Aro de plata 925 · N44",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 16500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n44.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N45",
            "stock": null,
            "nombre": "Aro de plata 925 · N45",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 10500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n45.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N46",
            "stock": null,
            "nombre": "Aro de plata 925 · N46",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n46.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N47",
            "stock": null,
            "nombre": "Aro de plata 925 · N47",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 10500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n47.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N48",
            "stock": null,
            "nombre": "Aro de plata 925 · N48",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n48.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N49",
            "stock": null,
            "nombre": "Aro de plata 925 · N49",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n49.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N50",
            "stock": null,
            "nombre": "Aro de plata 925 · N50",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n50.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N51",
            "stock": null,
            "nombre": "Aro de plata 925 · N51",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n51.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N52",
            "stock": null,
            "nombre": "Aro de plata 925 · N52",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n52.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N53",
            "stock": null,
            "nombre": "Aro de plata 925 · N53",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n53.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N54",
            "stock": null,
            "nombre": "Aro de plata 925 · N54",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 10500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n54.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N55",
            "stock": null,
            "nombre": "Aro de plata 925 · N55",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 21500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n55.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N56",
            "stock": null,
            "nombre": "Aro de plata 925 · N56",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 21500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n56.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N57",
            "stock": null,
            "nombre": "Aro de plata 925 · N57",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n57.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N58",
            "stock": null,
            "nombre": "Aro de plata 925 · N58",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n58.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N59",
            "stock": null,
            "nombre": "Aro de plata 925 · N59",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n59.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N60",
            "stock": null,
            "nombre": "Aro de plata 925 · N60",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n60.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N61",
            "stock": null,
            "nombre": "Aro de plata 925 · N61",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n61.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N62",
            "stock": null,
            "nombre": "Aro de plata 925 · N62",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n62.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N63",
            "stock": null,
            "nombre": "Aro de plata 925 · N63",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 16500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n63.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N64",
            "stock": null,
            "nombre": "Aro de plata 925 · N64",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n64.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N65",
            "stock": null,
            "nombre": "Aro de plata 925 · N65",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n65.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N66",
            "stock": null,
            "nombre": "Aro de plata 925 · N66",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n66.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N67",
            "stock": null,
            "nombre": "Aro de plata 925 · N67",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n67.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N68",
            "stock": null,
            "nombre": "Aro de plata 925 · N68",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n68.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N69",
            "stock": null,
            "nombre": "Aro de plata 925 · N69",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n69.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N70",
            "stock": null,
            "nombre": "Aro de plata 925 · N70",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 9500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n70.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N71",
            "stock": null,
            "nombre": "Aro de plata 925 · N71",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n71.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N72",
            "stock": null,
            "nombre": "Aro de plata 925 · N72",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n72.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N73",
            "stock": null,
            "nombre": "Aro de plata 925 · N73",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n73.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N74",
            "stock": null,
            "nombre": "Aro de plata 925 · N74",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n74.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N75",
            "stock": null,
            "nombre": "Aro de plata 925 · N75",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n75.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N76",
            "stock": null,
            "nombre": "Aro de plata 925 · N76",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n76.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N77",
            "stock": null,
            "nombre": "Aro de plata 925 · N77",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n77.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N78",
            "stock": null,
            "nombre": "Aro de plata 925 · N78",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 8500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n78.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N79",
            "stock": null,
            "nombre": "Aro de plata 925 · N79",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n79.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N80",
            "stock": null,
            "nombre": "Aro de plata 925 · N80",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n80.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N81",
            "stock": null,
            "nombre": "Aro de plata 925 · N81",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 16500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n81.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N82",
            "stock": null,
            "nombre": "Aro de plata 925 · N82",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 8500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n82.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N83",
            "stock": null,
            "nombre": "Aro de plata 925 · N83",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/aros/sp-m-aroplata-n83.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N84",
            "stock": null,
            "nombre": "Aro de plata 925 · N84",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n84.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N85",
            "stock": null,
            "nombre": "Aro de plata 925 · N85",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n85.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N86",
            "stock": null,
            "nombre": "Aro de plata 925 · N86",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 21500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n86.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N87",
            "stock": null,
            "nombre": "Aro de plata 925 · N87",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n87.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N88",
            "stock": null,
            "nombre": "Aro de plata 925 · N88",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 16500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n88.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N90",
            "stock": null,
            "nombre": "Aro de plata 925 · N90",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13200,
            "img": "fotos/mujer/aros/sp-m-aroplata-n90.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N91",
            "stock": null,
            "nombre": "Aro de plata 925 · N91",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14500,
            "img": "fotos/mujer/aros/sp-m-aroplata-n91.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N92",
            "stock": null,
            "nombre": "Aro de plata 925 · N92",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n92.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N93",
            "stock": null,
            "nombre": "Aro de plata 925 · N93",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n93.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N94",
            "stock": null,
            "nombre": "Aro de plata 925 · N94",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n94.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N95",
            "stock": null,
            "nombre": "Aro de plata 925 · N95",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n95.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N96",
            "stock": null,
            "nombre": "Aro de plata 925 · N96",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n96.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N97",
            "stock": null,
            "nombre": "Aro de plata 925 · N97",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n97.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N98",
            "stock": null,
            "nombre": "Aro de plata 925 · N98",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n98.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N99",
            "stock": null,
            "nombre": "Aro de plata 925 · N99",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n99.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N100",
            "stock": null,
            "nombre": "Aro de plata 925 · N100",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n100.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N101",
            "stock": null,
            "nombre": "Aro de plata 925 · N101",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n101.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROPLATA-N102",
            "stock": null,
            "nombre": "Aro de plata 925 · N102",
            "desc": "Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12000,
            "img": "fotos/mujer/aros/sp-m-aroplata-n102.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-AROACERO-N01",
            "stock": null,
            "nombre": "Aro de acero blanco · N01",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 5800,
            "img": "fotos/mujer/aros/sp-m-aroacero-n01.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N02",
            "stock": null,
            "nombre": "Aro de acero blanco · N02",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 7800,
            "img": "fotos/mujer/aros/sp-m-aroacero-n02.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N03",
            "stock": null,
            "nombre": "Aro de acero blanco · N03",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11800,
            "img": "fotos/mujer/aros/sp-m-aroacero-n03.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N04",
            "stock": null,
            "nombre": "Aro de acero blanco · N04",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 6800,
            "img": "fotos/mujer/aros/sp-m-aroacero-n04.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N05",
            "stock": null,
            "nombre": "Aro de acero blanco · N05",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 6500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n05.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N06",
            "stock": null,
            "nombre": "Aro de acero blanco · N06",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 10500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n06.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N07",
            "stock": null,
            "nombre": "Aro de acero blanco · N07",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 8800,
            "img": "fotos/mujer/aros/sp-m-aroacero-n07.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N08",
            "stock": null,
            "nombre": "Aro de acero blanco · N08",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 8800,
            "img": "fotos/mujer/aros/sp-m-aroacero-n08.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N09",
            "stock": null,
            "nombre": "Aro de acero blanco · N09",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n09.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N10",
            "stock": null,
            "nombre": "Aro de acero blanco · N10",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n10.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N11",
            "stock": null,
            "nombre": "Aro de acero blanco · N11",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n11.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N12",
            "stock": null,
            "nombre": "Aro de acero blanco · N12",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n12.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N13",
            "stock": null,
            "nombre": "Aro de acero blanco · N13",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n13.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N14",
            "stock": null,
            "nombre": "Aro de acero blanco · N14",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n14.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N15",
            "stock": null,
            "nombre": "Aro de acero blanco · N15",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n15.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N16",
            "stock": null,
            "nombre": "Aro de acero blanco · N16",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n16.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N17",
            "stock": null,
            "nombre": "Aro de acero blanco · N17",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n17.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N18",
            "stock": null,
            "nombre": "Aro de acero blanco · N18",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 7500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n18.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N19",
            "stock": null,
            "nombre": "Aro de acero blanco · N19",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n19.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROACERO-N20",
            "stock": null,
            "nombre": "Aro de acero blanco · N20",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 12500,
            "img": "fotos/mujer/aros/sp-m-aroacero-n20.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-AROS-01",
            "stock": null,
            "nombre": "Aros",
            "desc": "Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 4800,
            "img": "fotos/mujer/aros/sp-m-aros-01.jpg",
            "material": "Acero blanco"
          }
        ]
      },
      {
        "id": "mujer-cadenas",
        "nombre": "Cadenas",
        "productos": [
          {
            "codigo": "SP-M-CADPLATA-N01",
            "stock": null,
            "nombre": "Cadena de plata 925 · N01",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 37500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n01.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N02",
            "stock": null,
            "nombre": "Cadena de plata 925 · N02",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 55500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n02.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N03",
            "stock": null,
            "nombre": "Cadena de plata 925 · N03",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 59500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n03.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N04",
            "stock": null,
            "nombre": "Cadena de plata 925 · N04",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 25800,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n04.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N06",
            "stock": null,
            "nombre": "Cadena de plata 925 · N06",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24000,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n06.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N07",
            "stock": null,
            "nombre": "Cadena de plata 925 · N07",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 41500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n07.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N08",
            "stock": null,
            "nombre": "Cadena de plata 925 · N08",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 42900,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n08.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N09",
            "stock": null,
            "nombre": "Cadena de plata 925 · N09",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 35500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n09.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N10",
            "stock": null,
            "nombre": "Cadena de plata 925 · N10",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 35500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n10.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N11",
            "stock": null,
            "nombre": "Cadena de plata 925 · N11",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 36800,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n11.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N12",
            "stock": null,
            "nombre": "Cadena de plata 925 · N12",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 35500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n12.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N13",
            "stock": null,
            "nombre": "Cadena de plata 925 · N13",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 35500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n13.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N14",
            "stock": null,
            "nombre": "Cadena de plata 925 · N14",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 35500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n14.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N15",
            "stock": null,
            "nombre": "Cadena de plata 925 · N15",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 85700,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n15.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N015",
            "stock": null,
            "nombre": "Cadena de plata 925 · N015",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 23900,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n015.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N16",
            "stock": null,
            "nombre": "Cadena de plata 925 · N16",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 14800,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n16.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N17",
            "stock": null,
            "nombre": "Cadena de plata 925 · N17",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n17.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N18",
            "stock": null,
            "nombre": "Cadena de plata 925 · N18",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n18.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N19",
            "stock": null,
            "nombre": "Cadena de plata 925 · N19",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n19.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N020",
            "stock": null,
            "nombre": "Cadena de plata 925 · N020",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n020.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N21",
            "stock": null,
            "nombre": "Cadena de plata 925 · N21",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n21.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N22",
            "stock": null,
            "nombre": "Cadena de plata 925 · N22",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n22.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N23",
            "stock": null,
            "nombre": "Cadena de plata 925 · N23",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 31500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n23.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N24",
            "stock": null,
            "nombre": "Cadena de plata 925 · N24",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 35500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n24.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N25",
            "stock": null,
            "nombre": "Cadena de plata 925 · N25",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n25.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N26",
            "stock": null,
            "nombre": "Cadena de plata 925 · N26",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n26.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N27",
            "stock": null,
            "nombre": "Cadena de plata 925 · N27",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n27.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N28",
            "stock": null,
            "nombre": "Cadena de plata 925 · N28",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n28.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N29",
            "stock": null,
            "nombre": "Cadena de plata 925 · N29",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n29.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N30",
            "stock": null,
            "nombre": "Cadena de plata 925 · N30",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 31200,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n30.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N31",
            "stock": null,
            "nombre": "Cadena de plata 925 · N31",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 29500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n31.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N32",
            "stock": null,
            "nombre": "Cadena de plata 925 · N32",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 27000,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n32.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N33",
            "stock": null,
            "nombre": "Cadena de plata 925 · N33",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 43500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n33.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N34",
            "stock": null,
            "nombre": "Cadena de plata 925 · N34",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 84500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n34.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N35",
            "stock": null,
            "nombre": "Cadena de plata 925 · N35",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 63500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n35.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N36",
            "stock": null,
            "nombre": "Cadena de plata 925 · N36",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 29500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n36.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N37",
            "stock": null,
            "nombre": "Cadena de plata 925 · N37",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 33500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n37.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADPLATA-N38",
            "stock": null,
            "nombre": "Cadena de plata 925 · N38",
            "desc": "Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 38500,
            "img": "fotos/mujer/cadenas/sp-m-cadplata-n38.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-CADACERO-N01",
            "stock": null,
            "nombre": "Cadena de acero blanco · N01",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n01.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N02",
            "stock": null,
            "nombre": "Cadena de acero blanco · N02",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n02.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N03",
            "stock": null,
            "nombre": "Cadena de acero blanco · N03",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n03.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N04",
            "stock": null,
            "nombre": "Cadena de acero blanco · N04",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n04.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N05",
            "stock": null,
            "nombre": "Cadena de acero blanco · N05",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n05.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N06",
            "stock": null,
            "nombre": "Cadena de acero blanco · N06",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n06.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N07",
            "stock": null,
            "nombre": "Cadena de acero blanco · N07",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n07.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N08",
            "stock": null,
            "nombre": "Cadena de acero blanco · N08",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n08.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N09",
            "stock": null,
            "nombre": "Cadena de acero blanco · N09",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n09.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N10",
            "stock": null,
            "nombre": "Cadena de acero blanco · N10",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 16500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n10.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N11",
            "stock": null,
            "nombre": "Cadena de acero blanco · N11",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 16500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n11.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N12",
            "stock": null,
            "nombre": "Cadena de acero blanco · N12",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 16500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n12.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N13",
            "stock": null,
            "nombre": "Cadena de acero blanco · N13",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 16500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n13.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N14",
            "stock": null,
            "nombre": "Cadena de acero blanco · N14",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 16500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n14.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N15",
            "stock": null,
            "nombre": "Cadena de acero blanco · N15",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n15.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADACERO-N16",
            "stock": null,
            "nombre": "Cadena de acero blanco · N16",
            "desc": "Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 42500,
            "img": "fotos/mujer/cadenas/sp-m-cadacero-n16.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-CADAQ01",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ01",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq01.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ02",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ02",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq02.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ03",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ03",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq03.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ04",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ04",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq04.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ05",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ05",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq05.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ06",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ06",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq06.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ07",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ07",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq07.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ08",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ08",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq08.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ09",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ09",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq09.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ10",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ10",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 6900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq10.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ11",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ11",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq11.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ12",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ12",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq12.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ13",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ13",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq13.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ14",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ14",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq14.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-CADAQ15",
            "stock": null,
            "nombre": "Cadena de acero quirúrgico · CADAQ15",
            "desc": "Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11900,
            "img": "fotos/mujer/cadenas/sp-m-cadaq15.jpg",
            "material": "Acero quirúrgico"
          }
        ]
      },
      {
        "id": "mujer-llaveros",
        "nombre": "Llaveros",
        "productos": [
          {
            "codigo": "SP-M-ACCES-LL01",
            "stock": null,
            "nombre": "Llavero · LL01",
            "desc": "Llavero. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/mujer/llaveros/sp-m-acces-ll01.jpg"
          },
          {
            "codigo": "SP-M-ACCES-LL02",
            "stock": null,
            "nombre": "Llavero · LL02",
            "desc": "Llavero. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/mujer/llaveros/sp-m-acces-ll02.jpg"
          },
          {
            "codigo": "SP-M-ACCES-T01",
            "stock": null,
            "nombre": "Llavero · T01",
            "desc": "Llavero. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/mujer/llaveros/sp-m-acces-t01.jpg"
          }
        ]
      },
      {
        "id": "mujer-marroquineria",
        "nombre": "Marroquinería",
        "productos": [
          {
            "codigo": "SP-M-M01",
            "stock": null,
            "nombre": "Marroquinería · M01",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 54000,
            "img": "fotos/mujer/marroquineria/sp-m-m01.jpg"
          },
          {
            "codigo": "SP-M-M02",
            "stock": null,
            "nombre": "Marroquinería · M02",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 54000,
            "img": "fotos/mujer/marroquineria/sp-m-m02.jpg"
          },
          {
            "codigo": "SP-M-M03",
            "stock": null,
            "nombre": "Marroquinería · M03",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 59000,
            "img": "fotos/mujer/marroquineria/sp-m-m03.jpg"
          },
          {
            "codigo": "SP-M-M04",
            "stock": null,
            "nombre": "Marroquinería · M04",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 59000,
            "img": "fotos/mujer/marroquineria/sp-m-m04.jpg"
          },
          {
            "codigo": "SP-M-M05",
            "stock": null,
            "nombre": "Marroquinería · M05",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 60000,
            "img": "fotos/mujer/marroquineria/sp-m-m05.jpg"
          },
          {
            "codigo": "SP-M-M06",
            "stock": null,
            "nombre": "Marroquinería · M06",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 64000,
            "img": "fotos/mujer/marroquineria/sp-m-m06.jpg"
          },
          {
            "codigo": "SP-M-M07",
            "stock": null,
            "nombre": "Marroquinería · M07",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 64000,
            "img": "fotos/mujer/marroquineria/sp-m-m07.jpg"
          },
          {
            "codigo": "SP-M-M08",
            "stock": null,
            "nombre": "Marroquinería · M08",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 64000,
            "img": "fotos/mujer/marroquineria/sp-m-m08.jpg"
          },
          {
            "codigo": "SP-M-M09",
            "stock": null,
            "nombre": "Marroquinería · M09",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 46000,
            "img": "fotos/mujer/marroquineria/sp-m-m09.jpg"
          },
          {
            "codigo": "SP-M-M10",
            "stock": null,
            "nombre": "Marroquinería · M10",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 46000,
            "img": "fotos/mujer/marroquineria/sp-m-m10.jpg"
          },
          {
            "codigo": "SP-M-M11",
            "stock": null,
            "nombre": "Marroquinería · M11",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 96000,
            "img": "fotos/mujer/marroquineria/sp-m-m11.jpg"
          },
          {
            "codigo": "SP-M-M12",
            "stock": null,
            "nombre": "Marroquinería · M12",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 96000,
            "img": "fotos/mujer/marroquineria/sp-m-m12.jpg"
          },
          {
            "codigo": "SP-M-M13",
            "stock": null,
            "nombre": "Marroquinería · M13",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 96000,
            "img": "fotos/mujer/marroquineria/sp-m-m13.jpg"
          },
          {
            "codigo": "SP-M-M14",
            "stock": null,
            "nombre": "Marroquinería · M14",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 58000,
            "img": "fotos/mujer/marroquineria/sp-m-m14.jpg"
          },
          {
            "codigo": "SP-M-M15",
            "stock": null,
            "nombre": "Marroquinería · M15",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 58000,
            "img": "fotos/mujer/marroquineria/sp-m-m15.jpg"
          },
          {
            "codigo": "SP-M-M16",
            "stock": null,
            "nombre": "Marroquinería · M16",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 40000,
            "img": "fotos/mujer/marroquineria/sp-m-m16.jpg"
          },
          {
            "codigo": "SP-M-M17",
            "stock": null,
            "nombre": "Marroquinería · M17",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 40000,
            "img": "fotos/mujer/marroquineria/sp-m-m17.jpg"
          },
          {
            "codigo": "SP-M-M18",
            "stock": null,
            "nombre": "Marroquinería · M18",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 63000,
            "img": "fotos/mujer/marroquineria/sp-m-m18.jpg"
          },
          {
            "codigo": "SP-M-M19",
            "stock": null,
            "nombre": "Marroquinería · M19",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 63000,
            "img": "fotos/mujer/marroquineria/sp-m-m19.jpg"
          },
          {
            "codigo": "SP-M-M20",
            "stock": null,
            "nombre": "Marroquinería · M20",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 69000,
            "img": "fotos/mujer/marroquineria/sp-m-m20.jpg"
          },
          {
            "codigo": "SP-M-M21",
            "stock": null,
            "nombre": "Marroquinería · M21",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 69000,
            "img": "fotos/mujer/marroquineria/sp-m-m21.jpg"
          },
          {
            "codigo": "SP-M-M22",
            "stock": null,
            "nombre": "Marroquinería · M22",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 69000,
            "img": "fotos/mujer/marroquineria/sp-m-m22.jpg"
          },
          {
            "codigo": "SP-M-M23",
            "stock": null,
            "nombre": "Marroquinería · M23",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 90000,
            "img": "fotos/mujer/marroquineria/sp-m-m23.jpg"
          },
          {
            "codigo": "SP-M-M24",
            "stock": null,
            "nombre": "Marroquinería · M24",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 69000,
            "img": "fotos/mujer/marroquineria/sp-m-m24.jpg"
          },
          {
            "codigo": "SP-M-M25",
            "stock": null,
            "nombre": "Marroquinería · M25",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 69000,
            "img": "fotos/mujer/marroquineria/sp-m-m25.jpg"
          },
          {
            "codigo": "SP-M-M26",
            "stock": null,
            "nombre": "Marroquinería · M26",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 65000,
            "img": "fotos/mujer/marroquineria/sp-m-m26.jpg"
          },
          {
            "codigo": "SP-M-M27",
            "stock": null,
            "nombre": "Marroquinería · M27",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 65000,
            "img": "fotos/mujer/marroquineria/sp-m-m27.jpg"
          },
          {
            "codigo": "SP-M-M28",
            "stock": null,
            "nombre": "Marroquinería · M28",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 55000,
            "img": "fotos/mujer/marroquineria/sp-m-m28.jpg"
          },
          {
            "codigo": "SP-M-M29",
            "stock": null,
            "nombre": "Marroquinería · M29",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 55000,
            "img": "fotos/mujer/marroquineria/sp-m-m29.jpg"
          },
          {
            "codigo": "SP-M-M30",
            "stock": null,
            "nombre": "Marroquinería · M30",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 99000,
            "img": "fotos/mujer/marroquineria/sp-m-m30.jpg"
          },
          {
            "codigo": "SP-M-M31",
            "stock": null,
            "nombre": "Marroquinería · M31",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 75000,
            "img": "fotos/mujer/marroquineria/sp-m-m31.jpg"
          },
          {
            "codigo": "SP-M-M32",
            "stock": null,
            "nombre": "Marroquinería · M32",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 75000,
            "img": "fotos/mujer/marroquineria/sp-m-m32.jpg"
          },
          {
            "codigo": "SP-M-M33",
            "stock": null,
            "nombre": "Marroquinería · M33",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 45000,
            "img": "fotos/mujer/marroquineria/sp-m-m33.jpg"
          },
          {
            "codigo": "SP-M-M34",
            "stock": null,
            "nombre": "Marroquinería · M34",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 45000,
            "img": "fotos/mujer/marroquineria/sp-m-m34.jpg"
          },
          {
            "codigo": "SP-M-M35",
            "stock": null,
            "nombre": "Marroquinería · M35",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 45000,
            "img": "fotos/mujer/marroquineria/sp-m-m35.jpg"
          },
          {
            "codigo": "SP-M-M36",
            "stock": null,
            "nombre": "Marroquinería · M36",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 45000,
            "img": "fotos/mujer/marroquineria/sp-m-m36.jpg"
          },
          {
            "codigo": "SP-M-M37",
            "stock": null,
            "nombre": "Marroquinería · M37",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 45000,
            "img": "fotos/mujer/marroquineria/sp-m-m37.jpg"
          },
          {
            "codigo": "SP-M-M38",
            "stock": null,
            "nombre": "Marroquinería · M38",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 90000,
            "img": "fotos/mujer/marroquineria/sp-m-m38.jpg"
          },
          {
            "codigo": "SP-M-M39",
            "stock": null,
            "nombre": "Marroquinería · M39",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 90000,
            "img": "fotos/mujer/marroquineria/sp-m-m39.jpg"
          },
          {
            "codigo": "SP-M-M40",
            "stock": null,
            "nombre": "Marroquinería · M40",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 90000,
            "img": "fotos/mujer/marroquineria/sp-m-m40.jpg"
          },
          {
            "codigo": "SP-M-M41",
            "stock": null,
            "nombre": "Marroquinería · M41",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 90000,
            "img": "fotos/mujer/marroquineria/sp-m-m41.jpg"
          },
          {
            "codigo": "SP-M-M42",
            "stock": null,
            "nombre": "Marroquinería · M42",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 90000,
            "img": "fotos/mujer/marroquineria/sp-m-m42.jpg"
          },
          {
            "codigo": "SP-M-M43",
            "stock": null,
            "nombre": "Marroquinería · M43",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 25800,
            "img": "fotos/mujer/marroquineria/sp-m-m43.jpg"
          },
          {
            "codigo": "SP-M-M44",
            "stock": null,
            "nombre": "Marroquinería · M44",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28800,
            "img": "fotos/mujer/marroquineria/sp-m-m44.jpg"
          },
          {
            "codigo": "SP-M-M45",
            "stock": null,
            "nombre": "Marroquinería · M45",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28800,
            "img": "fotos/mujer/marroquineria/sp-m-m45.jpg"
          },
          {
            "codigo": "SP-M-M46",
            "stock": null,
            "nombre": "Marroquinería · M46",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28800,
            "img": "fotos/mujer/marroquineria/sp-m-m46.jpg"
          },
          {
            "codigo": "SP-M-M47",
            "stock": null,
            "nombre": "Marroquinería · M47",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 47000,
            "img": "fotos/mujer/marroquineria/sp-m-m47.jpg"
          },
          {
            "codigo": "SP-M-M48",
            "stock": null,
            "nombre": "Marroquinería · M48",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 47000,
            "img": "fotos/mujer/marroquineria/sp-m-m48.jpg"
          },
          {
            "codigo": "SP-M-M49",
            "stock": null,
            "nombre": "Marroquinería · M49",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 47000,
            "img": "fotos/mujer/marroquineria/sp-m-m49.jpg"
          },
          {
            "codigo": "SP-M-M50",
            "stock": null,
            "nombre": "Marroquinería · M50",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 49000,
            "img": "fotos/mujer/marroquineria/sp-m-m50.jpg"
          },
          {
            "codigo": "SP-M-M51",
            "stock": null,
            "nombre": "Marroquinería · M51",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 49000,
            "img": "fotos/mujer/marroquineria/sp-m-m51.jpg"
          },
          {
            "codigo": "SP-M-M52",
            "stock": null,
            "nombre": "Marroquinería · M52",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 63000,
            "img": "fotos/mujer/marroquineria/sp-m-m52.jpg"
          },
          {
            "codigo": "SP-M-M53",
            "stock": null,
            "nombre": "Marroquinería · M53",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 49000,
            "img": "fotos/mujer/marroquineria/sp-m-m53.jpg"
          },
          {
            "codigo": "SP-M-M54",
            "stock": null,
            "nombre": "Marroquinería · M54",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 63000,
            "img": "fotos/mujer/marroquineria/sp-m-m54.jpg"
          },
          {
            "codigo": "SP-M-M55",
            "stock": null,
            "nombre": "Marroquinería · M55",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 47000,
            "img": "fotos/mujer/marroquineria/sp-m-m55.jpg"
          },
          {
            "codigo": "SP-M-M56",
            "stock": null,
            "nombre": "Marroquinería · M56",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 47000,
            "img": "fotos/mujer/marroquineria/sp-m-m56.jpg"
          },
          {
            "codigo": "SP-M-M57",
            "stock": null,
            "nombre": "Marroquinería · M57",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 47000,
            "img": "fotos/mujer/marroquineria/sp-m-m57.jpg"
          },
          {
            "codigo": "SP-M-M58",
            "stock": null,
            "nombre": "Marroquinería · M58",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 47000,
            "img": "fotos/mujer/marroquineria/sp-m-m58.jpg"
          },
          {
            "codigo": "SP-M-M59",
            "stock": null,
            "nombre": "Marroquinería · M59",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 66000,
            "img": "fotos/mujer/marroquineria/sp-m-m59.jpg"
          },
          {
            "codigo": "SP-M-M60",
            "stock": null,
            "nombre": "Marroquinería · M60",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 66000,
            "img": "fotos/mujer/marroquineria/sp-m-m60.jpg"
          },
          {
            "codigo": "SP-M-M61",
            "stock": null,
            "nombre": "Marroquinería · M61",
            "desc": "Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 66000,
            "img": "fotos/mujer/marroquineria/sp-m-m61.jpg"
          }
        ]
      },
      {
        "id": "mujer-neceser",
        "nombre": "Neceser",
        "productos": [
          {
            "codigo": "SP-M-ACCES-MINI01",
            "stock": null,
            "nombre": "Neceser · MINI01",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11000,
            "img": "fotos/mujer/neceser/sp-m-acces-mini01.jpg"
          },
          {
            "codigo": "SP-M-ACCES-N01",
            "stock": null,
            "nombre": "Neceser · N01",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/mujer/neceser/sp-m-acces-n01.jpg"
          },
          {
            "codigo": "SP-M-ACCES-N02",
            "stock": null,
            "nombre": "Neceser · N02",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/mujer/neceser/sp-m-acces-n02.jpg"
          },
          {
            "codigo": "SP-M-ACCES-N03",
            "stock": null,
            "nombre": "Neceser · N03",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/mujer/neceser/sp-m-acces-n03.jpg"
          },
          {
            "codigo": "SP-M-NECC-N02",
            "stock": null,
            "nombre": "Neceser · N02",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24000,
            "img": "fotos/mujer/neceser/sp-m-necc-n02.jpg"
          },
          {
            "codigo": "SP-M-NECC-N05",
            "stock": null,
            "nombre": "Neceser · N05",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24000,
            "img": "fotos/mujer/neceser/sp-m-necc-n05.jpg"
          },
          {
            "codigo": "SP-M-NECC-N06",
            "stock": null,
            "nombre": "Neceser · N06",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24000,
            "img": "fotos/mujer/neceser/sp-m-necc-n06.jpg"
          },
          {
            "codigo": "SP-M-NECC-N07",
            "stock": null,
            "nombre": "Neceser · N07",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24000,
            "img": "fotos/mujer/neceser/sp-m-necc-n07.jpg"
          },
          {
            "codigo": "SP-M-NECC-N08",
            "stock": null,
            "nombre": "Neceser · N08",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24000,
            "img": "fotos/mujer/neceser/sp-m-necc-n08.jpg"
          },
          {
            "codigo": "SP-M-NECC-N09",
            "stock": null,
            "nombre": "Neceser · N09",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24000,
            "img": "fotos/mujer/neceser/sp-m-necc-n09.jpg"
          },
          {
            "codigo": "SP-M-NECC-N10",
            "stock": null,
            "nombre": "Neceser · N10",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24000,
            "img": "fotos/mujer/neceser/sp-m-necc-n10.jpg"
          }
        ]
      },
      {
        "id": "mujer-panuelos",
        "nombre": "Pañuelos",
        "productos": [
          {
            "codigo": "SP-M-ACCES-P01",
            "stock": null,
            "nombre": "Pañuelo · P01",
            "desc": "Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 22000,
            "img": "fotos/mujer/panuelos/sp-m-acces-p01.jpg"
          },
          {
            "codigo": "SP-M-ACCES-P02",
            "stock": null,
            "nombre": "Pañuelo · P02",
            "desc": "Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/panuelos/sp-m-acces-p02.jpg"
          },
          {
            "codigo": "SP-M-ACCES-P03",
            "stock": null,
            "nombre": "Pañuelo · P03",
            "desc": "Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 11500,
            "img": "fotos/mujer/panuelos/sp-m-acces-p03.jpg"
          },
          {
            "codigo": "SP-M-ACCES-P04",
            "stock": null,
            "nombre": "Pañuelo · P04",
            "desc": "Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 22000,
            "img": "fotos/mujer/panuelos/sp-m-acces-p04.jpg"
          },
          {
            "codigo": "SP-M-ACCES-P05",
            "stock": null,
            "nombre": "Pañuelo · P05",
            "desc": "Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 22000,
            "img": "fotos/mujer/panuelos/sp-m-acces-p05.jpg"
          }
        ]
      },
      {
        "id": "mujer-pilusos",
        "nombre": "Pilusos",
        "productos": [
          {
            "codigo": "SP-M-PILU-01",
            "stock": null,
            "nombre": "Piluso Hood",
            "desc": "Piluso de tela. Talle único.",
            "precio": 24500,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/mujer/pilusos/sp-m-pilu-01-1797897886503.jpg"
          },
          {
            "codigo": "SP-M-PILU-02",
            "stock": null,
            "nombre": "Piluso Bali",
            "desc": "Muy práctico.",
            "precio": 21400,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/mujer/pilusos/sp-m-pilu-02-1797897958750.jpg",
            "material": "Impermeable"
          },
          {
            "codigo": "SP-M-PILU-03",
            "stock": null,
            "nombre": "Piluso Hood",
            "desc": "Canchero y a la moda.",
            "precio": 24500,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/mujer/pilusos/sp-m-pilu-03-1797898096884.jpg",
            "material": "Beige"
          },
          {
            "codigo": "SP-M-PILU-04",
            "stock": null,
            "nombre": "Sombrero australiano",
            "desc": "Canchero.",
            "precio": 24500,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/mujer/pilusos/sp-m-pilu-04-1797898251024.jpg",
            "material": "Negro de tela"
          },
          {
            "codigo": "SP-M-PILU-05",
            "stock": null,
            "nombre": "Sombrero australiano",
            "desc": "De tela. Canchero y práctico para lavar.",
            "precio": 24500,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/mujer/pilusos/sp-m-pilu-05-1797898343848.jpg",
            "material": "Beige"
          },
          {
            "codigo": "SP-M-PILU-06",
            "stock": null,
            "nombre": "Piluso Hood",
            "desc": "De tela. Fácil de lavar.",
            "precio": 23900,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/mujer/pilusos/sp-m-pilu-06-1797898444442.jpg",
            "material": "Gris"
          },
          {
            "codigo": "SP-M-PILU-07",
            "stock": null,
            "nombre": "Sombrero australiano",
            "desc": "Tela lavable.",
            "precio": 24500,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/mujer/pilusos/sp-m-pilu-07-1797898524418.jpg",
            "material": "Verde militar"
          }
        ]
      },
      {
        "id": "mujer-playeros",
        "nombre": "Playeros",
        "productos": [
          {
            "codigo": "SP-M-PLAY01",
            "stock": null,
            "nombre": "Playero · PLAY01",
            "desc": "Playero. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 58000,
            "img": "fotos/mujer/playeros/sp-m-play01.jpg"
          },
          {
            "codigo": "SP-M-PLAY02",
            "stock": null,
            "nombre": "Playero · PLAY02",
            "desc": "Playero. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 58000,
            "img": "fotos/mujer/playeros/sp-m-play02.jpg"
          },
          {
            "codigo": "SP-M-PLAY03",
            "stock": null,
            "nombre": "Playero · PLAY03",
            "desc": "Playero. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 58000,
            "img": "fotos/mujer/playeros/sp-m-play03.jpg"
          },
          {
            "codigo": "SP-M-PLAY04",
            "stock": null,
            "nombre": "Playero · PLAY04",
            "desc": "Playero. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 58000,
            "img": "fotos/mujer/playeros/sp-m-play04.jpg"
          },
          {
            "codigo": "SP-M-PLAY05",
            "stock": null,
            "nombre": "Playero · PLAY05",
            "desc": "Playero. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 58000,
            "img": "fotos/mujer/playeros/sp-m-play05.jpg"
          }
        ]
      },
      {
        "id": "mujer-portatutti",
        "nombre": "Portatutti",
        "productos": [
          {
            "codigo": "SP-M-ACCES-PORTA02",
            "stock": null,
            "nombre": "Portatutti · PORTA02",
            "desc": "Portatutti. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/mujer/portatutti/sp-m-acces-porta02.jpg"
          },
          {
            "codigo": "SP-M-ACCES-PORTAT03",
            "stock": null,
            "nombre": "Portatutti · PORTAT03",
            "desc": "Portatutti. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/mujer/portatutti/sp-m-acces-portat03.jpg"
          }
        ]
      },
      {
        "id": "mujer-pulseras",
        "nombre": "Pulseras",
        "productos": [
          {
            "codigo": "SP-M-PULS-08",
            "stock": null,
            "nombre": "Pulsera 08",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-08.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-09",
            "stock": null,
            "nombre": "Pulsera 09",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28000,
            "img": "fotos/mujer/pulseras/sp-m-puls-09.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-10",
            "stock": null,
            "nombre": "Pulsera 10",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28000,
            "img": "fotos/mujer/pulseras/sp-m-puls-10.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-11",
            "stock": null,
            "nombre": "Pulsera 11",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 25500,
            "img": "fotos/mujer/pulseras/sp-m-puls-11.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P01",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P01",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 27000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p01.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P02",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P02",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 35000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p02.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P03",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P03",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p03.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P04",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P04",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p04.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P05",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P05",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p05.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P06",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P06",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p06.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P07",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P07",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p07.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P08",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P08",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p08.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P09",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P09",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p09.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P10",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P10",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p10.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P11",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P11",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p11.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P12",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P12",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p12.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P13",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P13",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p13.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P14",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P14",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 32000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p14.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P15",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P15",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 69500,
            "img": "fotos/mujer/pulseras/sp-m-puls-p15.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P16",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P16",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 78500,
            "img": "fotos/mujer/pulseras/sp-m-puls-p16.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P17",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P17",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 18000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p17.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P18",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P18",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28500,
            "img": "fotos/mujer/pulseras/sp-m-puls-p18.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P19",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P19",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 68900,
            "img": "fotos/mujer/pulseras/sp-m-puls-p19.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P20",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P20",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 72500,
            "img": "fotos/mujer/pulseras/sp-m-puls-p20.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P21",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P21",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 18000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p21.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P23",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P23",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 52500,
            "img": "fotos/mujer/pulseras/sp-m-puls-p23.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P24",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P24",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 62000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p24.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-P25",
            "stock": null,
            "nombre": "Pulsera de plata 925 · P25",
            "desc": "Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 25000,
            "img": "fotos/mujer/pulseras/sp-m-puls-p25.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-PULS-AB01",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB01",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab01.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB02",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB02",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab02.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB03",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB03",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab03.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB04",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB04",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab04.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB05",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB05",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab05.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB06",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB06",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab06.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB08",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB08",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab08.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB09",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB09",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab09.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB10",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB10",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19800,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab10.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB11",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB11",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab11.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB12",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB12",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab12.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB13",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB13",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab13.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB14",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB14",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 17900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab14.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB015",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB015",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab015.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB016",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB016",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab016.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB017",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB017",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13900,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab017.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB18",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB18",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab18.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB19",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB19",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab19.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB20",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB20",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab20.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB21",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB21",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab21.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-AB22",
            "stock": null,
            "nombre": "Pulsera de acero blanco · AB22",
            "desc": "Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 13500,
            "img": "fotos/mujer/pulseras/sp-m-puls-ab22.jpg",
            "material": "Acero blanco"
          },
          {
            "codigo": "SP-M-PULS-01",
            "stock": null,
            "nombre": "Pulsera",
            "desc": "Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 4800,
            "img": "fotos/mujer/pulseras/sp-m-puls-01.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-PULS-02",
            "stock": null,
            "nombre": "Pulsera ola",
            "desc": "Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 4500,
            "img": "fotos/mujer/pulseras/sp-m-puls-02.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-PULS-03",
            "stock": null,
            "nombre": "Pulsera",
            "desc": "Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 4000,
            "img": "fotos/mujer/pulseras/sp-m-puls-03.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-PULS-04",
            "stock": null,
            "nombre": "Pulsera",
            "desc": "Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 9600,
            "img": "fotos/mujer/pulseras/sp-m-puls-04.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-PULS-05",
            "stock": null,
            "nombre": "Pulsera simple",
            "desc": "Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 3800,
            "img": "fotos/mujer/pulseras/sp-m-puls-05.jpg",
            "material": "Acero quirúrgico"
          },
          {
            "codigo": "SP-M-PULS-06",
            "stock": null,
            "nombre": "Pulseras corona",
            "desc": "Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 4300,
            "img": "fotos/mujer/pulseras/sp-m-puls-06.jpg",
            "material": "Acero quirúrgico"
          }
        ]
      },
      {
        "id": "mujer-ruanas",
        "nombre": "Ruanas",
        "productos": [
          {
            "codigo": "SP-M-R01",
            "stock": null,
            "nombre": "Ruana · R01",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r01.jpg"
          },
          {
            "codigo": "SP-M-R02",
            "stock": null,
            "nombre": "Ruana · R02",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r02.jpg"
          },
          {
            "codigo": "SP-M-R03",
            "stock": null,
            "nombre": "Ruana · R03",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r03.jpg"
          },
          {
            "codigo": "SP-M-R04",
            "stock": null,
            "nombre": "Ruana · R04",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r04.jpg"
          },
          {
            "codigo": "SP-M-R05",
            "stock": null,
            "nombre": "Ruana · R05",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r05.jpg"
          },
          {
            "codigo": "SP-M-R06",
            "stock": null,
            "nombre": "Ruana · R06",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r06.jpg"
          },
          {
            "codigo": "SP-M-R07",
            "stock": null,
            "nombre": "Ruana · R07",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r07.jpg"
          },
          {
            "codigo": "SP-M-R08",
            "stock": null,
            "nombre": "Ruana · R08",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r08.jpg"
          },
          {
            "codigo": "SP-M-R09",
            "stock": null,
            "nombre": "Ruana · R09",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r09.jpg"
          },
          {
            "codigo": "SP-M-R10",
            "stock": null,
            "nombre": "Ruana · R10",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r10.jpg"
          },
          {
            "codigo": "SP-M-R11",
            "stock": null,
            "nombre": "Ruana · R11",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r11.jpg"
          },
          {
            "codigo": "SP-M-R12",
            "stock": null,
            "nombre": "Ruana · R12",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r12.jpg"
          },
          {
            "codigo": "SP-M-R13",
            "stock": null,
            "nombre": "Ruana · R13",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r13.jpg"
          },
          {
            "codigo": "SP-M-R14",
            "stock": null,
            "nombre": "Ruana · R14",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r14.jpg"
          },
          {
            "codigo": "SP-M-R15",
            "stock": null,
            "nombre": "Ruana · R15",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r15.jpg"
          },
          {
            "codigo": "SP-M-R16",
            "stock": null,
            "nombre": "Ruana · R16",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r16.jpg"
          },
          {
            "codigo": "SP-M-R17",
            "stock": null,
            "nombre": "Ruana · R17",
            "desc": "Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 20000,
            "img": "fotos/mujer/ruanas/sp-m-r17.jpg"
          }
        ]
      },
      {
        "id": "mujer-tobilleras",
        "nombre": "Tobilleras",
        "productos": [
          {
            "codigo": "SP-M-TOB-T01",
            "stock": null,
            "nombre": "Tobillera de plata 925 · T01",
            "desc": "Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 9500,
            "img": "fotos/mujer/tobilleras/sp-m-tob-t01.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-TOB-T02",
            "stock": null,
            "nombre": "Tobillera de plata 925 · T02",
            "desc": "Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/mujer/tobilleras/sp-m-tob-t02.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-TOB-T03",
            "stock": null,
            "nombre": "Tobillera de plata 925 · T03",
            "desc": "Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 38500,
            "img": "fotos/mujer/tobilleras/sp-m-tob-t03.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-TOB-T04",
            "stock": null,
            "nombre": "Tobillera de plata 925 · T04",
            "desc": "Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 38500,
            "img": "fotos/mujer/tobilleras/sp-m-tob-t04.jpg",
            "material": "Plata 925"
          },
          {
            "codigo": "SP-M-TOB-T05",
            "stock": null,
            "nombre": "Tobillera de plata 925 · T05",
            "desc": "Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15500,
            "img": "fotos/mujer/tobilleras/sp-m-tob-t05.jpg",
            "material": "Plata 925"
          }
        ]
      }
    ]
  },
  {
    "id": "hombre",
    "nombre": "Hombre",
    "bajada": "Accesorios prácticos y con estilo para el día a día",
    "subcategorias": [
      {
        "id": "hombre-bandoleras",
        "nombre": "Bandoleras",
        "productos": [
          {
            "codigo": "SP-H-BAND-01",
            "stock": null,
            "nombre": "Bandolera negra",
            "desc": "Bandolera. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/bandoleras/sp-h-band-01.jpg"
          },
          {
            "codigo": "SP-H-BAND-02",
            "stock": null,
            "nombre": "Morral Kenia",
            "desc": "Bandolera. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28500,
            "img": "fotos/hombre/bandoleras/sp-h-band-02.jpg"
          },
          {
            "codigo": "SP-H-BAND-03",
            "stock": null,
            "nombre": "Morral Kenia",
            "desc": "Bandolera. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28500,
            "img": "fotos/hombre/bandoleras/sp-h-band-03.jpg"
          },
          {
            "codigo": "SP-H-BAND-04",
            "stock": 0,
            "nombre": "Bandolera morral",
            "desc": "Bandolera. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 25000,
            "img": "fotos/hombre/bandoleras/sp-h-band-04.jpg"
          },
          {
            "codigo": "SP-H-BAND-05",
            "stock": null,
            "nombre": "Morral negro y verde militar",
            "desc": "Con tira regulable.",
            "precio": 25400,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/bandoleras/sp-h-band-05-17979500311710.jpg",
            "material": "Impermeable"
          }
        ]
      },
      {
        "id": "hombre-billeteras",
        "nombre": "Billeteras",
        "productos": [
          {
            "codigo": "SP-H-BILL-01",
            "stock": null,
            "nombre": "Billetera Head",
            "desc": "Negra",
            "precio": 19200,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/billeteras/sp-h-bill-01-17979504186431.jpg",
            "material": "Eco cuero"
          },
          {
            "codigo": "SP-H-BILL-02",
            "stock": null,
            "nombre": "Billetera negra",
            "desc": "Negra con detalle en naranja y cierre",
            "precio": 19200,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/billeteras/sp-h-bill-02-17979504628142.jpg",
            "material": "Eco cuero"
          },
          {
            "codigo": "SP-H-BILL-03",
            "stock": null,
            "nombre": "Billetera",
            "desc": "Con cierre",
            "precio": 17900,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/billeteras/sp-h-bill-03-17979505056683.jpg",
            "material": "Eco cuero"
          },
          {
            "codigo": "SP-H-BILL-04",
            "stock": null,
            "nombre": "Billetera everlast",
            "desc": "Negra lisa",
            "precio": 19600,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/billeteras/sp-h-bill-04-17979505525484.jpg",
            "material": "Negra"
          },
          {
            "codigo": "SP-H-BILL-05",
            "stock": null,
            "nombre": "Billetera Head",
            "desc": "Negra lisa",
            "precio": 19500,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/billeteras/sp-h-bill-05-17979505956545.jpg",
            "material": "Negra eco cuero"
          }
        ]
      },
      {
        "id": "hombre-gorras",
        "nombre": "Gorras",
        "productos": [
          {
            "codigo": "SP-H-GORR-01",
            "stock": null,
            "nombre": "Gorra circulo",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/gorras/sp-h-gorr-01.jpg"
          },
          {
            "codigo": "SP-H-GORR-02",
            "stock": null,
            "nombre": "Gorra hood gris",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/hombre/gorras/sp-h-gorr-02.jpg"
          },
          {
            "codigo": "SP-H-GORR-03",
            "stock": null,
            "nombre": "Gorra hood",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/hombre/gorras/sp-h-gorr-03.jpg"
          },
          {
            "codigo": "SP-H-GORR-04",
            "stock": null,
            "nombre": "Gorra negra con blanca",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/gorras/sp-h-gorr-04.jpg"
          },
          {
            "codigo": "SP-H-GORR-05",
            "stock": null,
            "nombre": "Gorra negra",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/gorras/sp-h-gorr-05.jpg"
          },
          {
            "codigo": "SP-H-GORR-06",
            "stock": null,
            "nombre": "Gorra con rojo",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/gorras/sp-h-gorr-06.jpg"
          },
          {
            "codigo": "SP-H-GORR-07",
            "stock": null,
            "nombre": "Gorra 07",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/hombre/gorras/sp-h-gorr-07.jpg"
          },
          {
            "codigo": "SP-H-GORR-08",
            "stock": null,
            "nombre": "Gorra 08",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/hombre/gorras/sp-h-gorr-08.jpg"
          },
          {
            "codigo": "SP-H-GORR-09",
            "stock": null,
            "nombre": "Gorra 09",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/gorras/sp-h-gorr-09.jpg"
          },
          {
            "codigo": "SP-H-GORR-10",
            "stock": null,
            "nombre": "Gorra 10",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/gorras/sp-h-gorr-10.jpg"
          },
          {
            "codigo": "SP-H-GORR-11",
            "stock": null,
            "nombre": "Gorra 11",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/gorras/sp-h-gorr-11.jpg"
          },
          {
            "codigo": "SP-H-GORR-12",
            "stock": null,
            "nombre": "Gorra 12",
            "desc": "Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/gorras/sp-h-gorr-12.jpg"
          }
        ]
      },
      {
        "id": "hombre-neceser",
        "nombre": "Neceser",
        "productos": [
          {
            "codigo": "SP-H-NECE-01",
            "stock": 0,
            "nombre": "Neceser 01",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 26000,
            "img": "fotos/hombre/neceser/sp-h-nece-01.jpg"
          },
          {
            "codigo": "SP-H-NECE-03",
            "stock": null,
            "nombre": "Neceser TRIP",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28900,
            "img": "fotos/hombre/neceser/sp-h-nece-03.jpg"
          },
          {
            "codigo": "SP-H-NECE-04",
            "stock": null,
            "nombre": "Neceser TRIP NUEVO",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 28900,
            "img": "fotos/hombre/neceser/sp-h-nece-04.jpg"
          },
          {
            "codigo": "SP-H-NECE-05",
            "stock": null,
            "nombre": "Neceser duo",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 27000,
            "img": "fotos/hombre/neceser/sp-h-nece-05.jpg"
          },
          {
            "codigo": "SP-H-NECE-06",
            "stock": null,
            "nombre": "Neceser XL",
            "desc": "Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 29200,
            "img": "fotos/hombre/neceser/sp-h-nece-06.jpg"
          },
          {
            "codigo": "SP-H-NECE-07",
            "stock": null,
            "nombre": "Neceser",
            "desc": "Con cierre",
            "precio": 27800,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/neceser/sp-h-nece-07-17979503329260.jpg",
            "material": "Eco cuero"
          }
        ]
      },
      {
        "id": "hombre-pilusos",
        "nombre": "Pilusos",
        "productos": [
          {
            "codigo": "SP-H-PILU-01",
            "stock": null,
            "nombre": "Piluso",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/pilusos/sp-h-pilu-01.jpg"
          },
          {
            "codigo": "SP-H-PILU-02",
            "stock": null,
            "nombre": "Sombrero Australiano",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24500,
            "img": "fotos/hombre/pilusos/sp-h-pilu-02.jpg"
          },
          {
            "codigo": "SP-H-PILU-03",
            "stock": null,
            "nombre": "Sombrero australiano",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24500,
            "img": "fotos/hombre/pilusos/sp-h-pilu-03.jpg"
          },
          {
            "codigo": "SP-H-PILU-04",
            "stock": null,
            "nombre": "Piluso bali impermeable",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 21500,
            "img": "fotos/hombre/pilusos/sp-h-pilu-04.jpg"
          },
          {
            "codigo": "SP-H-PILU-05",
            "stock": null,
            "nombre": "Piluso bali beige",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 21500,
            "img": "fotos/hombre/pilusos/sp-h-pilu-05.jpg"
          },
          {
            "codigo": "SP-H-PILU-06",
            "stock": null,
            "nombre": "Piluso bali negro",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 21500,
            "img": "fotos/hombre/pilusos/sp-h-pilu-06.jpg"
          },
          {
            "codigo": "SP-H-PILU-07",
            "stock": null,
            "nombre": "Sombrero australiano beige",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24500,
            "img": "fotos/hombre/pilusos/sp-h-pilu-07.jpg"
          },
          {
            "codigo": "SP-H-PILU-08",
            "stock": null,
            "nombre": "Sombrero australiano negro",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24500,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/pilusos/sp-h-pilu-08-1797899455817.jpg"
          },
          {
            "codigo": "SP-H-PILU-09",
            "stock": null,
            "nombre": "Sombrero australiano",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24500,
            "img": "fotos/hombre/pilusos/sp-h-pilu-09.jpg"
          },
          {
            "codigo": "SP-H-PILU-10",
            "stock": null,
            "nombre": "Piluso 10",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24500,
            "img": "fotos/hombre/pilusos/sp-h-pilu-10.jpg"
          },
          {
            "codigo": "SP-H-PILU-11",
            "stock": null,
            "nombre": "Piluso 11",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/pilusos/sp-h-pilu-11.jpg"
          },
          {
            "codigo": "SP-H-PILU-12",
            "stock": null,
            "nombre": "Piluso 12",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/pilusos/sp-h-pilu-12.jpg"
          },
          {
            "codigo": "SP-H-PILU-13",
            "stock": null,
            "nombre": "Sombrero australiano verde militar",
            "desc": "Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24500,
            "img": "fotos/hombre/pilusos/sp-h-pilu-13.jpg"
          }
        ]
      },
      {
        "id": "hombre-pulseras",
        "nombre": "Pulseras",
        "productos": [
          {
            "codigo": "SP-M-PULS-07",
            "stock": null,
            "nombre": "Pulseras hombre",
            "desc": "Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 4000,
            "img": "fotos/mujer/pulseras/sp-m-puls-07.jpg",
            "material": "Acero quirúrgico"
          }
        ]
      },
      {
        "id": "hombre-rinoneras",
        "nombre": "Riñoneras",
        "productos": [
          {
            "codigo": "SP-H-RINO-01",
            "stock": null,
            "nombre": "Riñonera",
            "desc": "Riñonera. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 27000,
            "img": "fotos/hombre/rinoneras/sp-h-rino-01.jpg"
          },
          {
            "codigo": "SP-H-RINO-02",
            "stock": null,
            "nombre": "Riñonera",
            "desc": "Riñonera. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 24500,
            "img": "fotos/hombre/rinoneras/sp-h-rino-02.jpg"
          },
          {
            "codigo": "SP-H-RINO-03",
            "stock": null,
            "nombre": "Riñonera",
            "desc": "Riñonera. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/hombre/rinoneras/sp-h-rino-03.jpg"
          },
          {
            "codigo": "SP-M-M46-B",
            "stock": null,
            "nombre": "Riñonera · M46",
            "desc": "Riñonera. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 45000,
            "img": "fotos/hombre/rinoneras/sp-m-m46-b.jpg"
          },
          {
            "codigo": "SP-H-RINO-04",
            "stock": null,
            "nombre": "Riñonera negra",
            "desc": "Canchera",
            "precio": 27500,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/rinoneras/sp-h-rino-04-1797899606900.jpg",
            "material": "Tela"
          },
          {
            "codigo": "SP-H-RINO-05",
            "stock": null,
            "nombre": "Riñonera negra",
            "desc": "Práctica y regulable",
            "precio": 28500,
            "img": "https://kmtfyvrgtkrprbbfvwpw.supabase.co/storage/v1/object/public/productos/hombre/rinoneras/sp-h-rino-05-1797899699787.jpg",
            "material": "Eco cuero"
          }
        ]
      }
    ]
  },
  {
    "id": "unisex",
    "nombre": "Unisex",
    "bajada": "Para vos, para tu pareja, para quien quieras",
    "subcategorias": [
      {
        "id": "unisex-anillos-personalizados",
        "nombre": "Anillos personalizados",
        "productos": [
          {
            "codigo": "SP-M-APERS01",
            "stock": null,
            "nombre": "Anillo personalizado · APERS01",
            "desc": "Anillo personalizado. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 117500,
            "img": "fotos/unisex/anillos-personalizados/sp-m-apers01.jpg"
          },
          {
            "codigo": "SP-M-APERS02",
            "stock": null,
            "nombre": "Anillo personalizado · APERS02",
            "desc": "Anillo personalizado. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/anillos-personalizados/sp-m-apers02.jpg"
          },
          {
            "codigo": "SP-UPERSONAL",
            "stock": null,
            "nombre": "Anillo personalizado · UPERSONAL",
            "desc": "Anillo personalizado. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/anillos-personalizados/sp-upersonal.jpg"
          }
        ]
      },
      {
        "id": "unisex-cadenas-con-iniciales",
        "nombre": "Cadenas con iniciales",
        "productos": [
          {
            "codigo": "SP-U-CAD-01",
            "stock": null,
            "nombre": "Cadena con iniciales · 01",
            "desc": "Cadena con iniciales. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/cadenas-con-iniciales/sp-u-cad-01.jpg"
          },
          {
            "codigo": "SP-U-CAD-02",
            "stock": null,
            "nombre": "Cadena con iniciales · 02",
            "desc": "Cadena con iniciales. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/cadenas-con-iniciales/sp-u-cad-02.jpg"
          },
          {
            "codigo": "SP-U-CAD-03",
            "stock": null,
            "nombre": "Cadena con iniciales · 03",
            "desc": "Cadena con iniciales. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/cadenas-con-iniciales/sp-u-cad-03.jpg"
          },
          {
            "codigo": "SP-U-CAD-04",
            "stock": null,
            "nombre": "Cadena con iniciales · 04",
            "desc": "Cadena con iniciales. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 38900,
            "img": "fotos/unisex/cadenas-con-iniciales/sp-u-cad-04.jpg"
          }
        ]
      },
      {
        "id": "unisex-lapiceras-personalizadas",
        "nombre": "Lapiceras personalizadas",
        "productos": [
          {
            "codigo": "SP-U-LAP-01",
            "stock": null,
            "nombre": "Lapicera personalizada · 01",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 39500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-01.jpg"
          },
          {
            "codigo": "SP-U-LAP-02",
            "stock": null,
            "nombre": "Lapicera personalizada · 02",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 48600,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-02.jpg"
          },
          {
            "codigo": "SP-U-LAP-03",
            "stock": null,
            "nombre": "Lapicera personalizada · 03",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 48600,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-03.jpg"
          },
          {
            "codigo": "SP-U-LAP-04",
            "stock": null,
            "nombre": "Lapicera personalizada · 04",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-04.jpg"
          },
          {
            "codigo": "SP-U-LAP-05",
            "stock": null,
            "nombre": "Lapicera personalizada · 05",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-05.jpg"
          },
          {
            "codigo": "SP-U-LAP-06",
            "stock": null,
            "nombre": "Lapicera personalizada · 06",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 15500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-06.jpg"
          },
          {
            "codigo": "SP-U-LAP-07",
            "stock": null,
            "nombre": "Lapicera personalizada · 07",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-07.jpg"
          },
          {
            "codigo": "SP-U-LAP-08",
            "stock": null,
            "nombre": "Lapicera personalizada · 08",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 29500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-08.jpg"
          },
          {
            "codigo": "SP-U-LAP-09",
            "stock": null,
            "nombre": "Lapicera personalizada · 09",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 29500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-09.jpg"
          },
          {
            "codigo": "SP-U-LAP-10",
            "stock": null,
            "nombre": "Lapicera personalizada · 10",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 39500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-10.jpg"
          },
          {
            "codigo": "SP-U-LAP-11",
            "stock": null,
            "nombre": "Lapicera personalizada · 11",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-11.jpg"
          },
          {
            "codigo": "SP-U-LAP-12",
            "stock": null,
            "nombre": "Lapicera personalizada · 12",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 29500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-12.jpg"
          },
          {
            "codigo": "SP-U-LAP-13",
            "stock": null,
            "nombre": "Lapicera personalizada · 13",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 19500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-13.jpg"
          },
          {
            "codigo": "SP-U-LAP-14",
            "stock": null,
            "nombre": "Lapicera personalizada · 14",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 39500,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-14.jpg"
          },
          {
            "codigo": "SP-U-LAP-15",
            "stock": null,
            "nombre": "Lapicera personalizada · 15",
            "desc": "Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/lapiceras-personalizadas/sp-u-lap-15.jpg"
          }
        ]
      },
      {
        "id": "unisex-materos-hirus",
        "nombre": "Materos hirus",
        "productos": [
          {
            "codigo": "SP-U-MATERO-T01",
            "stock": null,
            "nombre": "Matero hirus · T01",
            "desc": "Matero hirus. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 78000,
            "img": "fotos/unisex/materos-hirus/sp-u-matero-t01.jpg"
          },
          {
            "codigo": "SP-U-MATERO-T02",
            "stock": null,
            "nombre": "Matero hirus · T02",
            "desc": "Matero hirus. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 78000,
            "img": "fotos/unisex/materos-hirus/sp-u-matero-t02.jpg"
          },
          {
            "codigo": "SP-U-MATERO-T03",
            "stock": null,
            "nombre": "Matero hirus · T03",
            "desc": "Matero hirus. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 78000,
            "img": "fotos/unisex/materos-hirus/sp-u-matero-t03.jpg"
          }
        ]
      },
      {
        "id": "unisex-porta-notebook",
        "nombre": "Porta notebook",
        "productos": [
          {
            "codigo": "SP-U-PORT-01",
            "stock": null,
            "nombre": "Porta notebook 01",
            "desc": "Porta notebook. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 55200,
            "img": "fotos/unisex/porta-notebook/sp-u-port-01.jpg"
          },
          {
            "codigo": "SP-U-PORT-02",
            "stock": null,
            "nombre": "Porta notebook 02",
            "desc": "Porta notebook. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 55200,
            "img": "fotos/unisex/porta-notebook/sp-u-port-02.jpg"
          },
          {
            "codigo": "SP-U-PORT-03",
            "stock": null,
            "nombre": "Porta notebook 03",
            "desc": "Porta notebook. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": 55200,
            "img": "fotos/unisex/porta-notebook/sp-u-port-03.jpg"
          }
        ]
      },
      {
        "id": "unisex-pulseras-personalizadas",
        "nombre": "Pulseras personalizadas",
        "productos": [
          {
            "codigo": "SP-U-PULS-01",
            "stock": null,
            "nombre": "Pulsera personalizada dijes patitas de perro",
            "desc": "Pulsera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/pulseras-personalizadas/sp-u-puls-01.jpg"
          },
          {
            "codigo": "SP-U-PULS-02",
            "stock": null,
            "nombre": "Pulsera personalizada 02",
            "desc": "Pulsera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/pulseras-personalizadas/sp-u-puls-02.jpg"
          },
          {
            "codigo": "SP-U-PULS-03",
            "stock": null,
            "nombre": "Pulsera personalizada 03",
            "desc": "Pulsera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/pulseras-personalizadas/sp-u-puls-03.jpg"
          },
          {
            "codigo": "SP-U-PULS-04",
            "stock": null,
            "nombre": "Pulsera bebé con detalle en oro",
            "desc": "Pulsera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.",
            "precio": null,
            "img": "fotos/unisex/pulseras-personalizadas/sp-u-puls-04.jpg"
          }
        ]
      }
    ]
  }
];
