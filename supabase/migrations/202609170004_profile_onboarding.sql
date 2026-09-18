-- Keep safe onboarding fields from signup; privileges still come only from staff.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 insert into public.profiles(id,name,requested_role,city)
 values(new.id,
  left(coalesce(new.raw_user_meta_data->>'name',new.raw_user_meta_data->>'full_name',''),200),
  case when coalesce(new.raw_user_meta_data->>'requested_role',new.raw_user_meta_data->>'role')='ambassador' then 'ambassador' else 'mom' end,
  case when new.raw_user_meta_data->>'city' in ('Austin','Leander','Dallas','Fort Worth','Houston','San Antonio') then new.raw_user_meta_data->>'city' else null end);
 return new;
end $$;
