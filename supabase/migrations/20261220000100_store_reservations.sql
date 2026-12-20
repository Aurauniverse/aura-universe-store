-- Apply only after checking initial inventory and configuring the payment service.
create table public.store_checkouts (
 reference uuid primary key default gen_random_uuid(),
 shipping jsonb not null,
 gateway_order text unique,
 payment_id text unique,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '15 minutes',
 status text not null default 'held' check(status in ('held','paid','review')),
 serial integer unique check(serial between 1 and 100)
);
alter table public.store_checkouts enable row level security;
revoke all on public.store_checkouts from public,anon,authenticated;
grant select, insert, update on public.store_checkouts to service_role;

create function public.reserve_store_copy(details jsonb) returns uuid
language plpgsql security invoker set search_path='' as $$
declare ref uuid; sold integer; held integer;
begin
 perform pg_advisory_xact_lock(81556320);
 select coalesce(sum(case when quantity ~ '^[1-9][0-9]{0,4}$' then quantity::integer else 1 end),0)
 into sold from public.orders where lower(payment_status) in ('paid','pre-order confirmed')
 and lower(coalesce(order_status,'')) not in ('cancelled','canceled','refunded');
 select count(*) into held from public.store_checkouts where status='held' and expires_at>now();
 if sold+held>=100 then return null; end if;
 insert into public.store_checkouts(shipping) values(details) returning reference into ref;
 return ref;
end $$;

create function public.capture_store_copy(gateway text,payment text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare r public.store_checkouts; d jsonb; n integer; oid text;
begin
 perform pg_advisory_xact_lock(81556320);
 select * into strict r from public.store_checkouts where gateway_order=gateway for update;
 oid := 'AU-' || upper(replace(r.reference::text,'-',''));
 if r.payment_id is not null then
   if payment is distinct from r.payment_id then raise exception 'Payment mismatch'; end if;
   return jsonb_build_object('status',r.status,'serial',r.serial,'order',oid);
 end if;
 select greatest(coalesce(sum(case when quantity ~ '^[1-9][0-9]{0,4}$' then quantity::integer else 1 end),0),
 (select coalesce(max(serial),0) from public.store_checkouts))+1 into n
 from public.orders where lower(payment_status) in ('paid','pre-order confirmed')
 and lower(coalesce(order_status,'')) not in ('cancelled','canceled','refunded');
 if n>100 or r.expires_at<=now() then
   update public.store_checkouts set status='review',payment_id=payment where reference=r.reference;
   return jsonb_build_object('status','review','order',oid);
 end if;
 d:=r.shipping;
 insert into public.orders(order_id,full_name,customer_name,mobile_number,email,shipping_address,address,pincode,city,state,
 edition,quantity,total_amount,manga_price,shipping_charge,advance_amount,payment_status,order_status,ref_creator,referral_code)
 values(oid,d->>'name',d->>'name',d->>'mobile',d->>'email',d->>'address',d->>'address',d->>'pin',d->>'city',d->>'state',
 'Collector Print Edition (80 Pages)','1','299','299','0',299,'Paid','Confirmed',d->>'creator',d->>'creator');
 update public.store_checkouts set payment_id=payment,serial=n,status='paid',shipping='{}'::jsonb where reference=r.reference;
 return jsonb_build_object('status','paid','serial',n,'order',oid);
end $$;
revoke all on function public.capture_store_copy(text,text),public.reserve_store_copy(jsonb) from public,anon,authenticated;
grant execute on function public.capture_store_copy(text,text),public.reserve_store_copy(jsonb) to service_role;
