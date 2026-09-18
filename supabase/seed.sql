-- Demonstration content only; no real people, credentials, or authoritative resource listings.
insert into public.courses(id,title,description,topic,lessons,quiz,is_ambassador_training,published) values
 ('10000000-0000-4000-8000-000000000001','Your first monthly budget','Practice a simple income and expense plan.','budgeting','[{"id":"income","title":"Start with income","body":"List the money you expect this month."},{"id":"expenses","title":"Plan expenses","body":"List essential expenses, then savings and flexible spending."}]','[{"question":"What belongs in a budget?","options":["Income and expenses","Only shopping"],"answerIndex":0}]',false,true),
 ('10000000-0000-4000-8000-000000000002','Ambassador welcome','Sample training; completion certifies current ambassadors and admins.','community','[{"id":"welcome","title":"Welcome participants","body":"Listen respectfully and protect participant privacy."}]','[]',true,true)
on conflict(id) do nothing;
insert into public.workshops(id,title,city,date,location,description,published)
select ('20000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'Sample: Budget together',city,now()+interval '30 days','Demo venue — to be confirmed','Free demonstration workshop. Replace with a verified event before launch.',true
from unnest(array['Austin','Leander','Dallas','Fort Worth','Houston','San Antonio']) with ordinality t(city,n)
on conflict(id) do nothing;
insert into public.resources(id,name,category,city,description,published)
select ('30000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'Sample community support directory','community',city,'Placeholder only. Staff must verify contact information and services before publication.',false
from unnest(array['Austin','Leander','Dallas','Fort Worth','Houston','San Antonio']) with ordinality t(city,n)
on conflict(id) do nothing;
insert into public.badges(id,name,description,criteria) values
 ('40000000-0000-4000-8000-000000000001','Budget beginner','Create a budget entry or complete a budgeting course.','{"event":"budget_or_budgeting_course"}'),
 ('40000000-0000-4000-8000-000000000002','Savings starter','Reach the target of a personal savings goal.','{"event":"savings_target_reached"}') on conflict do nothing;
insert into public.newsletters(id,title,body,published_at,published) values
 ('50000000-0000-4000-8000-000000000001','Welcome to Finance Forward','Explore the learning library, build a budget, and join a free community workshop.',now(),true) on conflict(id) do nothing;
-- Media drafts intentionally have no live asset URLs until staff uploads real content.
insert into public.videos(id,title,video_url,topic,published) values ('60000000-0000-4000-8000-000000000001','Sample: Budget basics','pending-upload','budgeting',false) on conflict(id) do nothing;
insert into public.brochures(id,title,pdf_url,topic,published) values ('70000000-0000-4000-8000-000000000001','Sample: Monthly budget worksheet','pending-upload','budgeting',false) on conflict(id) do nothing;
