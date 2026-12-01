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
    url: "",      // ej: "https://abcdefgh.supabase.co"
    anonKey: ""   // ej: "sb_publishable_..." o "eyJhbGciOi..."
  },

  // Si lo dejás vacío, la web dice que la dirección se pasa por WhatsApp.
  direccion: "",
  horarios: "Coordinamos el día y horario de tu visita por WhatsApp.", // ej: "Lun a sáb de 10 a 20 h"
  instagram: "", // ej: "https://instagram.com/spjoyas"

  logo: "https://plain-enam-prod-public.komododecks.com/202611/30/KNz8MSEQAXObA18PxxT6/image.jpg",

  // Oferta principal (sección ✦ 07)
  oferta: {
    nombre: "Combo Regalo Resuelto",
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

/* Imágenes genéricas de ejemplo (Unsplash). Reemplazalas por fotos propias.
   Si un producto tiene img: null, se muestra un placeholder de marca. */
const u = id => `https://images.unsplash.com/photo-${id}?w=700&h=700&fit=crop&q=80`;

const IMG = {
  logo: CONFIG.logo,
  neceserHombre: "https://plain-enam-prod-public.komododecks.com/202611/30/K6khpyEXBiQo8fZ6CBMd/image.jpg",
  neceserMujer:  "https://plain-enam-prod-public.komododecks.com/202611/30/IOPskvf7CTxX4i5T7xAQ/image.jpg",
  anillos:       "https://plain-enam-prod-public.komododecks.com/202611/30/ZW2UJIup9RvI7ARe3bNH/image.jpg",
  sombreros:     "https://plain-enam-prod-public.komododecks.com/202611/30/Gh91nvx0ituVDT4DdKEH/image.jpg",
  cadenitas:     "https://plain-enam-prod-public.komododecks.com/202611/30/eplgsNHceI83wYeLqBSf/image.jpg",
  pulseras:      "https://plain-enam-prod-public.komododecks.com/202611/30/9fRCOCdCjm1oOcAcbnKO/image.jpg",
  cartera:       "https://plain-enam-prod-public.komododecks.com/202611/30/wRwsADWsih5OZhn5Wgna/image.jpg"
};

/* Estructura: Línea → Subcategoría → Productos (variantes).
   Cada producto: codigo, stock (unidades disponibles; 0 = sin stock), nombre, desc,
   precio (en pesos), img, tag (opcional),
   grabado (opcional: true suma "Texto a grabar" al mensaje de WhatsApp). */
const CATALOGO = [
  {
    id: "mujer",
    nombre: "Mujer",
    bajada: "Bijouterie, carteras, bolsos y abrigos para armar tu look",
    subcategorias: [
      { id: "aros", nombre: "Aros", productos: [
        { codigo: "MU-ARO-01", stock: 6, nombre: "Argollas Luna", desc: "Argollas medianas de terminación dorada. Van con jean y remera y también con un vestido de noche.", precio: 9900, img: u("1617038220319-276d3cfab638"), tag: "Tendencia" },
        { codigo: "MU-ARO-02", stock: 3, nombre: "Abridores Brillo", desc: "Abridores pequeños con punto de luz. Discretos, cómodos y para usar todos los días sin pensarlo.", precio: 6500, img: u("1630019852942-f89202989a59") },
        { codigo: "MU-ARO-03", stock: 8, nombre: "Colgantes Noche", desc: "Aros largos con piedras de color y caída en movimiento. Le dan protagonismo al rostro en salidas y eventos.", precio: 12500, img: u("1535632066927-ab7c9ab60908"), tag: "Ideal regalo" }
      ]},
      { id: "pulseras", nombre: "Pulseras", productos: [
        { codigo: "MU-PUL-01", stock: 2, nombre: "Set Capas x3", desc: "Tres pulseras pensadas para usar juntas. El efecto de capas que ves en redes, ya combinado por vos.", precio: 14900, img: IMG.pulseras, tag: "Tendencia" },
        { codigo: "MU-PUL-02", stock: 5, nombre: "Esclava Clásica", desc: "Esclava rígida de línea limpia. Sola es elegante; con reloj o con otras pulseras, suma carácter.", precio: 11500, img: u("1611591437281-460bfbe1220a") },
        { codigo: "MU-PUL-03", stock: 12, nombre: "Pulsera Dijes", desc: "Cadena fina con dijes. Un detalle con significado, perfecto para regalar en un cumpleaños.", precio: 9800, img: u("1596944924616-7b38e7cfac36"), tag: "Ideal regalo" }
      ]},
      { id: "cadenitas", nombre: "Cadenitas", productos: [
        { codigo: "MU-CAD-01", stock: 1, nombre: "Cadenita Inicial", desc: "Cadena fina con la inicial que elijas. El regalo personal que nunca falla.", precio: 12900, img: IMG.cadenitas, tag: "Ideal regalo" },
        { codigo: "MU-CAD-02", stock: 4, nombre: "Cadenita Corazón", desc: "Dije de corazón sobre cadena delicada. Para el día a día o para decir 'te quiero' sin palabras.", precio: 10500, img: u("1599643478518-a784e5dc4c8f") },
        { codigo: "MU-CAD-03", stock: 7, nombre: "Doble Capa", desc: "Dos cadenas de largos distintos, ya pensadas para usar juntas. Llenan un escote al instante.", precio: 15900, img: u("1590548784585-643d2b9f2925"), tag: "Tendencia" }
      ]},
      { id: "neceser-m", nombre: "Neceser", productos: [
        { codigo: "MU-NEC-01", stock: 10, nombre: "Neceser Bloom", desc: "Neceser amplio con cierre, para maquillaje y cuidado personal. Ordena la cartera y el bolso de viaje.", precio: 16900, img: IMG.neceserMujer, tag: "Nuevo" },
        { codigo: "MU-NEC-02", stock: 6, nombre: "Neceser Viajero", desc: "Formato grande con divisiones internas. Todo lo del baño en un solo lugar, sin derrames en la valija.", precio: 21500, img: u("1596462502278-27bfdc403348") }
      ]},
      { id: "rinoneras-m", nombre: "Riñoneras", productos: [
        { codigo: "MU-RIN-01", stock: 3, nombre: "Riñonera Urbana", desc: "Se usa en la cintura o cruzada al pecho. Celular, llaves y labial a mano, con las manos libres.", precio: 18900, img: u("1600857062241-98e5dba7f214"), tag: "Tendencia" },
        { codigo: "MU-RIN-02", stock: 8, nombre: "Riñonera Matelassé", desc: "Textura acolchada y herrajes dorados. Práctica como una riñonera, linda como una cartera.", precio: 22500, img: u("1614179689702-355944cd0918") }
      ]},
      { id: "bandoleras-m", nombre: "Bandoleras", productos: [
        { codigo: "MU-BAN-01", stock: 2, nombre: "Bandolera Mini", desc: "Compacta y liviana, con correa regulable. Para salir solo con lo justo y no cargar de más.", precio: 19900, img: u("1566150905458-1bf1fc113f0d") },
        { codigo: "MU-BAN-02", stock: 5, nombre: "Bandolera Cadena", desc: "Correa de cadena y solapa estructurada. Pasa del día a la noche sin cambiar de cartera.", precio: 24900, img: u("1584917865442-de89df76afd3"), tag: "Ideal regalo" }
      ]},
      { id: "billeteras-m", nombre: "Billeteras", productos: [
        { codigo: "MU-BIL-01", stock: 12, nombre: "Billetera Bolsillo", desc: "Tamaño chico con tarjetero y monedero. Entra en cualquier cartera, hasta en la más mini.", precio: 13900, img: u("1627123424574-724758594e93") },
        { codigo: "MU-BIL-02", stock: 1, nombre: "Billetera Grande", desc: "Cierre perimetral, compartimentos para billetes, tarjetas y monedas. Todo ordenado y a la vista.", precio: 17500, img: u("1575032617751-6ddec2089882"), tag: "Ideal regalo" }
      ]},
      { id: "mochilas", nombre: "Mochilas", productos: [
        { codigo: "MU-MOC-01", stock: 4, nombre: "Mochila City", desc: "Urbana y cómoda, con espacio para notebook chica, agenda y botella. Para el trabajo o la facu.", precio: 32900, img: u("1553062407-98eeb64c6a62"), tag: "Tendencia" },
        { codigo: "MU-MOC-02", stock: 7, nombre: "Mochila Convertible", desc: "Se usa como mochila o como bolso de mano. Una sola pieza para toda la semana.", precio: 36500, img: u("1622560480654-d96214fdc887") }
      ]},
      { id: "bolsos", nombre: "Bolsos", productos: [
        { codigo: "MU-BOL-01", stock: 10, nombre: "Bolso Tote", desc: "Grande, de asas cortas y boca amplia. Entra todo lo del día, y la vianda también.", precio: 34900, img: u("1544816155-12df9643f363") },
        { codigo: "MU-BOL-02", stock: 0, nombre: "Bolso Weekend", desc: "Para escapadas de fin de semana o el gimnasio. Amplio, resistente y con estilo.", precio: 42900, img: u("1598532163257-ae3c6b2524b6"), tag: "Nuevo" }
      ]},
      { id: "carteras", nombre: "Carteras", productos: [
        { codigo: "MU-CAR-01", stock: 6, nombre: "Cartera Hombro", desc: "Cartera de hombro estructurada, con espacio para lo esencial. El básico que combina con todo.", precio: 29900, img: IMG.cartera, tag: "Tendencia" },
        { codigo: "MU-CAR-02", stock: 3, nombre: "Cartera Baguette", desc: "Formato alargado bajo el brazo, la silueta del momento. Le da onda a cualquier outfit simple.", precio: 26500, img: u("1590874103328-eac38a683ce7") },
        { codigo: "MU-CAR-03", stock: 8, nombre: "Clutch Fiesta", desc: "Sobre de mano con cadena opcional. Para casamientos, cumpleaños y noches especiales.", precio: 21900, img: u("1559563458-527698bf5295"), tag: "Ideal regalo" }
      ]},
      { id: "abanicos", nombre: "Abanicos", productos: [
        { codigo: "MU-ABA-01", stock: 2, nombre: "Abanico Encaje", desc: "Varillas finas y tela con detalle de encaje. Fresco en verano y elegante en eventos al aire libre.", precio: 7900, img: null },
        { codigo: "MU-ABA-02", stock: 0, nombre: "Abanico Estampado", desc: "Estampas de color para el día a día. Entra en cualquier cartera y te salva en el colectivo.", precio: 6900, img: null, tag: "Nuevo" }
      ]},
      { id: "ruanas", nombre: "Ruanas", productos: [
        { codigo: "MU-RUA-01", stock: 5, nombre: "Ruana Tejida Lisa", desc: "Abrigo tipo poncho, abierto y liviano. Abriga sin pesar y suma estilo sobre cualquier prenda.", precio: 38900, img: u("1434389677669-e08b4cac3105"), tag: "Tendencia" },
        { codigo: "MU-RUA-02", stock: 0, nombre: "Ruana con Flecos", desc: "Terminación con flecos y caída amplia. Ideal para media estación, viajes y tardes frescas.", precio: 44900, img: u("1609803384069-19f3e5a70e75") }
      ]}
    ]
  },
  {
    id: "hombre",
    nombre: "Hombre",
    bajada: "Accesorios prácticos y sobrios para llevar tus cosas",
    subcategorias: [
      { id: "neceser-h", nombre: "Neceser", productos: [
        { codigo: "HO-NEC-01", stock: 12, nombre: "Neceser Travel", desc: "Amplio y de interior lavable. Afeitadora, perfume y cepillo juntos, para viajes y gimnasio.", precio: 17900, img: IMG.neceserHombre, tag: "Ideal regalo" },
        { codigo: "HO-NEC-02", stock: 1, nombre: "Neceser Compacto", desc: "Formato chico, entra en la mochila del trabajo. Lo básico siempre a mano.", precio: 13900, img: u("1525507119028-ed4c629a60a3") }
      ]},
      { id: "bandoleras-h", nombre: "Bandoleras", productos: [
        { codigo: "HO-BAN-01", stock: 4, nombre: "Bandolera Urbana", desc: "Bolso cruzado para celular, llaves, documentos y billetera. Manos libres y todo seguro adelante.", precio: 24900, img: u("1621607512214-68297480165e"), tag: "Tendencia" },
        { codigo: "HO-BAN-02", stock: 7, nombre: "Bandolera Slim", desc: "Perfil delgado, casi no se nota debajo de la campera. Para moverse por la ciudad sin cargar.", precio: 21500, img: u("1612902456551-333ac5afa26e") }
      ]},
      { id: "billeteras-h", nombre: "Billeteras", productos: [
        { codigo: "HO-BIL-01", stock: 10, nombre: "Billetera Clásica", desc: "Diseño sobrio con tarjeteros y compartimento para billetes. La que dura años en el bolsillo.", precio: 15900, img: u("1606503825008-909a67e63c3d"), tag: "Ideal regalo" },
        { codigo: "HO-BIL-02", stock: 6, nombre: "Tarjetero Slim", desc: "Ultrafino, para quien anda solo con tarjetas y algún billete. Bolsillo liviano.", precio: 9900, img: u("1627123424574-724758594e93") },
        { codigo: "HO-BIL-03", stock: 0, nombre: "Billetera con Monedero", desc: "Suma un monedero con broche. Ordena el cambio y deja de romper los bolsillos.", precio: 17900, img: null }
      ]},
      { id: "rinoneras-h", nombre: "Riñoneras", productos: [
        { codigo: "HO-RIN-01", stock: 3, nombre: "Riñonera Sport", desc: "Liviana, con cierre y bolsillo frontal. Para correr, viajar o ir a la cancha.", precio: 18500, img: null },
        { codigo: "HO-RIN-02", stock: 8, nombre: "Riñonera Urbana", desc: "Estilo sobrio para usar cruzada. Combina con un look casual y queda prolija.", precio: 22900, img: null, tag: "Tendencia" }
      ]}
    ]
  },
  {
    id: "unisex",
    nombre: "Unisex",
    bajada: "Para vos, para tu pareja, para quien quieras",
    subcategorias: [
      { id: "sombreros", nombre: "Sombreros australianos", productos: [
        { codigo: "UN-SOM-01", stock: 2, nombre: "Australiano Clásico", desc: "Ala ancha y estilo outdoor. Protege del sol en el campo, la playa, la ruta y las escapadas.", precio: 27900, img: IMG.sombreros, tag: "Ideal regalo" },
        { codigo: "UN-SOM-02", stock: 5, nombre: "Australiano Ala XL", desc: "Ala extra ancha para máxima sombra. Para quien pasa horas al aire libre.", precio: 31900, img: u("1514327605112-b887c0e61c0a") }
      ]},
      { id: "anillos", nombre: "Anillos personalizados", productos: [
        { codigo: "UN-ANI-01", stock: 12, nombre: "Anillo Grabado", desc: "Anillo con el nombre, la fecha o la palabra que elijas grabada. Un regalo único.", precio: 14900, img: IMG.anillos, tag: "Ideal regalo" },
        { codigo: "UN-ANI-02", stock: 1, nombre: "Anillo Iniciales", desc: "Banda fina con iniciales. Para usar en pareja, entre amigas o como recuerdo propio.", precio: 12900, img: u("1605100804763-247f67b3557e") }
      ]},
      { id: "lapiceras", nombre: "Lapiceras grabadas a láser", productos: [
        { codigo: "UN-LAP-01", stock: 4, nombre: "Lapicera Grabada Clásica", desc: "Lapicera con el nombre que elijas grabado a láser. Prolija, personal y para usar todos los días en el trabajo o la facu.", precio: 9900, img: u("1583485088034-697b5bc54ccd"), tag: "Ideal regalo", grabado: true },
        { codigo: "UN-LAP-02", stock: 7, nombre: "Lapicera Ejecutiva Grabada", desc: "Diseño sobrio con nombre, iniciales o una frase corta grabada a láser. Para un egreso, un ascenso o el Día del Padre.", precio: 14900, img: u("1585336261022-680e295ce3fe"), tag: "Nuevo", grabado: true },
        { codigo: "UN-LAP-03", stock: 10, nombre: "Set Lapicera + Estuche Grabado", desc: "Lapicera con estuche, los dos grabados a láser con tu dedicatoria. Lista para regalar.", precio: 19900, img: u("1471107340929-a87cd0f5b5f3"), grabado: true }
      ]}
    ]
  }
];
