/* SP Joyas — Genera supabase/setup.sql a partir del catálogo de productos.js.
   Lo ejecuta importar-fotos.js; también se puede correr solo:  node herramientas/generar-sql.js

   El SQL es "idempotente": se puede ejecutar todas las veces que haga falta.
   - Crea lo que falta (tabla, columnas, permisos, espacio de fotos).
   - Agrega productos nuevos.
   - En productos que ya existen NO pisa lo que cargó la vendedora
     (precio, stock, descripción, nombre, foto, visible): solo completa datos vacíos. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "productos.js"), "utf8") + ";this.c=CATALOGO;this.o=CONFIG.oferta;", ctx);

const q = s => (s === null || s === undefined || s === "") ? "null" : "'" + String(s).replace(/'/g, "''") + "'";
const num = n => (typeof n === "number" ? n : "null");
const filas = [];
let orden = 0;
for (const l of ctx.c) for (const s of l.subcategorias) for (const p of s.productos) {
  orden += 10;
  filas.push(`  (${q(p.codigo)}, ${q(l.id)}, ${q(s.nombre)}, ${q(p.material)}, ${q(p.nombre)}, ${num(p.precio)}, ${num(p.stock)}, ${q(p.desc)}, ${q(p.img)}, ${orden})`);
}

const sql = `-- =========================================================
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
values (1, ${q(ctx.o.nombre)}, ${q(ctx.o.descripcion)}, array[${ctx.o.incluye.map(q).join(", ")}]::text[],
        ${num(ctx.o.precioSeparado)}, ${num(ctx.o.precioCombo)}, ${q(ctx.o.img)})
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

-- 8) Productos del catálogo (${filas.length}).
--    Los que ya existen solo completan los datos que estén vacíos.
--    Los que la vendedora eliminó desde el panel NO se vuelven a crear.
insert into public.productos (codigo, linea, categoria, material, nombre, precio, stock, descripcion, img, orden)
select v.codigo, v.linea, v.categoria, v.material, v.nombre, v.precio::integer, v.stock::integer,
       v.descripcion, v.img, v.orden::integer
from (values
${filas.join(",\n")}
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
`;
fs.mkdirSync(path.join(ROOT, "supabase"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "supabase", "setup.sql"), sql);
console.log(`supabase/setup.sql actualizado (${filas.length} productos).`);
