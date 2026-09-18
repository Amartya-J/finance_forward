-- Free learning, personal milestones, cancellation, and engagement.
insert into public.badges(id,name,description,criteria) values
 ('40000000-0000-4000-8000-000000000001','Budget beginner','Create a budget entry or complete a budgeting course.','{"event":"budget_or_budgeting_course"}'),
 ('40000000-0000-4000-8000-000000000002','Savings starter','Reach the target of a personal savings goal.','{"event":"savings_target_reached"}'),
 ('40000000-0000-4000-8000-000000000003','Course completer','Complete all lessons and pass a course quiz.','{"event":"course_completed"}')
on conflict(id) do update set description=excluded.description, criteria=excluded.criteria;

-- Earlier versions allowed self-reported scores: require server regrading after upgrade.
update public.course_progress set quiz_score=null, completed_at=null;
alter table public.course_progress alter column user_id set default auth.uid();
revoke insert,update,delete on public.course_progress from authenticated;
grant insert(user_id,course_id,completed_lessons),update(completed_lessons) on public.course_progress to authenticated;
drop policy owner_all on public.course_progress;
drop policy admin_all on public.course_progress;
create policy progress_read on public.course_progress for select to authenticated using(user_id=auth.uid() or public.is_admin());
create policy progress_insert on public.course_progress for insert to authenticated with check(user_id=auth.uid());
create policy progress_update on public.course_progress for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());

create function public.validate_course_progress() returns trigger language plpgsql set search_path='' as $$
declare lesson_count integer; lesson_data jsonb;
begin
 select lessons into lesson_data from public.courses where id=new.course_id and published;
 if not found or jsonb_typeof(lesson_data) is distinct from 'array' then
  raise exception 'Published course required';
 end if;
 lesson_count := jsonb_array_length(lesson_data);
 if array_ndims(new.completed_lessons)>1 or exists(
  select 1 from unnest(new.completed_lessons) x where x is null or x<0 or x>=lesson_count
 ) or cardinality(new.completed_lessons)<>(select count(distinct x) from unnest(new.completed_lessons) x) then
  raise exception 'Invalid completed lesson indices';
 end if;
 if TG_OP='UPDATE' and old.completed_at is not null and
  (new.completed_lessons is distinct from old.completed_lessons or new.course_id is distinct from old.course_id) then
  raise exception 'Completed progress cannot be changed';
 end if;
 return new;
end $$;
create trigger validate_course_progress before insert or update on public.course_progress for each row execute function public.validate_course_progress();

create function public.complete_course(target_course uuid, answers integer[]) returns public.course_progress
language plpgsql security definer set search_path='' as $$
declare c public.courses; p public.course_progress; q jsonb; expected integer; submitted integer;
 lesson_count integer; question_count integer; correct_count integer:=0; position integer:=0;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
 select * into c from public.courses where id=target_course and published for share;
 if not found then raise exception 'Published course required'; end if;
 if jsonb_typeof(c.lessons) is distinct from 'array' or jsonb_typeof(c.quiz) is distinct from 'array' then
  raise exception 'Invalid course structure';
 end if;
 lesson_count:=jsonb_array_length(c.lessons); question_count:=jsonb_array_length(c.quiz);
 if lesson_count=0 then raise exception 'Course must contain lessons'; end if;
 select * into p from public.course_progress where user_id=auth.uid() and course_id=target_course for update;
 if not found then raise exception 'Save lesson progress first'; end if;
 if cardinality(p.completed_lessons)<>lesson_count or array_ndims(p.completed_lessons)>1
  or exists(select 1 from unnest(p.completed_lessons) x where x is null or x<0 or x>=lesson_count)
  or exists(
  select 1 from generate_series(0,lesson_count-1) i where not(i=any(p.completed_lessons))
 ) then raise exception 'Complete every lesson first'; end if;
 if answers is null or coalesce(array_ndims(answers),1)<>1 or cardinality(answers)<>question_count then
  raise exception 'Supply one answer per quiz question';
 end if;
 for q in select value from jsonb_array_elements(c.quiz) loop
  if jsonb_typeof(q->'options') is distinct from 'array' then raise exception 'Invalid quiz options'; end if;
  if jsonb_array_length(q->'options')<2 or jsonb_typeof(q->'answerIndex') is distinct from 'number'
   or (q->>'answerIndex') !~ '^[0-9]+$' then raise exception 'Invalid quiz answerIndex'; end if;
  expected:=(q->>'answerIndex')::integer;
  submitted:=answers[array_lower(answers,1)+position];
  if expected>=jsonb_array_length(q->'options') then raise exception 'Invalid quiz answerIndex'; end if;
  if submitted is null or submitted<0 or submitted>=jsonb_array_length(q->'options') then raise exception 'Invalid answer option'; end if;
  if submitted=expected then correct_count:=correct_count+1; end if;
  position:=position+1;
 end loop;
 -- Preserve earned completion and its timestamp across valid retries.
 if p.completed_at is null then
  update public.course_progress set quiz_score=case when question_count=0 then 100 else (100*correct_count/question_count) end,
   completed_at=case when correct_count=question_count then now() else null end
  where id=p.id returning * into p;
 end if;
 if p.completed_at is not null then
  insert into public.user_badges(user_id,badge_id) values(auth.uid(),'40000000-0000-4000-8000-000000000003') on conflict(user_id,badge_id) do nothing;
  if c.topic='budgeting' then
   insert into public.user_badges(user_id,badge_id) values(auth.uid(),'40000000-0000-4000-8000-000000000001') on conflict(user_id,badge_id) do nothing;
  end if;
  if c.is_ambassador_training and public.is_staff() then
   insert into public.ambassador_certifications(user_id,module_id) values(auth.uid(),c.id) on conflict(user_id,module_id) do nothing;
  end if;
 end if;
 return p;
end $$;

create function public.award_personal_milestone() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_TABLE_NAME='budgets' then
  insert into public.user_badges(user_id,badge_id) values(new.user_id,'40000000-0000-4000-8000-000000000001') on conflict(user_id,badge_id) do nothing;
 elsif new.current_amount>=new.target_amount then
  insert into public.user_badges(user_id,badge_id) values(new.user_id,'40000000-0000-4000-8000-000000000002') on conflict(user_id,badge_id) do nothing;
 end if;
 return new;
end $$;
create trigger budget_badge after insert on public.budgets for each row execute function public.award_personal_milestone();
create trigger savings_badge after insert or update on public.savings_goals for each row execute function public.award_personal_milestone();
-- Award already-achieved personal milestones when upgrading an existing database.
insert into public.user_badges(user_id,badge_id)
 select distinct user_id,'40000000-0000-4000-8000-000000000001'::uuid from public.budgets on conflict(user_id,badge_id) do nothing;
insert into public.user_badges(user_id,badge_id)
 select distinct user_id,'40000000-0000-4000-8000-000000000002'::uuid from public.savings_goals where current_amount>=target_amount on conflict(user_id,badge_id) do nothing;

grant delete on public.registrations to authenticated;
drop policy admin_all on public.registrations;
create policy own_cancel on public.registrations for delete to authenticated using(user_id=auth.uid());

create table public.content_events (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles on delete cascade,
 content_type text not null check(content_type in ('video','brochure')),
 content_id uuid not null,
 event_date date not null default ((now() at time zone 'UTC')::date),
 created_at timestamptz not null default now(),
 unique(user_id,content_type,content_id,event_date)
);
alter table public.content_events enable row level security;
revoke all on public.content_events from anon,authenticated;
grant select on public.content_events to authenticated;
grant all on public.content_events to service_role;
create policy admin_read on public.content_events for select to authenticated using(public.is_admin());
create index content_events_content_date_idx on public.content_events(content_type,content_id,event_date);
create function public.record_content_event(content_type text, content_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare inserted_count integer;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if content_type='video' then
  perform 1 from public.videos v where v.id=content_id and v.published for share;
 elsif content_type='brochure' then
  perform 1 from public.brochures b where b.id=content_id and b.published for share;
 else raise exception 'Unsupported content type'; end if;
 if not found then raise exception 'Published content required'; end if;
 insert into public.content_events(user_id,content_type,content_id) values(auth.uid(),content_type,content_id)
 on conflict on constraint content_events_user_id_content_type_content_id_event_date_key do nothing;
 get diagnostics inserted_count=row_count;
 return inserted_count=1;
end $$;

create function public.report_forum(target_id uuid, is_comment boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if is_comment is null then raise exception 'Specify target kind'; end if;
 if is_comment then
  update public.forum_comments c set flagged=true where c.id=target_id and not c.hidden
   and exists(select 1 from public.forum_posts p where p.id=c.post_id and not p.hidden);
 else
  update public.forum_posts set flagged=true where id=target_id and not hidden;
 end if;
 if not found then raise exception 'Forum content unavailable'; end if;
end $$;
revoke all on function public.validate_course_progress(),public.award_personal_milestone(),public.complete_course(uuid,integer[]),public.record_content_event(text,uuid),public.report_forum(uuid,boolean) from public,anon,authenticated;
grant execute on function public.complete_course(uuid,integer[]),public.record_content_event(text,uuid),public.report_forum(uuid,boolean) to authenticated;
