-- Consultas para explorar seus dados no SQL Editor do Supabase.

-- Itens da rotina
select id, dados->>'name' as item, dados->>'time' as horario, dados->>'start' as inicio
from public.registros where colecao = 'habits' order by 3;

-- Tudo que foi marcado: um registro por dia e item
select r.id || '-' || dia.key as data, h.dados->>'name' as item,
       v.value::numeric as quantidade, dia.value->'at'->>v.key as marcado_as
from public.registros r
cross join lateral jsonb_each(r.dados->'d') dia
cross join lateral jsonb_each_text(coalesce(dia.value->'v', '{}'::jsonb)) v
left join public.registros h on h.usuario_id = r.usuario_id and h.colecao = 'habits' and h.id = v.key
where r.colecao = 'months' and v.value::numeric > 0
order by 1 desc, 4;

-- Anotações do dia
select r.id || '-' || dia.key as data, dia.value->>'note' as anotacao
from public.registros r cross join lateral jsonb_each(r.dados->'d') dia
where r.colecao = 'months' and coalesce(dia.value->>'note', '') <> '' order by 1 desc;
