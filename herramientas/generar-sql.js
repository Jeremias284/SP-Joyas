/* SP Joyas — Genera supabase/setup.sql a partir del catálogo de productos.js.
   Lo ejecuta importar-fotos.js; también se puede correr solo:  node herramientas/generar-sql.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "productos.js"), "utf8") + ";this.c=CATALOGO;", ctx);

const q = s => "'" + String(s).replace(/'/g, "''") + "'";
const num = n => (typeof n === "number" ? n : "null");
const filas = [];
for (const l of ctx.c) for (const s of l.subcategorias) for (const p of s.productos)
  filas.push(`  (${q(p.codigo)}, ${num(p.precio)}, ${num(p.stock)}, ${q(p.desc)})`);

const sql = `-- =========================================================
-- SP JOYAS · Configuración de Supabase
-- Pegá TODO este archivo en Supabase → SQL Editor → New query → Run.
-- Se puede ejecutar más de una vez: crea lo que falta y agrega productos nuevos
-- sin pisar los precios, stock y descripciones ya cargados desde el panel.
-- =========================================================

-- 1) Tabla con lo que edita la vendedora: precio, stock y descripción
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

-- 6) Productos (${filas.length}). Los que ya existen no se pisan.
insert into public.productos (codigo, precio, stock, descripcion) values
${filas.join(",\n")}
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
`;
fs.mkdirSync(path.join(ROOT, "supabase"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "supabase", "setup.sql"), sql);
console.log(`supabase/setup.sql actualizado (${filas.length} productos).`);
