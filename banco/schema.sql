-- Folhinha da rotina: estrutura do banco (PostgreSQL / Supabase)
-- Rode inteiro em SQL Editor > New query > Run. Pode rodar de novo sem perder dados.

create table if not exists public.registros (
  usuario_id    uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  colecao       text        not null check (colecao in ('habits', 'cats', 'months', 'cfg')),
  id            text        not null check (char_length(id) between 1 and 60),
  dados         jsonb       not null check (jsonb_typeof(dados) = 'object' and pg_column_size(dados) < 262144),
  atualizado_em timestamptz not null default now(),
  primary key (usuario_id, colecao, id)
);

comment on table  public.registros is 'Um documento JSON por hábito, área, mês de registros ou configuração';
comment on column public.registros.colecao is 'habits = itens da rotina; cats = áreas; months = marcações por mês (AAAA-MM); cfg = meta do dia';

-- Cada pessoa só enxerga e altera as próprias linhas
alter table public.registros enable row level security;

drop policy if exists "dono le"     on public.registros;
drop policy if exists "dono cria"   on public.registros;
drop policy if exists "dono altera" on public.registros;
drop policy if exists "dono apaga"  on public.registros;
create policy "dono le"     on public.registros for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "dono cria"   on public.registros for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy "dono altera" on public.registros for update to authenticated using ((select auth.uid()) = usuario_id) with check ((select auth.uid()) = usuario_id);
create policy "dono apaga"  on public.registros for delete to authenticated using ((select auth.uid()) = usuario_id);

revoke all on public.registros from anon;
grant select, insert, update, delete on public.registros to authenticated;

-- Junta dois JSON em profundidade: só muda o que veio no segundo
create or replace function public.juntar_json(a jsonb, b jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select case
    when jsonb_typeof(a) = 'object' and jsonb_typeof(b) = 'object' then
      a || coalesce((select jsonb_object_agg(e.key, public.juntar_json(a -> e.key, e.value)) from jsonb_each(b) e), '{}'::jsonb)
    else b
  end
$$;

-- Grava só a alteração, em uma operação: celular e computador não apagam um o registro do outro.
-- "security invoker" mantém as regras de acesso acima valendo aqui dentro.
create or replace function public.gravar_parte(p_colecao text, p_id text, p_dados jsonb)
returns void language sql security invoker set search_path = '' as $$
  insert into public.registros as r (usuario_id, colecao, id, dados)
  values ((select auth.uid()), p_colecao, p_id, p_dados)
  on conflict (usuario_id, colecao, id)
  do update set dados = public.juntar_json(r.dados, excluded.dados), atualizado_em = now()
$$;

revoke execute on function public.gravar_parte(text, text, jsonb) from public, anon;
revoke execute on function public.juntar_json(jsonb, jsonb)       from public, anon;
grant  execute on function public.gravar_parte(text, text, jsonb) to authenticated;
grant  execute on function public.juntar_json(jsonb, jsonb)       to authenticated;
