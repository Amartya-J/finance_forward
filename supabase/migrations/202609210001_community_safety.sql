-- Private user block lists, enforced on community reads as well as in the app.
create table public.community_blocks (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
 blocked_user_id uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 unique(user_id,blocked_user_id), check(user_id <> blocked_user_id)
);
alter table public.community_blocks enable row level security;
revoke all on public.community_blocks from anon,authenticated;
grant select,delete on public.community_blocks to authenticated;
grant insert(user_id,blocked_user_id) on public.community_blocks to authenticated;
grant all on public.community_blocks to service_role;
create policy own_blocks on public.community_blocks for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create index community_blocks_target_idx on public.community_blocks(blocked_user_id);
create function public.community_user_visible(target_user uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select not exists(select 1 from public.community_blocks where user_id=auth.uid() and blocked_user_id=target_user)
$$;
revoke all on function public.community_user_visible(uuid) from public,anon;
grant execute on function public.community_user_visible(uuid) to authenticated;
create policy respect_blocks on public.forum_posts as restrictive for select to authenticated using(public.community_user_visible(user_id));
create policy respect_blocks on public.forum_comments as restrictive for select to authenticated using(public.community_user_visible(user_id));

-- Review ordinary members' new or edited content before it becomes visible.
-- Only the existing staff moderation RPC or trusted service role can approve it.
create function public.queue_community_review() returns trigger language plpgsql set search_path='' as $$
begin
 if current_user not in ('postgres','service_role','supabase_admin') and not public.is_staff() then
  new.hidden := true; new.flagged := true;
 end if;
 return new;
end $$;
create trigger review_post before insert or update of title,body on public.forum_posts for each row execute function public.queue_community_review();
create trigger review_comment before insert or update of body on public.forum_comments for each row execute function public.queue_community_review();
drop policy community_insert on public.forum_posts;
create policy community_insert on public.forum_posts for insert to authenticated with check(user_id=auth.uid() and (public.is_staff() or (hidden and flagged)));
drop policy community_insert on public.forum_comments;
create policy community_insert on public.forum_comments for insert to authenticated with check(user_id=auth.uid() and (public.is_staff() or (hidden and flagged)) and exists(select 1 from public.forum_posts p where p.id=post_id and not p.hidden));
