-- PIXEL GAMES V0.4.8 R4
-- Desativa o multiplayer aposentado, sem excluir contas, tabelas ou partidas antigas.
-- Pode ser executado mesmo se o RPC nunca foi instalado.
begin;
do $retire_ir$
begin
  if to_regprocedure('public.pg_ir_online_v1(text,jsonb)') is not null then
    execute 'revoke all privileges on function public.pg_ir_online_v1(text,jsonb) from public, anon, authenticated';
  end if;
end;
$retire_ir$;
notify pgrst, 'reload schema';
commit;

-- Esperado: DESATIVADO ou NAO INSTALADO.
select case
  when to_regprocedure('public.pg_ir_online_v1(text,jsonb)') is null then 'NAO INSTALADO'
  when has_function_privilege('authenticated', to_regprocedure('public.pg_ir_online_v1(text,jsonb)'), 'EXECUTE')
    or has_function_privilege('anon', to_regprocedure('public.pg_ir_online_v1(text,jsonb)'), 'EXECUTE') then 'AINDA ACESSIVEL'
  else 'DESATIVADO'
end as infinite_rooms_online;
