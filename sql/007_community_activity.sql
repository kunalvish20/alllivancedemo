-- Optional opt-in city presence. Run after 001_schema.sql. Disabled by default.
begin;
create table if not exists public.livance_community_config (id boolean primary key default true check (id), enabled boolean not null default false);
insert into public.livance_community_config(id,enabled) values(true,false) on conflict(id) do nothing;
create table if not exists public.livance_member_presence (user_id uuid primary key references auth.users(id) on delete cascade, city text not null check(city in ('Delhi NCR', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Chandigarh', 'Kochi', 'Indore', 'Bhubaneswar', 'Guwahati', 'Patna', 'Surat', 'Nagpur', 'Coimbatore', 'Visakhapatnam', 'Raipur', 'Dehradun', 'Ranchi', 'Bhopal', 'Thiruvananthapuram')), last_seen timestamptz not null default now());
create index if not exists livance_presence_last_seen on public.livance_member_presence(last_seen);
alter table public.livance_community_config enable row level security;
alter table public.livance_member_presence enable row level security;
revoke all on public.livance_community_config,public.livance_member_presence from public,anon,authenticated;
create or replace function public.livance_presence_update(p_city text) returns boolean language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
 if uid is null then return false; end if;
 -- Withdrawal is always possible, including when the feature is disabled.
 if p_city is null then delete from public.livance_member_presence where user_id=uid; return true; end if;
 if not exists(select 1 from public.livance_community_config where id and enabled) then return false; end if;
 if not exists(select 1 from public.profiles where id=uid and role='member') then return false; end if;
 if p_city not in ('Delhi NCR', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Chandigarh', 'Kochi', 'Indore', 'Bhubaneswar', 'Guwahati', 'Patna', 'Surat', 'Nagpur', 'Coimbatore', 'Visakhapatnam', 'Raipur', 'Dehradun', 'Ranchi', 'Bhopal', 'Thiruvananthapuram') then return false; end if;
 delete from public.livance_member_presence where last_seen < now()-interval '1 day';
 insert into public.livance_member_presence(user_id,city,last_seen) values(uid,p_city,now()) on conflict(user_id) do update set city=excluded.city,last_seen=excluded.last_seen;
 return true;
end $$;
create or replace function public.livance_community_activity() returns jsonb language sql stable security definer set search_path = '' as $$
 select case when exists(select 1 from public.livance_community_config where id and enabled) then jsonb_build_object('enabled',true,'cities',coalesce((select jsonb_agg(jsonb_build_object('city',city,'active_count',n) order by n desc,city) from (select city,count(*) as n from public.livance_member_presence where last_seen>=now()-interval '5 minutes' group by city having count(*)>=3) s),'[]'::jsonb)) else jsonb_build_object('enabled',false,'cities','[]'::jsonb) end;
$$;
revoke all on function public.livance_presence_update(text) from public,anon;
revoke all on function public.livance_community_activity() from public;
grant execute on function public.livance_presence_update(text) to authenticated;
grant execute on function public.livance_community_activity() to anon,authenticated;
commit;
-- Enable only after reviewing privacy notice and configuring application settings:
-- update public.livance_community_config set enabled=true where id;
-- Disable and remove presence data: update public.livance_community_config set enabled=false where id; truncate public.livance_member_presence;
