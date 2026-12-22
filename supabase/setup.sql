-- =========================================================
-- SP JOYAS · Configuración de Supabase
-- Pegá TODO este archivo en Supabase → SQL Editor → New query → Run.
-- Se puede ejecutar todas las veces que haga falta: crea lo que falta y
-- agrega productos nuevos SIN pisar lo que la vendedora ya cargó desde el panel.
-- =========================================================

-- 1) Tabla de productos (todo el catálogo)
--    precio vacío = "a consultar"; stock vacío = "sin dato"; stock 0 = "sin stock"
create table if not exists public.productos (
  codigo       text primary key,
  precio       integer check (precio between 0 and 100000000),
  stock        integer check (stock between 0 and 100000),
  descripcion  text    not null check (char_length(btrim(descripcion)) between 1 and 400),
  updated_at   timestamptz not null default now()
);
alter table public.productos alter column precio drop not null;
alter table public.productos alter column stock  drop not null;
alter table public.productos add column if not exists linea      text;
alter table public.productos add column if not exists categoria  text;
alter table public.productos add column if not exists material   text;
alter table public.productos add column if not exists nombre     text;
alter table public.productos add column if not exists img        text;
alter table public.productos add column if not exists orden      integer;
alter table public.productos add column if not exists activo     boolean not null default true;
alter table public.productos add column if not exists created_at timestamptz not null default now();
-- Galería: lista de { tipo: 'foto' | 'video', url, poster } (hasta 10). La primera es la portada (= img).
alter table public.productos add column if not exists media      jsonb not null default '[]'::jsonb;
alter table public.productos drop constraint if exists productos_media_lista;
alter table public.productos add constraint productos_media_lista
  check (jsonb_typeof(media) = 'array' and jsonb_array_length(media) <= 10);

do $$ begin
  alter table public.productos add constraint productos_linea_check
    check (linea in ('mujer', 'hombre', 'unisex'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.productos add constraint productos_nombre_check
    check (nombre is null or char_length(btrim(nombre)) between 1 and 120);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.productos add constraint productos_categoria_check
    check (categoria is null or char_length(btrim(categoria)) between 1 and 60);
exception when duplicate_object then null; end $$;

-- 2) Quiénes son administradores (solo estas personas pueden editar)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;
grant execute on function public.es_admin() to anon, authenticated;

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

-- El público ve los productos visibles; un administrador ve también los ocultos
drop policy if exists "Todos pueden ver los productos" on public.productos;
drop policy if exists "Ver productos" on public.productos;
create policy "Ver productos" on public.productos
  for select to anon, authenticated using (activo or public.es_admin());

drop policy if exists "Solo administradores editan" on public.productos;
create policy "Solo administradores editan" on public.productos
  for update to authenticated
  using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Solo administradores crean" on public.productos;
create policy "Solo administradores crean" on public.productos
  for insert to authenticated with check (public.es_admin());

drop policy if exists "Cada admin ve su propio registro" on public.admins;
create policy "Cada admin ve su propio registro" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Solo administradores eliminan" on public.productos;
create policy "Solo administradores eliminan" on public.productos
  for delete to authenticated using (public.es_admin());

-- Códigos eliminados desde el panel: así este archivo no los vuelve a crear
create table if not exists public.eliminados (
  codigo        text primary key,
  eliminado_at  timestamptz not null default now()
);
alter table public.eliminados enable row level security;
revoke all on public.eliminados from anon, authenticated;

create or replace function public.registrar_eliminado() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.eliminados (codigo) values (old.codigo) on conflict do nothing;
  return old;
end $$;
drop trigger if exists productos_eliminado on public.productos;
create trigger productos_eliminado after delete on public.productos
  for each row execute function public.registrar_eliminado();

-- 5) Permisos por columna. Solo un administrador crea, edita o elimina.
revoke all on public.productos from anon, authenticated;
grant select on public.productos to anon, authenticated;
grant insert (codigo, linea, categoria, material, nombre, precio, stock, descripcion, img, media, orden, activo)
  on public.productos to authenticated;
grant update (linea, categoria, material, nombre, precio, stock, descripcion, img, media, orden, activo)
  on public.productos to authenticated;
grant delete on public.productos to authenticated;

revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

-- 6) Oferta del día (una sola fila, la edita la vendedora desde el panel)
create table if not exists public.oferta (
  id               integer primary key default 1 check (id = 1),
  nombre           text    not null check (char_length(btrim(nombre)) between 1 and 120),
  descripcion      text    not null check (char_length(btrim(descripcion)) between 1 and 400),
  incluye          text[]  not null default '{}',
  precio_separado  integer check (precio_separado between 0 and 100000000),
  precio           integer check (precio between 0 and 100000000),
  img              text,
  updated_at       timestamptz not null default now()
);
alter table public.oferta enable row level security;
drop trigger if exists oferta_updated_at on public.oferta;
create trigger oferta_updated_at before update on public.oferta
  for each row execute function public.set_updated_at();
drop policy if exists "Todos ven la oferta" on public.oferta;
create policy "Todos ven la oferta" on public.oferta for select to anon, authenticated using (true);
drop policy if exists "Solo administradores editan la oferta" on public.oferta;
create policy "Solo administradores editan la oferta" on public.oferta
  for update to authenticated using (public.es_admin()) with check (public.es_admin());
revoke all on public.oferta from anon, authenticated;
grant select on public.oferta to anon, authenticated;
grant update (nombre, descripcion, incluye, precio_separado, precio, img) on public.oferta to authenticated;
insert into public.oferta (id, nombre, descripcion, incluye, precio_separado, precio, img)
values (1, 'Combo Regalo Resuelto', 'El regalo que siempre queda bien, armado, envuelto y con tu dedicatoria. Vos solo lo entregás y te llevás el "¡me encantó!".', array['Cadenita a elección (con o sin dije)', 'Par de aros a elección, para combinar', 'Packaging de regalo listo para entregar', 'Tarjeta con tu dedicatoria escrita a mano']::text[],
        25900, 19900, 'https://plain-enam-prod-public.komododecks.com/202611/30/eplgsNHceI83wYeLqBSf/image.jpg')
on conflict (id) do nothing;

-- 6b) Ofertas del día: pueden ser varias. La primera vez se copia la oferta anterior.
do $$ begin
  if to_regclass('public.ofertas') is null then
    create table public.ofertas (
      id               bigint generated always as identity primary key,
      nombre           text    not null check (char_length(btrim(nombre)) between 1 and 120),
      descripcion      text    not null check (char_length(btrim(descripcion)) between 1 and 400),
      incluye          text[]  not null default '{}',
      precio_separado  integer check (precio_separado between 0 and 100000000),
      precio           integer check (precio between 0 and 100000000),
      img              text,
      orden            integer not null default 0,
      created_at       timestamptz not null default now(),
      updated_at       timestamptz not null default now()
    );
    insert into public.ofertas (nombre, descripcion, incluye, precio_separado, precio, img, orden)
    select nombre, descripcion, incluye, precio_separado, precio, img, 10 from public.oferta where id = 1;
  end if;
end $$;
-- Oferta oculta: queda guardada pero los compradores no la ven (el administrador sí)
alter table public.ofertas add column if not exists activo boolean not null default true;
-- Productos del combo: lista de { nombre, detalle, precio, img } (hasta 8 por oferta)
alter table public.ofertas add column if not exists items jsonb not null default '[]'::jsonb;
alter table public.ofertas drop constraint if exists ofertas_items_lista;
alter table public.ofertas add constraint ofertas_items_lista
  check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 8);
alter table public.ofertas enable row level security;
drop trigger if exists ofertas_updated_at on public.ofertas;
create trigger ofertas_updated_at before update on public.ofertas
  for each row execute function public.set_updated_at();
drop policy if exists "Todos ven las ofertas" on public.ofertas;
drop policy if exists "Ver ofertas" on public.ofertas;
create policy "Ver ofertas" on public.ofertas
  for select to anon, authenticated using (activo or public.es_admin());
drop policy if exists "Admins crean ofertas" on public.ofertas;
create policy "Admins crean ofertas" on public.ofertas
  for insert to authenticated with check (public.es_admin());
drop policy if exists "Admins editan ofertas" on public.ofertas;
create policy "Admins editan ofertas" on public.ofertas
  for update to authenticated using (public.es_admin()) with check (public.es_admin());
drop policy if exists "Admins borran ofertas" on public.ofertas;
create policy "Admins borran ofertas" on public.ofertas
  for delete to authenticated using (public.es_admin());
revoke all on public.ofertas from anon, authenticated;
grant select on public.ofertas to anon, authenticated;
grant insert (nombre, descripcion, incluye, items, precio_separado, precio, img, orden, activo) on public.ofertas to authenticated;
grant update (nombre, descripcion, incluye, items, precio_separado, precio, img, orden, activo) on public.ofertas to authenticated;
grant delete on public.ofertas to authenticated;

-- 7) Espacio de fotos y videos: cualquiera puede verlos; solo un administrador sube o cambia.
--    Hasta 50 MB por archivo (el máximo del plan gratis). La página limita los videos a 30 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('productos', 'productos', true, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins suben fotos" on storage.objects;
create policy "Admins suben fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'productos' and public.es_admin());
drop policy if exists "Admins cambian fotos" on storage.objects;
create policy "Admins cambian fotos" on storage.objects
  for update to authenticated using (bucket_id = 'productos' and public.es_admin());
drop policy if exists "Admins borran fotos" on storage.objects;
create policy "Admins borran fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'productos' and public.es_admin());

-- 8) Productos del catálogo (486).
--    Los que ya existen solo completan los datos que estén vacíos.
--    Los que la vendedora eliminó desde el panel NO se vuelven a crear.
insert into public.productos (codigo, linea, categoria, material, nombre, precio, stock, descripcion, img, orden)
select v.codigo, v.linea, v.categoria, v.material, v.nombre, v.precio::integer, v.stock::integer,
       v.descripcion, v.img, v.orden::integer
from (values
  ('SP-M-ABAN-A01', 'mujer', 'Abanicos', null, 'Abanico · A01', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a01.jpg', 10),
  ('SP-M-ABAN-A02', 'mujer', 'Abanicos', null, 'Abanico · A02', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a02.jpg', 20),
  ('SP-M-ABAN-A03', 'mujer', 'Abanicos', null, 'Abanico · A03', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a03.jpg', 30),
  ('SP-M-ABAN-A04', 'mujer', 'Abanicos', null, 'Abanico · A04', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a04.jpg', 40),
  ('SP-M-ABAN-A05', 'mujer', 'Abanicos', null, 'Abanico · A05', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a05.jpg', 50),
  ('SP-M-ABAN-A06', 'mujer', 'Abanicos', null, 'Abanico · A06', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a06.jpg', 60),
  ('SP-M-ABAN-A07', 'mujer', 'Abanicos', null, 'Abanico · A07', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a07.jpg', 70),
  ('SP-M-ABAN-A08', 'mujer', 'Abanicos', null, 'Abanico · A08', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a08.jpg', 80),
  ('SP-M-ABAN-A09', 'mujer', 'Abanicos', null, 'Abanico · A09', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a09.jpg', 90),
  ('SP-M-ABAN-A10', 'mujer', 'Abanicos', null, 'Abanico · A10', 13900, null, 'Abanico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/abanicos/sp-m-aban-a10.jpg', 100),
  ('SP-M-ANI-N01', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N01', 27900, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n01.jpg', 110),
  ('SP-M-ANI-N02', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N02', 28000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n02.jpg', 120),
  ('SP-M-ANI-N03', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N03', 29000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n03.jpg', 130),
  ('SP-M-ANI-N05', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N05', 29900, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n05.jpg', 140),
  ('SP-M-ANI-N06', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N06', 31000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n06.jpg', 150),
  ('SP-M-ANI-N07', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N07', 31000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n07.jpg', 160),
  ('SP-M-ANI-N08', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N08', 32000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n08.jpg', 170),
  ('SP-M-ANI-N09', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N09', 32800, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n09.jpg', 180),
  ('SP-M-ANI-N10', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N10', 32500, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n10.jpg', 190),
  ('SP-M-ANI-N11', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N11', 33000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n11.jpg', 200),
  ('SP-M-ANI-N12', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N12', 35000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n12.jpg', 210),
  ('SP-M-ANI-N13', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N13', 35000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n13.jpg', 220),
  ('SP-M-ANI-N14', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N14', 37000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n14.jpg', 230),
  ('SP-M-ANI-N15', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N15', 38000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n15.jpg', 240),
  ('SP-M-ANI-N16', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N16', 38000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n16.jpg', 250),
  ('SP-M-ANI-N17', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N17', 39000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n17.jpg', 260),
  ('SP-M-ANI-N18', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N18', 43500, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n18.jpg', 270),
  ('SP-M-ANI-N19', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N19', 49000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n19.jpg', 280),
  ('SP-M-ANI-N20', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N20', 52000, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n20.jpg', 290),
  ('SP-M-ANI-N21', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N21', 44500, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n21.jpg', 300),
  ('SP-M-ANI-N22', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N22', 58900, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n22.jpg', 310),
  ('SP-M-ANI-N23', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N23', null, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n23.jpg', 320),
  ('SP-M-ANI-N24', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N24', null, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n24.jpg', 330),
  ('SP-M-ANI-N25', 'mujer', 'Anillos', 'Plata 925', 'Anillo de plata 925 · N25', null, null, 'Anillo de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-ani-n25.jpg', 340),
  ('SP-M-ANIAB-N02', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N02', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n02.jpg', 350),
  ('SP-M-ANIAB-N03', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N03', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n03.jpg', 360),
  ('SP-M-ANIAB-N04', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N04', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n04.jpg', 370),
  ('SP-M-ANIAB-N05', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N05', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n05.jpg', 380),
  ('SP-M-ANIAB-N06', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N06', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n06.jpg', 390),
  ('SP-M-ANIAB-N07', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N07', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n07.jpg', 400),
  ('SP-M-ANIAB-N08', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N08', 14900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n08.jpg', 410),
  ('SP-M-ANIAB-N09', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N09', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n09.jpg', 420),
  ('SP-M-ANIAB-N10', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N10', 14900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n10.jpg', 430),
  ('SP-M-ANIAB-N11', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N11', 14900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n11.jpg', 440),
  ('SP-M-ANIAB-N12', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N12', 14900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n12.jpg', 450),
  ('SP-M-ANIAB-N13', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N13', 14900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n13.jpg', 460),
  ('SP-M-ANIAB-N14', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N14', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n14.jpg', 470),
  ('SP-M-ANIAB-N15', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N15', 14900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n15.jpg', 480),
  ('SP-M-ANIAB-N16', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N16', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n16.jpg', 490),
  ('SP-M-ANIAB-N17', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N17', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n17.jpg', 500),
  ('SP-M-ANIAB-N18', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N18', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n18.jpg', 510),
  ('SP-M-ANIAB-N19', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N19', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n19.jpg', 520),
  ('SP-M-ANIAB-N20', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N20', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n20.jpg', 530),
  ('SP-M-ANIAB-N21', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N21', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n21.jpg', 540),
  ('SP-M-ANIAB-N22', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N22', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n22.jpg', 550),
  ('SP-M-ANIAB-N23', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N23', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n23.jpg', 560),
  ('SP-M-ANIAB-N24', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N24', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n24.jpg', 570),
  ('SP-M-ANIAB-N25', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N25', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n25.jpg', 580),
  ('SP-M-ANIAB-N26', 'mujer', 'Anillos', 'Acero blanco', 'Anillo de acero blanco · N26', 13900, null, 'Anillo de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/anillos/sp-m-aniab-n26.jpg', 590),
  ('SP-M-AROPLATA-N01', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N01', 14200, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n01.jpg', 600),
  ('SP-M-AROPLATA-N02', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N02', 12800, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n02.jpg', 610),
  ('SP-M-AROPLATA-N03', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N03', 9700, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n03.jpg', 620),
  ('SP-M-AROPLATA-N04', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N04', 12900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n04.jpg', 630),
  ('SP-M-AROPLATA-N05', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N05', 15900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n05.jpg', 640),
  ('SP-M-AROPLATA-N06', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N06', 9900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n06.jpg', 650),
  ('SP-M-AROPLATA-N07', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N07', 17500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n07.jpg', 660),
  ('SP-M-AROPLATA-N08', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N08', 17500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n08.jpg', 670),
  ('SP-M-AROPLATA-N09', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N09', 17500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n09.jpg', 680),
  ('SP-M-AROPLATA-N10', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N10', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n10.jpg', 690),
  ('SP-M-AROPLATA-N11', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N11', 18500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n11.jpg', 700),
  ('SP-M-AROPLATA-N12', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N12', 19500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n12.jpg', 710),
  ('SP-M-AROPLATA-N13', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N13', 17500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n13.jpg', 720),
  ('SP-M-AROPLATA-N14', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N14', 9200, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n14.jpg', 730),
  ('SP-M-AROPLATA-N15', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N15', 19500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n15.jpg', 740),
  ('SP-M-AROPLATA-N16', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N16', 16900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n16.jpg', 750),
  ('SP-M-AROPLATA-N17', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N17', 18700, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n17.jpg', 760),
  ('SP-M-AROPLATA-N18', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N18', 17500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n18.jpg', 770),
  ('SP-M-AROPLATA-N19', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N19', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n19.jpg', 780),
  ('SP-M-AROPLATA-N20', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N20', null, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n20.jpg', 790),
  ('SP-M-AROPLATA-N21', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N21', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n21.jpg', 800),
  ('SP-M-AROPLATA-N22', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N22', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n22.jpg', 810),
  ('SP-M-AROPLATA-N23', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N23', 18900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n23.jpg', 820),
  ('SP-M-AROPLATA-N24', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N24', 9800, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n24.jpg', 830),
  ('SP-M-AROPLATA-N25', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N25', 12500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n25.jpg', 840),
  ('SP-M-AROPLATA-N26', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N26', 17900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n26.jpg', 850),
  ('SP-M-AROPLATA-N27', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N27', 13500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n27.jpg', 860),
  ('SP-M-AROPLATA-N28', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N28', 12900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n28.jpg', 870),
  ('SP-M-AROPLATA-N29', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N29', 10500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n29.jpg', 880),
  ('SP-M-AROPLATA-N30', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N30', 18500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n30.jpg', 890),
  ('SP-M-AROPLATA-N31', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N31', 10500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n31.jpg', 900),
  ('SP-M-AROPLATA-N32', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N32', 10500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n32.jpg', 910),
  ('SP-M-AROPLATA-N33', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N33', 12900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n33.jpg', 920),
  ('SP-M-AROPLATA-N34', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N34', 17500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n34.jpg', 930),
  ('SP-M-AROPLATA-N35', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N35', 18500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n35.jpg', 940),
  ('SP-M-AROPLATA-N36', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N36', 12500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n36.jpg', 950),
  ('SP-M-AROPLATA-N37', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N37', 13500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n37.jpg', 960),
  ('SP-M-AROPLATA-N38', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N38', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n38.jpg', 970),
  ('SP-M-AROPLATA-N39', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N39', 12500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n39.jpg', 980),
  ('SP-M-AROPLATA-N40', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N40', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n40.jpg', 990),
  ('SP-M-AROPLATA-N41', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N41', 17500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n41.jpg', 1000),
  ('SP-M-AROPLATA-N42', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N42', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n42.jpg', 1010),
  ('SP-M-AROPLATA-N43', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N43', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n43.jpg', 1020),
  ('SP-M-AROPLATA-N44', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N44', 16500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n44.jpg', 1030),
  ('SP-M-AROPLATA-N45', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N45', 10500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n45.jpg', 1040),
  ('SP-M-AROPLATA-N46', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N46', 13500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n46.jpg', 1050),
  ('SP-M-AROPLATA-N47', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N47', 10500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n47.jpg', 1060),
  ('SP-M-AROPLATA-N48', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N48', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n48.jpg', 1070),
  ('SP-M-AROPLATA-N49', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N49', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n49.jpg', 1080),
  ('SP-M-AROPLATA-N50', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N50', 13900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n50.jpg', 1090),
  ('SP-M-AROPLATA-N51', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N51', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n51.jpg', 1100),
  ('SP-M-AROPLATA-N52', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N52', 15500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n52.jpg', 1110),
  ('SP-M-AROPLATA-N53', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N53', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n53.jpg', 1120),
  ('SP-M-AROPLATA-N54', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N54', 10500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n54.jpg', 1130),
  ('SP-M-AROPLATA-N55', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N55', 18500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n55.jpg', 1140),
  ('SP-M-AROPLATA-N56', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N56', 18500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n56.jpg', 1150),
  ('SP-M-AROPLATA-N57', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N57', 13500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n57.jpg', 1160),
  ('SP-M-AROPLATA-N58', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N58', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n58.jpg', 1170),
  ('SP-M-AROPLATA-N59', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N59', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n59.jpg', 1180),
  ('SP-M-AROPLATA-N60', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N60', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n60.jpg', 1190),
  ('SP-M-AROPLATA-N61', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N61', 13500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n61.jpg', 1200),
  ('SP-M-AROPLATA-N62', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N62', 12500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n62.jpg', 1210),
  ('SP-M-AROPLATA-N63', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N63', 16500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n63.jpg', 1220),
  ('SP-M-AROPLATA-N64', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N64', 12500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n64.jpg', 1230),
  ('SP-M-AROPLATA-N65', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N65', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n65.jpg', 1240),
  ('SP-M-AROPLATA-N66', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N66', 13900, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n66.jpg', 1250),
  ('SP-M-AROPLATA-N67', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N67', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n67.jpg', 1260),
  ('SP-M-AROPLATA-N68', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N68', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n68.jpg', 1270),
  ('SP-M-AROPLATA-N69', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N69', 13500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n69.jpg', 1280),
  ('SP-M-AROPLATA-N70', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N70', 9500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n70.jpg', 1290),
  ('SP-M-AROPLATA-N71', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N71', 17500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n71.jpg', 1300),
  ('SP-M-AROPLATA-N72', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N72', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n72.jpg', 1310),
  ('SP-M-AROPLATA-N73', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N73', 13500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n73.jpg', 1320),
  ('SP-M-AROPLATA-N74', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N74', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n74.jpg', 1330),
  ('SP-M-AROPLATA-N75', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N75', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n75.jpg', 1340),
  ('SP-M-AROPLATA-N76', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N76', 13500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n76.jpg', 1350),
  ('SP-M-AROPLATA-N77', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N77', 11500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n77.jpg', 1360),
  ('SP-M-AROPLATA-N78', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N78', 8500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n78.jpg', 1370),
  ('SP-M-AROPLATA-N79', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N79', 12500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n79.jpg', 1380),
  ('SP-M-AROPLATA-N80', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N80', 12500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n80.jpg', 1390),
  ('SP-M-AROPLATA-N81', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N81', 16500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n81.jpg', 1400),
  ('SP-M-AROPLATA-N82', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N82', 8500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n82.jpg', 1410),
  ('SP-M-AROPLATA-N83', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N83', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n83.jpg', 1420),
  ('SP-M-AROPLATA-N84', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N84', 19500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n84.jpg', 1430),
  ('SP-M-AROPLATA-N85', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N85', 19500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n85.jpg', 1440),
  ('SP-M-AROPLATA-N86', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N86', 17500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n86.jpg', 1450),
  ('SP-M-AROPLATA-N87', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N87', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n87.jpg', 1460),
  ('SP-M-AROPLATA-N88', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N88', null, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n88.jpg', 1470),
  ('SP-M-AROPLATA-N90', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N90', 13200, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n90.jpg', 1480),
  ('SP-M-AROPLATA-N91', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N91', 14500, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n91.jpg', 1490),
  ('SP-M-AROPLATA-N92', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N92', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n92.jpg', 1500),
  ('SP-M-AROPLATA-N93', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N93', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n93.jpg', 1510),
  ('SP-M-AROPLATA-N94', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N94', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n94.jpg', 1520),
  ('SP-M-AROPLATA-N95', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N95', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n95.jpg', 1530),
  ('SP-M-AROPLATA-N96', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N96', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n96.jpg', 1540),
  ('SP-M-AROPLATA-N97', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N97', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n97.jpg', 1550),
  ('SP-M-AROPLATA-N98', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N98', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n98.jpg', 1560),
  ('SP-M-AROPLATA-N99', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N99', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n99.jpg', 1570),
  ('SP-M-AROPLATA-N100', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N100', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n100.jpg', 1580),
  ('SP-M-AROPLATA-N101', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N101', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n101.jpg', 1590),
  ('SP-M-AROPLATA-N102', 'mujer', 'Aros', 'Plata 925', 'Aro de plata 925 · N102', 12000, null, 'Aro de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroplata-n102.jpg', 1600),
  ('SP-M-AROACERO-N01', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N01', 5800, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n01.jpg', 1610),
  ('SP-M-AROACERO-N02', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N02', 7800, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n02.jpg', 1620),
  ('SP-M-AROACERO-N03', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N03', 11800, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n03.jpg', 1630),
  ('SP-M-AROACERO-N04', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N04', 6800, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n04.jpg', 1640),
  ('SP-M-AROACERO-N05', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N05', 6500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n05.jpg', 1650),
  ('SP-M-AROACERO-N06', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N06', 10500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n06.jpg', 1660),
  ('SP-M-AROACERO-N07', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N07', 8800, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n07.jpg', 1670),
  ('SP-M-AROACERO-N08', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N08', 8800, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n08.jpg', 1680),
  ('SP-M-AROACERO-N09', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N09', 13500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n09.jpg', 1690),
  ('SP-M-AROACERO-N10', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N10', 12500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n10.jpg', 1700),
  ('SP-M-AROACERO-N11', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N11', 12500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n11.jpg', 1710),
  ('SP-M-AROACERO-N12', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N12', 12500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n12.jpg', 1720),
  ('SP-M-AROACERO-N13', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N13', 13500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n13.jpg', 1730),
  ('SP-M-AROACERO-N14', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N14', 13500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n14.jpg', 1740),
  ('SP-M-AROACERO-N15', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N15', 11500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n15.jpg', 1750),
  ('SP-M-AROACERO-N16', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N16', 12500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n16.jpg', 1760),
  ('SP-M-AROACERO-N17', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N17', 12500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n17.jpg', 1770),
  ('SP-M-AROACERO-N18', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N18', 7500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n18.jpg', 1780),
  ('SP-M-AROACERO-N19', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N19', 12500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n19.jpg', 1790),
  ('SP-M-AROACERO-N20', 'mujer', 'Aros', 'Acero blanco', 'Aro de acero blanco · N20', 12500, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aroacero-n20.jpg', 1800),
  ('SP-M-AROS-01', 'mujer', 'Aros', 'Acero blanco', 'Aros', 4800, null, 'Aro de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/aros/sp-m-aros-01.jpg', 1810),
  ('SP-M-CADPLATA-N01', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N01', 37500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n01.jpg', 1820),
  ('SP-M-CADPLATA-N02', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N02', 55500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n02.jpg', 1830),
  ('SP-M-CADPLATA-N03', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N03', 59500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n03.jpg', 1840),
  ('SP-M-CADPLATA-N04', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N04', 25800, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n04.jpg', 1850),
  ('SP-M-CADPLATA-N06', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N06', 24000, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n06.jpg', 1860),
  ('SP-M-CADPLATA-N07', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N07', 41500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n07.jpg', 1870),
  ('SP-M-CADPLATA-N08', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N08', 3500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n08.jpg', 1880),
  ('SP-M-CADPLATA-N09', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N09', 35500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n09.jpg', 1890),
  ('SP-M-CADPLATA-N10', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N10', 35500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n10.jpg', 1900),
  ('SP-M-CADPLATA-N11', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N11', 36800, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n11.jpg', 1910),
  ('SP-M-CADPLATA-N12', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N12', 35500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n12.jpg', 1920),
  ('SP-M-CADPLATA-N13', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N13', 35500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n13.jpg', 1930),
  ('SP-M-CADPLATA-N14', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N14', 35500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n14.jpg', 1940),
  ('SP-M-CADPLATA-N15', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N15', 85700, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n15.jpg', 1950),
  ('SP-M-CADPLATA-N015', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N015', 23900, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n015.jpg', 1960),
  ('SP-M-CADPLATA-N16', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N16', 14800, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n16.jpg', 1970),
  ('SP-M-CADPLATA-N17', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N17', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n17.jpg', 1980),
  ('SP-M-CADPLATA-N18', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N18', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n18.jpg', 1990),
  ('SP-M-CADPLATA-N19', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N19', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n19.jpg', 2000),
  ('SP-M-CADPLATA-N020', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N020', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n020.jpg', 2010),
  ('SP-M-CADPLATA-N21', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N21', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n21.jpg', 2020),
  ('SP-M-CADPLATA-N22', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N22', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n22.jpg', 2030),
  ('SP-M-CADPLATA-N23', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N23', 31500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n23.jpg', 2040),
  ('SP-M-CADPLATA-N24', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N24', 35500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n24.jpg', 2050),
  ('SP-M-CADPLATA-N25', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N25', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n25.jpg', 2060),
  ('SP-M-CADPLATA-N26', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N26', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n26.jpg', 2070),
  ('SP-M-CADPLATA-N27', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N27', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n27.jpg', 2080),
  ('SP-M-CADPLATA-N28', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N28', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n28.jpg', 2090),
  ('SP-M-CADPLATA-N29', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N29', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n29.jpg', 2100),
  ('SP-M-CADPLATA-N30', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N30', 31200, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n30.jpg', 2110),
  ('SP-M-CADPLATA-N31', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N31', 29500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n31.jpg', 2120),
  ('SP-M-CADPLATA-N32', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N32', 27000, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n32.jpg', 2130),
  ('SP-M-CADPLATA-N33', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N33', 43500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n33.jpg', 2140),
  ('SP-M-CADPLATA-N34', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N34', 84500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n34.jpg', 2150),
  ('SP-M-CADPLATA-N35', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N35', 63500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n35.jpg', 2160),
  ('SP-M-CADPLATA-N36', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N36', 29500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n36.jpg', 2170),
  ('SP-M-CADPLATA-N37', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N37', 33500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n37.jpg', 2180),
  ('SP-M-CADPLATA-N38', 'mujer', 'Cadenas', 'Plata 925', 'Cadena de plata 925 · N38', 38500, null, 'Cadena de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadplata-n38.jpg', 2190),
  ('SP-M-CADACERO-N01', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N01', 17500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n01.jpg', 2200),
  ('SP-M-CADACERO-N02', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N02', 19500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n02.jpg', 2210),
  ('SP-M-CADACERO-N03', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N03', 19500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n03.jpg', 2220),
  ('SP-M-CADACERO-N04', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N04', 19500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n04.jpg', 2230),
  ('SP-M-CADACERO-N05', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N05', 15500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n05.jpg', 2240),
  ('SP-M-CADACERO-N06', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N06', 17500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n06.jpg', 2250),
  ('SP-M-CADACERO-N07', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N07', 17500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n07.jpg', 2260),
  ('SP-M-CADACERO-N08', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N08', 17500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n08.jpg', 2270),
  ('SP-M-CADACERO-N09', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N09', 19500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n09.jpg', 2280),
  ('SP-M-CADACERO-N10', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N10', 16500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n10.jpg', 2290),
  ('SP-M-CADACERO-N11', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N11', 16500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n11.jpg', 2300),
  ('SP-M-CADACERO-N12', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N12', 16500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n12.jpg', 2310),
  ('SP-M-CADACERO-N13', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N13', 16500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n13.jpg', 2320),
  ('SP-M-CADACERO-N14', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N14', 16500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n14.jpg', 2330),
  ('SP-M-CADACERO-N15', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N15', 19500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n15.jpg', 2340),
  ('SP-M-CADACERO-N16', 'mujer', 'Cadenas', 'Acero blanco', 'Cadena de acero blanco · N16', 42500, null, 'Cadena de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadacero-n16.jpg', 2350),
  ('SP-M-CADAQ01', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ01', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq01.jpg', 2360),
  ('SP-M-CADAQ02', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ02', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq02.jpg', 2370),
  ('SP-M-CADAQ03', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ03', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq03.jpg', 2380),
  ('SP-M-CADAQ04', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ04', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq04.jpg', 2390),
  ('SP-M-CADAQ05', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ05', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq05.jpg', 2400),
  ('SP-M-CADAQ06', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ06', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq06.jpg', 2410),
  ('SP-M-CADAQ07', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ07', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq07.jpg', 2420),
  ('SP-M-CADAQ08', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ08', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq08.jpg', 2430),
  ('SP-M-CADAQ09', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ09', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq09.jpg', 2440),
  ('SP-M-CADAQ10', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ10', 6900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq10.jpg', 2450),
  ('SP-M-CADAQ11', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ11', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq11.jpg', 2460),
  ('SP-M-CADAQ12', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ12', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq12.jpg', 2470),
  ('SP-M-CADAQ13', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ13', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq13.jpg', 2480),
  ('SP-M-CADAQ14', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ14', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq14.jpg', 2490),
  ('SP-M-CADAQ15', 'mujer', 'Cadenas', 'Acero quirúrgico', 'Cadena de acero quirúrgico · CADAQ15', 11900, null, 'Cadena de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/cadenas/sp-m-cadaq15.jpg', 2500),
  ('SP-M-ACCES-LL01', 'mujer', 'Llaveros', null, 'Llavero · LL01', null, null, 'Llavero. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/llaveros/sp-m-acces-ll01.jpg', 2510),
  ('SP-M-ACCES-LL02', 'mujer', 'Llaveros', null, 'Llavero · LL02', null, null, 'Llavero. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/llaveros/sp-m-acces-ll02.jpg', 2520),
  ('SP-M-ACCES-T01', 'mujer', 'Llaveros', null, 'Llavero · T01', null, null, 'Llavero. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/llaveros/sp-m-acces-t01.jpg', 2530),
  ('SP-M-M01', 'mujer', 'Marroquinería', null, 'Marroquinería · M01', 54000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m01.jpg', 2540),
  ('SP-M-M02', 'mujer', 'Marroquinería', null, 'Marroquinería · M02', 54000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m02.jpg', 2550),
  ('SP-M-M03', 'mujer', 'Marroquinería', null, 'Marroquinería · M03', 59000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m03.jpg', 2560),
  ('SP-M-M04', 'mujer', 'Marroquinería', null, 'Marroquinería · M04', 59000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m04.jpg', 2570),
  ('SP-M-M05', 'mujer', 'Marroquinería', null, 'Marroquinería · M05', 60000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m05.jpg', 2580),
  ('SP-M-M06', 'mujer', 'Marroquinería', null, 'Marroquinería · M06', 64000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m06.jpg', 2590),
  ('SP-M-M07', 'mujer', 'Marroquinería', null, 'Marroquinería · M07', 64000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m07.jpg', 2600),
  ('SP-M-M08', 'mujer', 'Marroquinería', null, 'Marroquinería · M08', 64000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m08.jpg', 2610),
  ('SP-M-M09', 'mujer', 'Marroquinería', null, 'Marroquinería · M09', 46000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m09.jpg', 2620),
  ('SP-M-M10', 'mujer', 'Marroquinería', null, 'Marroquinería · M10', 46000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m10.jpg', 2630),
  ('SP-M-M11', 'mujer', 'Marroquinería', null, 'Marroquinería · M11', 96000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m11.jpg', 2640),
  ('SP-M-M12', 'mujer', 'Marroquinería', null, 'Marroquinería · M12', 96000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m12.jpg', 2650),
  ('SP-M-M13', 'mujer', 'Marroquinería', null, 'Marroquinería · M13', 96000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m13.jpg', 2660),
  ('SP-M-M14', 'mujer', 'Marroquinería', null, 'Marroquinería · M14', 58000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m14.jpg', 2670),
  ('SP-M-M15', 'mujer', 'Marroquinería', null, 'Marroquinería · M15', 58000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m15.jpg', 2680),
  ('SP-M-M16', 'mujer', 'Marroquinería', null, 'Marroquinería · M16', 40000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m16.jpg', 2690),
  ('SP-M-M17', 'mujer', 'Marroquinería', null, 'Marroquinería · M17', 40000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m17.jpg', 2700),
  ('SP-M-M18', 'mujer', 'Marroquinería', null, 'Marroquinería · M18', 63000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m18.jpg', 2710),
  ('SP-M-M19', 'mujer', 'Marroquinería', null, 'Marroquinería · M19', 63000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m19.jpg', 2720),
  ('SP-M-M20', 'mujer', 'Marroquinería', null, 'Marroquinería · M20', 69000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m20.jpg', 2730),
  ('SP-M-M21', 'mujer', 'Marroquinería', null, 'Marroquinería · M21', 69000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m21.jpg', 2740),
  ('SP-M-M22', 'mujer', 'Marroquinería', null, 'Marroquinería · M22', 69000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m22.jpg', 2750),
  ('SP-M-M23', 'mujer', 'Marroquinería', null, 'Marroquinería · M23', 90000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m23.jpg', 2760),
  ('SP-M-M24', 'mujer', 'Marroquinería', null, 'Marroquinería · M24', 69000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m24.jpg', 2770),
  ('SP-M-M25', 'mujer', 'Marroquinería', null, 'Marroquinería · M25', 69000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m25.jpg', 2780),
  ('SP-M-M26', 'mujer', 'Marroquinería', null, 'Marroquinería · M26', 65000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m26.jpg', 2790),
  ('SP-M-M27', 'mujer', 'Marroquinería', null, 'Marroquinería · M27', 65000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m27.jpg', 2800),
  ('SP-M-M28', 'mujer', 'Marroquinería', null, 'Marroquinería · M28', 55000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m28.jpg', 2810),
  ('SP-M-M29', 'mujer', 'Marroquinería', null, 'Marroquinería · M29', 55, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m29.jpg', 2820),
  ('SP-M-M30', 'mujer', 'Marroquinería', null, 'Marroquinería · M30', 99000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m30.jpg', 2830),
  ('SP-M-M31', 'mujer', 'Marroquinería', null, 'Marroquinería · M31', 75000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m31.jpg', 2840),
  ('SP-M-M32', 'mujer', 'Marroquinería', null, 'Marroquinería · M32', 75000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m32.jpg', 2850),
  ('SP-M-M33', 'mujer', 'Marroquinería', null, 'Marroquinería · M33', 45000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m33.jpg', 2860),
  ('SP-M-M34', 'mujer', 'Marroquinería', null, 'Marroquinería · M34', 45000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m34.jpg', 2870),
  ('SP-M-M35', 'mujer', 'Marroquinería', null, 'Marroquinería · M35', 45000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m35.jpg', 2880),
  ('SP-M-M36', 'mujer', 'Marroquinería', null, 'Marroquinería · M36', 45000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m36.jpg', 2890),
  ('SP-M-M37', 'mujer', 'Marroquinería', null, 'Marroquinería · M37', 45000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m37.jpg', 2900),
  ('SP-M-M38', 'mujer', 'Marroquinería', null, 'Marroquinería · M38', 90000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m38.jpg', 2910),
  ('SP-M-M39', 'mujer', 'Marroquinería', null, 'Marroquinería · M39', 90000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m39.jpg', 2920),
  ('SP-M-M40', 'mujer', 'Marroquinería', null, 'Marroquinería · M40', 90000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m40.jpg', 2930),
  ('SP-M-M41', 'mujer', 'Marroquinería', null, 'Marroquinería · M41', 90000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m41.jpg', 2940),
  ('SP-M-M42', 'mujer', 'Marroquinería', null, 'Marroquinería · M42', 90000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m42.jpg', 2950),
  ('SP-M-M43', 'mujer', 'Marroquinería', null, 'Marroquinería · M43', 25800, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m43.jpg', 2960),
  ('SP-M-M44', 'mujer', 'Marroquinería', null, 'Marroquinería · M44', 28800, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m44.jpg', 2970),
  ('SP-M-M45', 'mujer', 'Marroquinería', null, 'Marroquinería · M45', 28800, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m45.jpg', 2980),
  ('SP-M-M46', 'mujer', 'Marroquinería', null, 'Marroquinería · M46', 28800, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m46.jpg', 2990),
  ('SP-M-M47', 'mujer', 'Marroquinería', null, 'Marroquinería · M47', 47000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m47.jpg', 3000),
  ('SP-M-M48', 'mujer', 'Marroquinería', null, 'Marroquinería · M48', 47000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m48.jpg', 3010),
  ('SP-M-M49', 'mujer', 'Marroquinería', null, 'Marroquinería · M49', 47000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m49.jpg', 3020),
  ('SP-M-M50', 'mujer', 'Marroquinería', null, 'Marroquinería · M50', 49000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m50.jpg', 3030),
  ('SP-M-M51', 'mujer', 'Marroquinería', null, 'Marroquinería · M51', 49000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m51.jpg', 3040),
  ('SP-M-M52', 'mujer', 'Marroquinería', null, 'Marroquinería · M52', 63000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m52.jpg', 3050),
  ('SP-M-M53', 'mujer', 'Marroquinería', null, 'Marroquinería · M53', 49000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m53.jpg', 3060),
  ('SP-M-M54', 'mujer', 'Marroquinería', null, 'Marroquinería · M54', 63000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m54.jpg', 3070),
  ('SP-M-M55', 'mujer', 'Marroquinería', null, 'Marroquinería · M55', 47000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m55.jpg', 3080),
  ('SP-M-M56', 'mujer', 'Marroquinería', null, 'Marroquinería · M56', 47000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m56.jpg', 3090),
  ('SP-M-M57', 'mujer', 'Marroquinería', null, 'Marroquinería · M57', 47000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m57.jpg', 3100),
  ('SP-M-M58', 'mujer', 'Marroquinería', null, 'Marroquinería · M58', 47000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m58.jpg', 3110),
  ('SP-M-M59', 'mujer', 'Marroquinería', null, 'Marroquinería · M59', 66000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m59.jpg', 3120),
  ('SP-M-M60', 'mujer', 'Marroquinería', null, 'Marroquinería · M60', 66000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m60.jpg', 3130),
  ('SP-M-M61', 'mujer', 'Marroquinería', null, 'Marroquinería · M61', 66000, null, 'Marroquinería. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/marroquineria/sp-m-m61.jpg', 3140),
  ('SP-M-ACCES-MINI01', 'mujer', 'Neceser', null, 'Neceser · MINI01', 11000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-acces-mini01.jpg', 3150),
  ('SP-M-ACCES-N01', 'mujer', 'Neceser', null, 'Neceser · N01', null, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-acces-n01.jpg', 3160),
  ('SP-M-ACCES-N02', 'mujer', 'Neceser', null, 'Neceser · N02', null, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-acces-n02.jpg', 3170),
  ('SP-M-ACCES-N03', 'mujer', 'Neceser', null, 'Neceser · N03', null, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-acces-n03.jpg', 3180),
  ('SP-M-NECC-N02', 'mujer', 'Neceser', null, 'Neceser · N02', 24000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-necc-n02.jpg', 3190),
  ('SP-M-NECC-N05', 'mujer', 'Neceser', null, 'Neceser · N05', 24000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-necc-n05.jpg', 3200),
  ('SP-M-NECC-N06', 'mujer', 'Neceser', null, 'Neceser · N06', 24000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-necc-n06.jpg', 3210),
  ('SP-M-NECC-N07', 'mujer', 'Neceser', null, 'Neceser · N07', 24000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-necc-n07.jpg', 3220),
  ('SP-M-NECC-N08', 'mujer', 'Neceser', null, 'Neceser · N08', 24000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-necc-n08.jpg', 3230),
  ('SP-M-NECC-N09', 'mujer', 'Neceser', null, 'Neceser · N09', 24000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-necc-n09.jpg', 3240),
  ('SP-M-NECC-N10', 'mujer', 'Neceser', null, 'Neceser · N10', 24000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/neceser/sp-m-necc-n10.jpg', 3250),
  ('SP-M-ACCES-P01', 'mujer', 'Pañuelos', null, 'Pañuelo · P01', 22000, null, 'Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/panuelos/sp-m-acces-p01.jpg', 3260),
  ('SP-M-ACCES-P02', 'mujer', 'Pañuelos', null, 'Pañuelo · P02', 11500, null, 'Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/panuelos/sp-m-acces-p02.jpg', 3270),
  ('SP-M-ACCES-P03', 'mujer', 'Pañuelos', null, 'Pañuelo · P03', 11500, null, 'Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/panuelos/sp-m-acces-p03.jpg', 3280),
  ('SP-M-ACCES-P04', 'mujer', 'Pañuelos', null, 'Pañuelo · P04', 22000, null, 'Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/panuelos/sp-m-acces-p04.jpg', 3290),
  ('SP-M-ACCES-P05', 'mujer', 'Pañuelos', null, 'Pañuelo · P05', 22000, null, 'Pañuelo. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/panuelos/sp-m-acces-p05.jpg', 3300),
  ('SP-M-PLAY01', 'mujer', 'Playeros', null, 'Playero · PLAY01', 58000, null, 'Playero. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/playeros/sp-m-play01.jpg', 3310),
  ('SP-M-PLAY02', 'mujer', 'Playeros', null, 'Playero · PLAY02', 58000, null, 'Playero. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/playeros/sp-m-play02.jpg', 3320),
  ('SP-M-PLAY03', 'mujer', 'Playeros', null, 'Playero · PLAY03', 58000, null, 'Playero. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/playeros/sp-m-play03.jpg', 3330),
  ('SP-M-PLAY04', 'mujer', 'Playeros', null, 'Playero · PLAY04', 58000, null, 'Playero. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/playeros/sp-m-play04.jpg', 3340),
  ('SP-M-PLAY05', 'mujer', 'Playeros', null, 'Playero · PLAY05', 58000, null, 'Playero. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/playeros/sp-m-play05.jpg', 3350),
  ('SP-M-ACCES-PORTA02', 'mujer', 'Portatutti', null, 'Portatutti · PORTA02', null, null, 'Portatutti. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/portatutti/sp-m-acces-porta02.jpg', 3360),
  ('SP-M-ACCES-PORTAT03', 'mujer', 'Portatutti', null, 'Portatutti · PORTAT03', null, null, 'Portatutti. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/portatutti/sp-m-acces-portat03.jpg', 3370),
  ('SP-M-PULS-08', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera 08', null, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-08.jpg', 3380),
  ('SP-M-PULS-09', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera 09', null, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-09.jpg', 3390),
  ('SP-M-PULS-10', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera 10', null, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-10.jpg', 3400),
  ('SP-M-PULS-11', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera 11', null, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-11.jpg', 3410),
  ('SP-M-PULS-P01', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P01', 27000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p01.jpg', 3420),
  ('SP-M-PULS-P02', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P02', 35000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p02.jpg', 3430),
  ('SP-M-PULS-P03', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P03', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p03.jpg', 3440),
  ('SP-M-PULS-P04', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P04', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p04.jpg', 3450),
  ('SP-M-PULS-P05', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P05', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p05.jpg', 3460),
  ('SP-M-PULS-P06', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P06', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p06.jpg', 3470),
  ('SP-M-PULS-P07', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P07', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p07.jpg', 3480),
  ('SP-M-PULS-P08', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P08', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p08.jpg', 3490),
  ('SP-M-PULS-P09', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P09', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p09.jpg', 3500),
  ('SP-M-PULS-P10', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P10', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p10.jpg', 3510),
  ('SP-M-PULS-P11', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P11', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p11.jpg', 3520),
  ('SP-M-PULS-P12', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P12', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p12.jpg', 3530),
  ('SP-M-PULS-P13', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P13', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p13.jpg', 3540),
  ('SP-M-PULS-P14', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P14', 32000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p14.jpg', 3550),
  ('SP-M-PULS-P15', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P15', 69500, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p15.jpg', 3560),
  ('SP-M-PULS-P16', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P16', 78500, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p16.jpg', 3570),
  ('SP-M-PULS-P17', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P17', 18000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p17.jpg', 3580),
  ('SP-M-PULS-P18', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P18', 28500, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p18.jpg', 3590),
  ('SP-M-PULS-P19', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P19', 68900, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p19.jpg', 3600),
  ('SP-M-PULS-P20', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P20', 72500, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p20.jpg', 3610),
  ('SP-M-PULS-P21', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P21', 18000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p21.jpg', 3620),
  ('SP-M-PULS-P23', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P23', 52500, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p23.jpg', 3630),
  ('SP-M-PULS-P24', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P24', 62000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p24.jpg', 3640),
  ('SP-M-PULS-P25', 'mujer', 'Pulseras', 'Plata 925', 'Pulsera de plata 925 · P25', 25000, null, 'Pulsera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-p25.jpg', 3650),
  ('SP-M-PULS-AB01', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB01', 15900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab01.jpg', 3660),
  ('SP-M-PULS-AB02', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB02', 15900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab02.jpg', 3670),
  ('SP-M-PULS-AB03', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB03', 15900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab03.jpg', 3680),
  ('SP-M-PULS-AB04', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB04', 15900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab04.jpg', 3690),
  ('SP-M-PULS-AB05', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB05', 15900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab05.jpg', 3700),
  ('SP-M-PULS-AB06', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB06', 15900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab06.jpg', 3710),
  ('SP-M-PULS-AB08', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB08', 15900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab08.jpg', 3720),
  ('SP-M-PULS-AB09', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB09', 20900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab09.jpg', 3730),
  ('SP-M-PULS-AB10', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB10', 19800, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab10.jpg', 3740),
  ('SP-M-PULS-AB11', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB11', 17900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab11.jpg', 3750),
  ('SP-M-PULS-AB12', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB12', 17900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab12.jpg', 3760),
  ('SP-M-PULS-AB13', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB13', 13900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab13.jpg', 3770),
  ('SP-M-PULS-AB14', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB14', 17900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab14.jpg', 3780),
  ('SP-M-PULS-AB015', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB015', 15900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab015.jpg', 3790),
  ('SP-M-PULS-AB016', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB016', 13900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab016.jpg', 3800),
  ('SP-M-PULS-AB017', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB017', 13900, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab017.jpg', 3810),
  ('SP-M-PULS-AB18', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB18', 13500, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab18.jpg', 3820),
  ('SP-M-PULS-AB19', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB19', 13500, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab19.jpg', 3830),
  ('SP-M-PULS-AB20', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB20', 13500, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab20.jpg', 3840),
  ('SP-M-PULS-AB21', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB21', 13500, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab21.jpg', 3850),
  ('SP-M-PULS-AB22', 'mujer', 'Pulseras', 'Acero blanco', 'Pulsera de acero blanco · AB22', 13500, null, 'Pulsera de acero blanco. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-ab22.jpg', 3860),
  ('SP-M-PULS-01', 'mujer', 'Pulseras', 'Acero quirúrgico', 'Pulse', 4800, null, 'Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-01.jpg', 3870),
  ('SP-M-PULS-02', 'mujer', 'Pulseras', 'Acero quirúrgico', 'Pulse ola', 4500, null, 'Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-02.jpg', 3880),
  ('SP-M-PULS-03', 'mujer', 'Pulseras', 'Acero quirúrgico', 'Pulsera', 4000, null, 'Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-03.jpg', 3890),
  ('SP-M-PULS-04', 'mujer', 'Pulseras', 'Acero quirúrgico', 'Pulsera', 9600, null, 'Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-04.jpg', 3900),
  ('SP-M-PULS-05', 'mujer', 'Pulseras', 'Acero quirúrgico', 'Pulsera simple', 3800, null, 'Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-05.jpg', 3910),
  ('SP-M-PULS-06', 'mujer', 'Pulseras', 'Acero quirúrgico', 'Pulseras corona', 4300, null, 'Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-06.jpg', 3920),
  ('SP-M-PULS-07', 'mujer', 'Pulseras', 'Acero quirúrgico', 'Pulseras hombre', 4000, null, 'Pulsera de acero quirúrgico. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/pulseras/sp-m-puls-07.jpg', 3930),
  ('SP-M-R01', 'mujer', 'Ruanas', null, 'Ruana · R01', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r01.jpg', 3940),
  ('SP-M-R02', 'mujer', 'Ruanas', null, 'Ruana · R02', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r02.jpg', 3950),
  ('SP-M-R03', 'mujer', 'Ruanas', null, 'Ruana · R03', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r03.jpg', 3960),
  ('SP-M-R04', 'mujer', 'Ruanas', null, 'Ruana · R04', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r04.jpg', 3970),
  ('SP-M-R05', 'mujer', 'Ruanas', null, 'Ruana · R05', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r05.jpg', 3980),
  ('SP-M-R06', 'mujer', 'Ruanas', null, 'Ruana · R06', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r06.jpg', 3990),
  ('SP-M-R07', 'mujer', 'Ruanas', null, 'Ruana · R07', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r07.jpg', 4000),
  ('SP-M-R08', 'mujer', 'Ruanas', null, 'Ruana · R08', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r08.jpg', 4010),
  ('SP-M-R09', 'mujer', 'Ruanas', null, 'Ruana · R09', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r09.jpg', 4020),
  ('SP-M-R10', 'mujer', 'Ruanas', null, 'Ruana · R10', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r10.jpg', 4030),
  ('SP-M-R11', 'mujer', 'Ruanas', null, 'Ruana · R11', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r11.jpg', 4040),
  ('SP-M-R12', 'mujer', 'Ruanas', null, 'Ruana · R12', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r12.jpg', 4050),
  ('SP-M-R13', 'mujer', 'Ruanas', null, 'Ruana · R13', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r13.jpg', 4060),
  ('SP-M-R14', 'mujer', 'Ruanas', null, 'Ruana · R14', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r14.jpg', 4070),
  ('SP-M-R15', 'mujer', 'Ruanas', null, 'Ruana · R15', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r15.jpg', 4080),
  ('SP-M-R16', 'mujer', 'Ruanas', null, 'Ruana · R16', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r16.jpg', 4090),
  ('SP-M-R17', 'mujer', 'Ruanas', null, 'Ruana · R17', 20000, null, 'Ruana. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/ruanas/sp-m-r17.jpg', 4100),
  ('SP-M-TOB-T01', 'mujer', 'Tobilleras', 'Plata 925', 'Tobillera de plata 925 · T01', 9500, null, 'Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/tobilleras/sp-m-tob-t01.jpg', 4110),
  ('SP-M-TOB-T02', 'mujer', 'Tobilleras', 'Plata 925', 'Tobillera de plata 925 · T02', 19500, null, 'Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/tobilleras/sp-m-tob-t02.jpg', 4120),
  ('SP-M-TOB-T03', 'mujer', 'Tobilleras', 'Plata 925', 'Tobillera de plata 925 · T03', 38500, null, 'Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/tobilleras/sp-m-tob-t03.jpg', 4130),
  ('SP-M-TOB-T04', 'mujer', 'Tobilleras', 'Plata 925', 'Tobillera de plata 925 · T04', 38500, null, 'Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/tobilleras/sp-m-tob-t04.jpg', 4140),
  ('SP-M-TOB-T05', 'mujer', 'Tobilleras', 'Plata 925', 'Tobillera de plata 925 · T05', 15500, null, 'Tobillera de plata 925. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/mujer/tobilleras/sp-m-tob-t05.jpg', 4150),
  ('SP-H-BAND-01', 'hombre', 'Bandoleras', null, 'Bandolera negra', null, null, 'Bandolera. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/bandoleras/sp-h-band-01.jpg', 4160),
  ('SP-H-BAND-02', 'hombre', 'Bandoleras', null, 'Bandolera negra con marca', null, null, 'Bandolera. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/bandoleras/sp-h-band-02.jpg', 4170),
  ('SP-H-BAND-03', 'hombre', 'Bandoleras', null, 'Bandolera verde', null, null, 'Bandolera. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/bandoleras/sp-h-band-03.jpg', 4180),
  ('SP-H-BAND-04', 'hombre', 'Bandoleras', null, 'Bandolera morral', 25000, null, 'Bandolera. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/bandoleras/sp-h-band-04.jpg', 4190),
  ('SP-H-GORR-01', 'hombre', 'Gorras', null, 'Gorra circulo', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-01.jpg', 4200),
  ('SP-H-GORR-02', 'hombre', 'Gorras', null, 'Gorra hood gris', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-02.jpg', 4210),
  ('SP-H-GORR-03', 'hombre', 'Gorras', null, 'Gorra hood', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-03.jpg', 4220),
  ('SP-H-GORR-04', 'hombre', 'Gorras', null, 'Gorra negra con blanca', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-04.jpg', 4230),
  ('SP-H-GORR-05', 'hombre', 'Gorras', null, 'Gorra negra', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-05.jpg', 4240),
  ('SP-H-GORR-06', 'hombre', 'Gorras', null, 'Gorra con rojo', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-06.jpg', 4250),
  ('SP-H-GORR-07', 'hombre', 'Gorras', null, 'Gorra 07', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-07.jpg', 4260),
  ('SP-H-GORR-08', 'hombre', 'Gorras', null, 'Gorra 08', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-08.jpg', 4270),
  ('SP-H-GORR-09', 'hombre', 'Gorras', null, 'Gorra 09', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-09.jpg', 4280),
  ('SP-H-GORR-10', 'hombre', 'Gorras', null, 'Gorra 10', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-10.jpg', 4290),
  ('SP-H-GORR-11', 'hombre', 'Gorras', null, 'Gorra 11', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-11.jpg', 4300),
  ('SP-H-GORR-12', 'hombre', 'Gorras', null, 'Gorra 12', null, null, 'Gorra. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/gorras/sp-h-gorr-12.jpg', 4310),
  ('SP-H-NECE-01', 'hombre', 'Neceser', null, 'Neceser 01', 26000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/neceser/sp-h-nece-01.jpg', 4320),
  ('SP-H-NECE-02', 'hombre', 'Neceser', null, 'Neceser 02', null, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/neceser/sp-h-nece-02.jpg', 4330),
  ('SP-H-NECE-03', 'hombre', 'Neceser', null, 'Neceser 03', null, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/neceser/sp-h-nece-03.jpg', 4340),
  ('SP-H-NECE-04', 'hombre', 'Neceser', null, 'Neceser 04', null, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/neceser/sp-h-nece-04.jpg', 4350),
  ('SP-H-NECE-05', 'hombre', 'Neceser', null, 'Neceser duo', 27000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/neceser/sp-h-nece-05.jpg', 4360),
  ('SP-H-NECE-06', 'hombre', 'Neceser', null, 'Neceser XL', 27000, null, 'Neceser. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/neceser/sp-h-nece-06.jpg', 4370),
  ('SP-H-PILU-01', 'hombre', 'Pilusos', null, 'Piluso', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-01.jpg', 4380),
  ('SP-H-PILU-02', 'hombre', 'Pilusos', null, 'Piluso 02', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-02.jpg', 4390),
  ('SP-H-PILU-03', 'hombre', 'Pilusos', null, 'Piluso 03', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-03.jpg', 4400),
  ('SP-H-PILU-04', 'hombre', 'Pilusos', null, 'Piluso 04', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-04.jpg', 4410),
  ('SP-H-PILU-05', 'hombre', 'Pilusos', null, 'Piluso 05', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-05.jpg', 4420),
  ('SP-H-PILU-06', 'hombre', 'Pilusos', null, 'Piluso 06', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-06.jpg', 4430),
  ('SP-H-PILU-07', 'hombre', 'Pilusos', null, 'Piluso 07', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-07.jpg', 4440),
  ('SP-H-PILU-08', 'hombre', 'Pilusos', null, 'Piluso 08', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-08.jpg', 4450),
  ('SP-H-PILU-09', 'hombre', 'Pilusos', null, 'Piluso 09', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-09.jpg', 4460),
  ('SP-H-PILU-10', 'hombre', 'Pilusos', null, 'Piluso 10', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-10.jpg', 4470),
  ('SP-H-PILU-11', 'hombre', 'Pilusos', null, 'Piluso 11', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-11.jpg', 4480),
  ('SP-H-PILU-12', 'hombre', 'Pilusos', null, 'Piluso 12', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-12.jpg', 4490),
  ('SP-H-PILU-13', 'hombre', 'Pilusos', null, 'Piluso 13', null, null, 'Piluso. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/pilusos/sp-h-pilu-13.jpg', 4500),
  ('SP-H-RINO-01', 'hombre', 'Riñoneras', null, 'Riño', 27000, null, 'Riñonera. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/rinoneras/sp-h-rino-01.jpg', 4510),
  ('SP-H-RINO-02', 'hombre', 'Riñoneras', null, 'Riñonera', 22000, null, 'Riñonera. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/rinoneras/sp-h-rino-02.jpg', 4520),
  ('SP-H-RINO-03', 'hombre', 'Riñoneras', null, 'Riñonera', 25000, null, 'Riñonera. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/rinoneras/sp-h-rino-03.jpg', 4530),
  ('SP-M-M46-B', 'hombre', 'Riñoneras', null, 'Riñonera · M46', 45000, null, 'Riñonera. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/hombre/rinoneras/sp-m-m46-b.jpg', 4540),
  ('SP-M-APERS01', 'unisex', 'Anillos personalizados', null, 'Anillo personalizado · APERS01', 117500, null, 'Anillo personalizado. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/anillos-personalizados/sp-m-apers01.jpg', 4550),
  ('SP-M-APERS02', 'unisex', 'Anillos personalizados', null, 'Anillo personalizado · APERS02', null, null, 'Anillo personalizado. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/anillos-personalizados/sp-m-apers02.jpg', 4560),
  ('SP-UPERSONAL', 'unisex', 'Anillos personalizados', null, 'Anillo personalizado · UPERSONAL', null, null, 'Anillo personalizado. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/anillos-personalizados/sp-upersonal.jpg', 4570),
  ('SP-U-CAD-01', 'unisex', 'Cadenas con iniciales', null, 'Cadena con iniciales · 01', null, null, 'Cadena con iniciales. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/cadenas-con-iniciales/sp-u-cad-01.jpg', 4580),
  ('SP-U-CAD-02', 'unisex', 'Cadenas con iniciales', null, 'Cadena con iniciales · 02', null, null, 'Cadena con iniciales. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/cadenas-con-iniciales/sp-u-cad-02.jpg', 4590),
  ('SP-U-CAD-03', 'unisex', 'Cadenas con iniciales', null, 'Cadena con iniciales · 03', null, null, 'Cadena con iniciales. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/cadenas-con-iniciales/sp-u-cad-03.jpg', 4600),
  ('SP-U-CAD-04', 'unisex', 'Cadenas con iniciales', null, 'Cadena con iniciales · 04', 38900, null, 'Cadena con iniciales. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/cadenas-con-iniciales/sp-u-cad-04.jpg', 4610),
  ('SP-U-LAP-01', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 01', 39500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-01.jpg', 4620),
  ('SP-U-LAP-02', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 02', 48600, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-02.jpg', 4630),
  ('SP-U-LAP-03', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 03', 48600, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-03.jpg', 4640),
  ('SP-U-LAP-04', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 04', 19500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-04.jpg', 4650),
  ('SP-U-LAP-05', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 05', 15500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-05.jpg', 4660),
  ('SP-U-LAP-06', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 06', 15500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-06.jpg', 4670),
  ('SP-U-LAP-07', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 07', 19500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-07.jpg', 4680),
  ('SP-U-LAP-08', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 08', 29500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-08.jpg', 4690),
  ('SP-U-LAP-09', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 09', 29500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-09.jpg', 4700),
  ('SP-U-LAP-10', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 10', 39500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-10.jpg', 4710),
  ('SP-U-LAP-11', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 11', 19500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-11.jpg', 4720),
  ('SP-U-LAP-12', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 12', 29500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-12.jpg', 4730),
  ('SP-U-LAP-13', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 13', 19500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-13.jpg', 4740),
  ('SP-U-LAP-14', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 14', 39500, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-14.jpg', 4750),
  ('SP-U-LAP-15', 'unisex', 'Lapiceras personalizadas', null, 'Lapicera personalizada · 15', null, null, 'Lapicera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/lapiceras-personalizadas/sp-u-lap-15.jpg', 4760),
  ('SP-U-MATERO-T01', 'unisex', 'Materos hirus', null, 'Matero hirus · T01', 78000, null, 'Matero hirus. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/materos-hirus/sp-u-matero-t01.jpg', 4770),
  ('SP-U-MATERO-T02', 'unisex', 'Materos hirus', null, 'Matero hirus · T02', 78000, null, 'Matero hirus. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/materos-hirus/sp-u-matero-t02.jpg', 4780),
  ('SP-U-MATERO-T03', 'unisex', 'Materos hirus', null, 'Matero hirus · T03', 78000, null, 'Matero hirus. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/materos-hirus/sp-u-matero-t03.jpg', 4790),
  ('SP-U-PORT-01', 'unisex', 'Porta notebook', null, 'Porta notebook 01', 55200, null, 'Porta notebook. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/porta-notebook/sp-u-port-01.jpg', 4800),
  ('SP-U-PORT-02', 'unisex', 'Porta notebook', null, 'Porta notebook 02', 55200, null, 'Porta notebook. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/porta-notebook/sp-u-port-02.jpg', 4810),
  ('SP-U-PORT-03', 'unisex', 'Porta notebook', null, 'Porta notebook 03', 55200, null, 'Porta notebook. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/porta-notebook/sp-u-port-03.jpg', 4820),
  ('SP-U-PULS-01', 'unisex', 'Pulseras personalizadas', null, 'Pulsera personalizada dijes patitas de perro', null, null, 'Pulsera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/pulseras-personalizadas/sp-u-puls-01.jpg', 4830),
  ('SP-U-PULS-02', 'unisex', 'Pulseras personalizadas', null, 'Pulsera personalizada 02', null, null, 'Pulsera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/pulseras-personalizadas/sp-u-puls-02.jpg', 4840),
  ('SP-U-PULS-03', 'unisex', 'Pulseras personalizadas', null, 'Pulsera personalizada 03', null, null, 'Pulsera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/pulseras-personalizadas/sp-u-puls-03.jpg', 4850),
  ('SP-U-PULS-04', 'unisex', 'Pulseras personalizadas', null, 'Pulsera bebé con detalle en oro', null, null, 'Pulsera personalizada. Consultá por WhatsApp colores, medidas y disponibilidad.', 'fotos/unisex/pulseras-personalizadas/sp-u-puls-04.jpg', 4860)
) as v (codigo, linea, categoria, material, nombre, precio, stock, descripcion, img, orden)
where not exists (select 1 from public.eliminados e where e.codigo = v.codigo)
on conflict (codigo) do update set
  linea     = coalesce(public.productos.linea,     excluded.linea),
  categoria = coalesce(public.productos.categoria, excluded.categoria),
  material  = coalesce(public.productos.material,  excluded.material),
  nombre    = coalesce(public.productos.nombre,    excluded.nombre),
  img       = coalesce(public.productos.img,       excluded.img),
  orden     = coalesce(public.productos.orden,     excluded.orden);

-- =========================================================
-- 9) Para sumar una administradora: crear el usuario en
--    Authentication → Users → Add user, y después ejecutar
--    (cambiando el email por el de ella):
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'email-de-la-vendedora@ejemplo.com'
-- on conflict do nothing;
-- =========================================================
