-- =========================================================
-- SP JOYAS · Configuración de Supabase
-- Pegá TODO este archivo en Supabase → SQL Editor → New query → Run.
-- Se puede ejecutar más de una vez sin romper nada.
-- =========================================================

-- 1) Tabla con lo que edita la vendedora: precio, stock y descripción
create table if not exists public.productos (
  codigo       text primary key,
  precio       integer not null check (precio between 0 and 100000000),
  stock        integer not null check (stock between 0 and 100000),
  descripcion  text    not null check (char_length(btrim(descripcion)) between 1 and 400),
  updated_at   timestamptz not null default now()
);

-- 2) Quiénes son administradores (solo estas personas pueden editar)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- 3) Fecha de última modificación automática
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists productos_updated_at on public.productos;
create trigger productos_updated_at before update on public.productos
  for each row execute function public.set_updated_at();

-- 4) Seguridad a nivel de fila (RLS)
alter table public.productos enable row level security;
alter table public.admins    enable row level security;

drop policy if exists "Todos pueden ver los productos" on public.productos;
create policy "Todos pueden ver los productos" on public.productos
  for select to anon, authenticated using (true);

drop policy if exists "Solo administradores editan" on public.productos;
create policy "Solo administradores editan" on public.productos
  for update to authenticated
  using      (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

drop policy if exists "Cada admin ve su propio registro" on public.admins;
create policy "Cada admin ve su propio registro" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- 5) Permisos por columna: el público solo lee; un admin solo puede cambiar
--    precio, stock y descripción. Nadie puede crear ni borrar productos desde la web.
revoke all on public.productos from anon, authenticated;
grant select on public.productos to anon, authenticated;
grant update (precio, stock, descripcion) on public.productos to authenticated;

revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

-- 6) Datos iniciales (44 productos). Si ya existen, no se pisan.
insert into public.productos (codigo, precio, stock, descripcion) values
  ('MU-ARO-01', 9900, 6, 'Argollas medianas de terminación dorada. Van con jean y remera y también con un vestido de noche.'),
  ('MU-ARO-02', 6500, 3, 'Abridores pequeños con punto de luz. Discretos, cómodos y para usar todos los días sin pensarlo.'),
  ('MU-ARO-03', 12500, 8, 'Aros largos con piedras de color y caída en movimiento. Le dan protagonismo al rostro en salidas y eventos.'),
  ('MU-PUL-01', 14900, 2, 'Tres pulseras pensadas para usar juntas. El efecto de capas que ves en redes, ya combinado por vos.'),
  ('MU-PUL-02', 11500, 5, 'Esclava rígida de línea limpia. Sola es elegante; con reloj o con otras pulseras, suma carácter.'),
  ('MU-PUL-03', 9800, 12, 'Cadena fina con dijes. Un detalle con significado, perfecto para regalar en un cumpleaños.'),
  ('MU-CAD-01', 12900, 1, 'Cadena fina con la inicial que elijas. El regalo personal que nunca falla.'),
  ('MU-CAD-02', 10500, 4, 'Dije de corazón sobre cadena delicada. Para el día a día o para decir ''te quiero'' sin palabras.'),
  ('MU-CAD-03', 15900, 7, 'Dos cadenas de largos distintos, ya pensadas para usar juntas. Llenan un escote al instante.'),
  ('MU-NEC-01', 16900, 10, 'Neceser amplio con cierre, para maquillaje y cuidado personal. Ordena la cartera y el bolso de viaje.'),
  ('MU-NEC-02', 21500, 6, 'Formato grande con divisiones internas. Todo lo del baño en un solo lugar, sin derrames en la valija.'),
  ('MU-RIN-01', 18900, 3, 'Se usa en la cintura o cruzada al pecho. Celular, llaves y labial a mano, con las manos libres.'),
  ('MU-RIN-02', 22500, 8, 'Textura acolchada y herrajes dorados. Práctica como una riñonera, linda como una cartera.'),
  ('MU-BAN-01', 19900, 2, 'Compacta y liviana, con correa regulable. Para salir solo con lo justo y no cargar de más.'),
  ('MU-BAN-02', 24900, 5, 'Correa de cadena y solapa estructurada. Pasa del día a la noche sin cambiar de cartera.'),
  ('MU-BIL-01', 13900, 12, 'Tamaño chico con tarjetero y monedero. Entra en cualquier cartera, hasta en la más mini.'),
  ('MU-BIL-02', 17500, 1, 'Cierre perimetral, compartimentos para billetes, tarjetas y monedas. Todo ordenado y a la vista.'),
  ('MU-MOC-01', 32900, 4, 'Urbana y cómoda, con espacio para notebook chica, agenda y botella. Para el trabajo o la facu.'),
  ('MU-MOC-02', 36500, 7, 'Se usa como mochila o como bolso de mano. Una sola pieza para toda la semana.'),
  ('MU-BOL-01', 34900, 10, 'Grande, de asas cortas y boca amplia. Entra todo lo del día, y la vianda también.'),
  ('MU-BOL-02', 42900, 0, 'Para escapadas de fin de semana o el gimnasio. Amplio, resistente y con estilo.'),
  ('MU-CAR-01', 29900, 6, 'Cartera de hombro estructurada, con espacio para lo esencial. El básico que combina con todo.'),
  ('MU-CAR-02', 26500, 3, 'Formato alargado bajo el brazo, la silueta del momento. Le da onda a cualquier outfit simple.'),
  ('MU-CAR-03', 21900, 8, 'Sobre de mano con cadena opcional. Para casamientos, cumpleaños y noches especiales.'),
  ('MU-ABA-01', 7900, 2, 'Varillas finas y tela con detalle de encaje. Fresco en verano y elegante en eventos al aire libre.'),
  ('MU-ABA-02', 6900, 0, 'Estampas de color para el día a día. Entra en cualquier cartera y te salva en el colectivo.'),
  ('MU-RUA-01', 38900, 5, 'Abrigo tipo poncho, abierto y liviano. Abriga sin pesar y suma estilo sobre cualquier prenda.'),
  ('MU-RUA-02', 44900, 0, 'Terminación con flecos y caída amplia. Ideal para media estación, viajes y tardes frescas.'),
  ('HO-NEC-01', 17900, 12, 'Amplio y de interior lavable. Afeitadora, perfume y cepillo juntos, para viajes y gimnasio.'),
  ('HO-NEC-02', 13900, 1, 'Formato chico, entra en la mochila del trabajo. Lo básico siempre a mano.'),
  ('HO-BAN-01', 24900, 4, 'Bolso cruzado para celular, llaves, documentos y billetera. Manos libres y todo seguro adelante.'),
  ('HO-BAN-02', 21500, 7, 'Perfil delgado, casi no se nota debajo de la campera. Para moverse por la ciudad sin cargar.'),
  ('HO-BIL-01', 15900, 10, 'Diseño sobrio con tarjeteros y compartimento para billetes. La que dura años en el bolsillo.'),
  ('HO-BIL-02', 9900, 6, 'Ultrafino, para quien anda solo con tarjetas y algún billete. Bolsillo liviano.'),
  ('HO-BIL-03', 17900, 0, 'Suma un monedero con broche. Ordena el cambio y deja de romper los bolsillos.'),
  ('HO-RIN-01', 18500, 3, 'Liviana, con cierre y bolsillo frontal. Para correr, viajar o ir a la cancha.'),
  ('HO-RIN-02', 22900, 8, 'Estilo sobrio para usar cruzada. Combina con un look casual y queda prolija.'),
  ('UN-SOM-01', 27900, 2, 'Ala ancha y estilo outdoor. Protege del sol en el campo, la playa, la ruta y las escapadas.'),
  ('UN-SOM-02', 31900, 5, 'Ala extra ancha para máxima sombra. Para quien pasa horas al aire libre.'),
  ('UN-ANI-01', 14900, 12, 'Anillo con el nombre, la fecha o la palabra que elijas grabada. Un regalo único.'),
  ('UN-ANI-02', 12900, 1, 'Banda fina con iniciales. Para usar en pareja, entre amigas o como recuerdo propio.'),
  ('UN-LAP-01', 9900, 4, 'Lapicera con el nombre que elijas grabado a láser. Prolija, personal y para usar todos los días en el trabajo o la facu.'),
  ('UN-LAP-02', 14900, 7, 'Diseño sobrio con nombre, iniciales o una frase corta grabada a láser. Para un egreso, un ascenso o el Día del Padre.'),
  ('UN-LAP-03', 19900, 10, 'Lapicera con estuche, los dos grabados a láser con tu dedicatoria. Lista para regalar.')
on conflict (codigo) do nothing;

-- =========================================================
-- 7) DESPUÉS de crear el usuario de la vendedora en
--    Authentication → Users → Add user, ejecutá esto
--    (cambiando el email por el de ella):
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'email-de-la-vendedora@ejemplo.com'
-- on conflict do nothing;
-- =========================================================
