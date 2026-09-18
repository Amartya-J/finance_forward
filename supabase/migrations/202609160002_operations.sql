create function public.set_user_role(target_user uuid, new_role public.app_role) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'Admin required' using errcode='42501'; end if;
 update public.profiles set role=new_role where id=target_user;
end $$;
create function public.register_free_workshop(workshop_id uuid) returns public.registrations language plpgsql security definer set search_path='' as $$
declare w public.workshops; r public.registrations;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select * into w from public.workshops where id=workshop_id for share;
 if not found or not w.published or w.date<=now() then raise exception 'Free workshop unavailable'; end if;
 insert into public.registrations(user_id,workshop_id,status) values(auth.uid(),w.id,'confirmed') on conflict on constraint registrations_user_id_workshop_id_key do nothing;
 select * into r from public.registrations where user_id=auth.uid() and registrations.workshop_id=w.id;
 return r;
end $$;
create function public.workshop_attendees(target_workshop uuid) returns table(registration_id uuid,user_id uuid,name text,checked_in_at timestamptz) language plpgsql security definer set search_path='' as $$
begin
 if not public.is_staff() then raise exception 'Staff required' using errcode='42501'; end if;
 return query select r.id,r.user_id,p.name,r.checked_in_at from public.registrations r join public.profiles p on p.id=r.user_id where r.workshop_id=target_workshop;
end $$;
create function public.check_in_registration(registration_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_staff() then raise exception 'Staff required' using errcode='42501'; end if;
 update public.registrations set checked_in_at=coalesce(checked_in_at,now()),checked_in_by=auth.uid() where id=registration_id;
end $$;
create function public.moderate_forum(target_id uuid, is_comment boolean, hide boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_staff() then raise exception 'Staff required' using errcode='42501'; end if;
 if is_comment then update public.forum_comments set hidden=hide,flagged=hide where id=target_id;
 else update public.forum_posts set hidden=hide,flagged=hide where id=target_id; end if;
end $$;
-- Default PUBLIC function execute privileges must never expose service helpers.
revoke execute on all functions in schema public from public,anon,authenticated;
grant execute on function public.current_app_role(),public.is_admin(),public.is_staff() to anon,authenticated,service_role;
grant execute on function public.set_user_role(uuid,public.app_role),public.register_free_workshop(uuid),public.workshop_attendees(uuid),public.check_in_registration(uuid),public.moderate_forum(uuid,boolean,boolean) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('videos','videos',true,104857600,array['video/mp4','video/webm']),
 ('brochures','brochures',true,20971520,array['application/pdf']),
 ('avatars','avatars',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
create policy ff_public_read on storage.objects for select to anon,authenticated using(bucket_id in ('videos','brochures','avatars'));
create policy ff_upload on storage.objects for insert to authenticated with check(
 (bucket_id in ('videos','brochures') and public.is_admin()) or
 (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text and array_length(storage.foldername(name),1)=1));
create policy ff_update on storage.objects for update to authenticated using(
 (bucket_id in ('videos','brochures') and public.is_admin()) or (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text)) with check(
 (bucket_id in ('videos','brochures') and public.is_admin()) or (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text and array_length(storage.foldername(name),1)=1));
create policy ff_delete on storage.objects for delete to authenticated using(
 (bucket_id in ('videos','brochures') and public.is_admin()) or (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text));
