-- Xadrez online V1.2. Execute inteiro, em uma nova query.
-- Schema privado: não expor na API. Nenhuma tabela anterior é alterada.
begin;
create schema if not exists chess_private;
revoke all on schema chess_private from public, anon, authenticated;
create table if not exists chess_private.rooms (
 code text primary key, white_id uuid not null, black_id uuid,
 phase text not null default 'lobby',
 state jsonb not null default '{"b":"rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR","t":1,"c":15,"ep":-1,"half":0}'::jsonb,
 moves text[] not null default '{}', keys text[] not null default '{}',
 offer integer not null default 0, winner integer, reason text,
 updated timestamptz not null default now()
);
create table if not exists chess_private.limits (uid uuid primary key, stamp timestamptz not null, window_start timestamptz not null, attempts integer not null default 0);
alter table chess_private.rooms enable row level security;
alter table chess_private.limits enable row level security;
revoke all on all tables in schema chess_private from public, anon, authenticated;
-- Squares 0..63: a8..h1. Uppercase = white.
create or replace function chess_private.color(p text) returns integer language sql immutable set search_path='' as $$
 select case when p is null or p='.' or p='' then 0 when p=upper(p) then 1 else -1 end
$$;
create or replace function chess_private.clear_ray(b text, f integer, z integer) returns boolean language plpgsql immutable set search_path='' as $$
declare x integer:=f%8; y integer:=f/8; dx integer:=sign(z%8-x); dy integer:=sign(z/8-y); k integer;
begin
 if f=z then return false;end if;
 x:=x+dx;y:=y+dy;
 while x between 0 and 7 and y between 0 and 7 loop
 k:=y*8+x;if k=z then return true;end if;
 if substr(b,k+1,1)<>'.' then return false;end if;
 x:=x+dx;y:=y+dy;
 end loop;return false;
end $$;
create or replace function chess_private.attacked(b text,z integer,by_side integer) returns boolean language plpgsql immutable set search_path='' as $$
declare f integer;p text;dx integer;dy integer;ax integer;ay integer;
begin
 if z<0 or z>63 then return true;end if;
 for f in 0..63 loop
 p:=substr(b,f+1,1);if chess_private.color(p)<>by_side or f=z then continue;end if;
 dx:=z%8-f%8;dy:=z/8-f/8;ax:=abs(dx);ay:=abs(dy);p:=lower(p);
 if p='p' and ax=1 and dy=-by_side then return true;end if;
 if p='n' and ax*ay=2 then return true;end if;
 if p='k' and greatest(ax,ay)=1 then return true;end if;
 if ((p in ('b','q') and ax=ay) or (p in ('r','q') and (dx=0 or dy=0))) and chess_private.clear_ray(b,f,z) then return true;end if;
 end loop;return false;
end $$;
create or replace function chess_private.square(s text) returns integer language sql immutable set search_path='' as $$ select (8-substr(s,2,1)::integer)*8+strpos('abcdefgh',substr(s,1,1))-1 $$;
create or replace function chess_private.uci(f integer,z integer,p text) returns text language sql immutable set search_path='' as $$ select substr('abcdefgh',f%8+1,1)||(8-f/8)::text||substr('abcdefgh',z%8+1,1)||(8-z/8)::text||p $$;
-- Returns NULL for illegal move, otherwise a new server-owned position.
create or replace function chess_private.move(s jsonb,m text) returns jsonb language plpgsql immutable set search_path='' as $$
declare b text:=s->>'b'; t integer:=(s->>'t')::integer; c integer:=(s->>'c')::integer; ep integer:=(s->>'ep')::integer; h integer:=(s->>'half')::integer;
 f integer;z integer;p text;q text;cap text;pr text;dx integer;dy integer;ax integer;ay integer;ok boolean:=false; passant boolean:=false; castle boolean:=false; rf integer;rt integer; bit integer; king text; rook text; home integer; newep integer:=-1;
begin
 if m is null or m !~ '^[a-h][1-8][a-h][1-8][qrbn]?$' then return null;end if;
 f:=chess_private.square(substr(m,1,2));z:=chess_private.square(substr(m,3,2));pr:=substr(m,5,1);
 p:=substr(b,f+1,1);cap:=substr(b,z+1,1);q:=lower(p);
 if f=z or chess_private.color(p)<>t or chess_private.color(cap)=t or lower(cap)='k' then return null;end if;
 dx:=z%8-f%8;dy:=z/8-f/8;ax:=abs(dx);ay:=abs(dy);king:=case when t=1 then 'K' else 'k' end;rook:=case when t=1 then 'R' else 'r' end;home:=case when t=1 then 60 else 4 end;
 if q='p' then
  if dx=0 and cap='.' then
   if dy=-t then ok:=true;
   elsif dy=-2*t and f/8=case when t=1 then 6 else 1 end and substr(b,f-8*t+1,1)='.' then ok:=true;newep:=f-8*t;end if;
  elsif ax=1 and dy=-t then
   if chess_private.color(cap)=-t then ok:=true;
   elsif z=ep and cap='.' and substr(b,z+8*t+1,1)=case when t=1 then 'p' else 'P' end then ok:=true;passant:=true;end if;
  end if;
  if z/8 in (0,7) then if pr='' then return null;end if;else if pr<>'' then return null;end if;end if;
 else
  if pr<>'' then return null;end if;
  if q='n' then ok:=ax*ay=2;
  elsif q='k' then
   ok:=greatest(ax,ay)=1;
   if f=home and dy=0 and ax=2 then
    bit:=case when t=1 then case when dx>0 then 1 else 2 end else case when dx>0 then 4 else 8 end end;
    rf:=case when dx>0 then f+3 else f-4 end;rt:=f+sign(dx)::integer;
    if (c&bit)<>0 and substr(b,rf+1,1)=rook and chess_private.clear_ray(b,f,rf) and not chess_private.attacked(b,f,-t) and not chess_private.attacked(b,rt,-t) and not chess_private.attacked(b,z,-t) then ok:=true;castle:=true;end if;
   end if;
  elsif (q in ('b','q') and ax=ay) or (q in ('r','q') and (dx=0 or dy=0)) then ok:=chess_private.clear_ray(b,f,z);
  end if;
 end if;
 if not ok then return null;end if;
 b:=overlay(b placing '.' from f+1 for 1);b:=overlay(b placing case when pr='' then p when t=1 then upper(pr) else pr end from z+1 for 1);
 if passant then b:=overlay(b placing '.' from z+8*t+1 for 1);end if;
 if castle then b:=overlay(b placing '.' from rf+1 for 1);b:=overlay(b placing rook from rt+1 for 1);end if;
 if chess_private.attacked(b,strpos(b,king)-1,-t) then return null;end if;
 if q='k' then c:=c & (case when t=1 then 12 else 3 end);end if;
 if q='r' then c:=c & ~(case f when 63 then 1 when 56 then 2 when 7 then 4 when 0 then 8 else 0 end);end if;
 if lower(cap)='r' then c:=c & ~(case z when 63 then 1 when 56 then 2 when 7 then 4 when 0 then 8 else 0 end);end if;
 return jsonb_build_object('b',b,'t',-t,'c',c,'ep',newep,'half',case when q='p' or cap<>'.' or passant then 0 else h+1 end);
end $$;
create or replace function chess_private.position_key(s jsonb) returns text language plpgsql immutable set search_path='' as $$
declare e integer:=(s->>'ep')::integer;t integer:=(s->>'t')::integer;f integer;valid boolean:=false;
begin
 if e>=0 then
  for f in (e+8*t-1)..(e+8*t+1) loop
   if f between 0 and 63 and abs(f%8-e%8)=1 and substr(s->>'b',f+1,1)=case when t=1 then 'P' else 'p' end and chess_private.move(s,chess_private.uci(f,e,'')) is not null then valid:=true;end if;
  end loop;
 end if;
 return (s->>'b')||':'||(s->>'t')||':'||(s->>'c')||':'||case when valid then e::text else '-1' end;
end $$;
create or replace function chess_private.has_move(s jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare f integer;z integer;b text:=s->>'b';t integer:=(s->>'t')::integer;p text;pr text;
begin
 for f in 0..63 loop p:=substr(b,f+1,1);if chess_private.color(p)<>t then continue;end if;
  for z in 0..63 loop
   if chess_private.color(substr(b,z+1,1))=t then continue;end if;
   pr:=case when lower(p)='p' and z/8 in (0,7) then 'q' else '' end;
   if chess_private.move(s,chess_private.uci(f,z,pr)) is not null then return true;end if;
  end loop;
 end loop;return false;
end $$;
create or replace function chess_private.insufficient(s jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare b text:=lower(s->>'b');i integer;p text;n integer:=0;shade integer:=-1;only_b boolean:=true;same boolean:=true;
begin
 for i in 0..63 loop p:=substr(b,i+1,1);if p in ('.','k') then continue;end if;
 if p not in ('b','n') then return false;end if;n:=n+1;
 if p<>'b' then only_b:=false;else if shade=-1 then shade:=(i/8+i%8)%2;elsif shade<>(i/8+i%8)%2 then same:=false;end if;end if;
 end loop;return n<=1 or (only_b and same);
end $$;
-- The caller cannot read tables, choose a side, change a position or submit for another player.
create or replace function public.pg_chess_online_v1(action text,args jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); ts timestamptz:=clock_timestamp(); code_in text:=upper(coalesce(args->>'code','')); g chess_private.rooms%rowtype; lim chess_private.limits%rowtype; me integer; ns jsonb; move_in text:=args->>'move'; pk text; reps integer; n integer; prospective boolean; result_reason text;
begin
 if u is null or not exists(select 1 from auth.users a where a.id=u and a.email_confirmed_at is not null and not coalesce(a.is_anonymous,false)) then raise exception 'Entre com uma conta confirmada.';end if;
 if action is null or action not in ('create','join','poll','move','offer','accept','claim','leave') or jsonb_typeof(args) is distinct from 'object' or pg_column_size(args)>1024 then raise exception 'Pedido inválido.';end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,90471));
 insert into chess_private.limits(uid,stamp,window_start) values(u,ts-interval '1 second',ts) on conflict do nothing;
 select * into lim from chess_private.limits l where l.uid=u;
 if ts-lim.stamp<interval '200 milliseconds' then return jsonb_build_object('error','Aguarde a sincronização.');end if;
 if ts-lim.window_start>interval '1 minute' then lim.attempts:=0;lim.window_start:=ts;end if;
 if action in ('create','join') then lim.attempts:=lim.attempts+1;end if;
 update chess_private.limits l set stamp=ts,window_start=lim.window_start,attempts=lim.attempts where l.uid=u;
 if lim.attempts>10 and action in ('create','join') then return jsonb_build_object('error','Aguarde um minuto para tentar outra sala.');end if;
 if action in ('create','join') then
  perform pg_advisory_xact_lock(904710);
  delete from chess_private.rooms r where r.updated<ts-interval '24 hours';
  delete from chess_private.limits l where l.stamp<ts-interval '2 days';
  select * into g from chess_private.rooms r where r.phase<>'done' and (r.white_id=u or r.black_id=u) order by r.updated desc limit 1;
  if found then
   if action='join' and g.code<>code_in then return jsonb_build_object('error','Você já tem uma partida. Reconecte-se ou saia dela.');end if;code_in:=g.code;
  elsif action='create' then
   if (select count(*) from chess_private.rooms r where r.phase<>'done')>=16 then return jsonb_build_object('error','Limite de salas da beta atingido.');end if;
   loop code_in:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));exit when not exists(select 1 from chess_private.rooms r where r.code=code_in);end loop;
   insert into chess_private.rooms(code,white_id) values(code_in,u);
  end if;
 end if;
 if code_in !~ '^[0-9A-F]{12}$' then return jsonb_build_object('error','Código inválido.');end if;
 select * into g from chess_private.rooms r where r.code=code_in for update;
 if not found then return jsonb_build_object('error','Sala não encontrada ou expirada.');end if;
 if g.white_id=u then me:=1;elsif g.black_id=u then me:=-1;
 elsif action='join' and g.phase='lobby' and g.black_id is null then g.black_id:=u;g.phase:='play';me:=-1;
 else return jsonb_build_object('error','Sala indisponível.');end if;
 if cardinality(g.keys)=0 then g.keys:=array[chess_private.position_key(g.state)];end if;
 if action='leave' and g.phase='lobby' then delete from chess_private.rooms r where r.code=code_in;return jsonb_build_object('ok',true);end if;
 if action in ('move','claim','offer','accept','leave') and g.phase='play' then
  if action='leave' then g.phase:='done';g.winner:=-me;g.reason:='DESISTÊNCIA';
  elsif action='offer' then if g.offer<>0 then return jsonb_build_object('error','Já existe proposta.');end if;g.offer:=me;
  elsif action='accept' then if g.offer<>-me then return jsonb_build_object('error','Não há proposta do adversário.');end if;g.phase:='done';g.winner:=0;g.reason:='EMPATE POR ACORDO';
  else
   if (g.state->>'t')::integer<>me or (args->>'ply') is distinct from cardinality(g.moves)::text then return jsonb_build_object('error','Não é sua vez ou a partida foi atualizada.');end if;
   if action='claim' then
    if move_in is null or move_in='' then ns:=g.state;pk:=chess_private.position_key(ns);select count(*) into reps from unnest(g.keys) k where k=pk;
    else ns:=chess_private.move(g.state,move_in);if ns is null then return jsonb_build_object('error','Lance inválido.');end if;pk:=chess_private.position_key(ns);select count(*)+1 into reps from unnest(g.keys) k where k=pk;end if;
    if reps<3 and (ns->>'half')::integer<100 then return jsonb_build_object('error','Este lance não permite reivindicar empate.');end if;
    g.phase:='done';g.winner:=0;g.reason:=case when reps>=3 then 'EMPATE: TRIPLA REPETIÇÃO' else 'EMPATE: 50 LANCES' end;
   else
    ns:=chess_private.move(g.state,move_in);if ns is null then return jsonb_build_object('error','Lance ilegal.');end if;
    g.state:=ns;g.moves:=array_append(g.moves,move_in);pk:=chess_private.position_key(ns);g.keys:=array_append(g.keys,pk);select count(*) into reps from unnest(g.keys) k where k=pk;
    if g.offer=-me then g.offer:=0;end if;
    if not chess_private.has_move(ns) then g.phase:='done';if chess_private.attacked(ns->>'b',strpos(ns->>'b',case when me=1 then 'k' else 'K' end)-1,me) then g.winner:=me;g.reason:='XEQUE-MATE';else g.winner:=0;g.reason:='EMPATE: AFOGAMENTO';end if;
    elsif chess_private.insufficient(ns) or reps>=5 or (ns->>'half')::integer>=150 or cardinality(g.moves)>=1000 then g.phase:='done';g.winner:=0;g.reason:=case when chess_private.insufficient(ns) then 'EMPATE: MATERIAL INSUFICIENTE' when reps>=5 then 'EMPATE: QUINTA REPETIÇÃO' when (ns->>'half')::integer>=150 then 'EMPATE: 75 LANCES' else 'EMPATE: LIMITE DA BETA' end;end if;
   end if;
  end if;
 elsif action in ('move','offer','accept','claim') then return jsonb_build_object('error','A partida não está ativa.');end if;
 -- Polling does not extend abandoned room lifetime. Joining or acting does.
 if action<>'poll' then update chess_private.rooms r set black_id=g.black_id,phase=g.phase,state=g.state,moves=g.moves,keys=g.keys,offer=g.offer,winner=g.winner,reason=g.reason,updated=ts where r.code=code_in;end if;
 return jsonb_build_object('code',code_in,'color',me,'phase',g.phase,'moves',to_jsonb(g.moves),'offer',g.offer,'winner',g.winner,'reason',g.reason);
end $$;
revoke all on all functions in schema chess_private from public, anon, authenticated;
revoke all on function public.pg_chess_online_v1(text,jsonb) from public, anon, authenticated;
grant execute on function public.pg_chess_online_v1(text,jsonb) to authenticated;
notify pgrst, 'reload schema';
commit;
select to_regprocedure('public.pg_chess_online_v1(text,jsonb)') as funcao_xadrez_online;
