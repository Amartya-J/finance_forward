import { PGlite } from '@electric-sql/pglite';
import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const db=new PGlite();
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth; create schema storage;
 create table auth.users(id uuid primary key,raw_user_meta_data jsonb default '{}');
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to anon,authenticated,service_role;
 grant execute on function auth.uid() to anon,authenticated,service_role;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);
 alter table storage.objects enable row level security;
 create function storage.foldername(text) returns text[] language sql immutable as $$ select (string_to_array($1,'/'))[1:array_length(string_to_array($1,'/'),1)-1] $$;
 grant usage on schema storage to anon,authenticated,service_role;
 grant all on storage.objects to authenticated; grant select on storage.objects to anon;
`);
for(const name of (await readdir(new URL('../migrations/',import.meta.url))).sort()) {
 if(name==='202609160003_completion_engagement.sql') {
  await db.exec(`insert into auth.users(id) values('dddddddd-dddd-4ddd-8ddd-dddddddddddd');
   insert into courses(id,title,lessons,published) values('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','Legacy','[{},{}]',true);
   insert into course_progress(user_id,course_id,completed_lessons,quiz_score,completed_at) values('dddddddd-dddd-4ddd-8ddd-dddddddddddd','eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','{0,NULL}',100,now());
   insert into budgets(user_id,category,amount,type,month) values('dddddddd-dddd-4ddd-8ddd-dddddddddddd','Legacy',1,'income','2026-09-01');
   insert into savings_goals(user_id,name,target_amount,current_amount) values('dddddddd-dddd-4ddd-8ddd-dddddddddddd','Legacy',1,1);`);
 }
 const sql=(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8')).replace('create extension if not exists pgcrypto;','');
 await db.exec(sql);
}
const legacy=(await db.query('select quiz_score,completed_at from course_progress')).rows[0];
assert.deepEqual(legacy,{quiz_score:null,completed_at:null});
assert.equal((await db.query('select * from user_badges')).rows.length,2);
await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','dddddddd-dddd-4ddd-8ddd-dddddddddddd',false)`);
await assert.rejects(()=>db.query("select complete_course('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','{}')"));
await db.exec(`reset role; delete from auth.users where id='dddddddd-dddd-4ddd-8ddd-dddddddddddd'; delete from courses where id='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'`);
await db.exec(await readFile(new URL('../seed.sql',import.meta.url),'utf8'));
const a='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', b='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', admin='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
await db.exec(`insert into auth.users(id,raw_user_meta_data) values ('${a}','{"role":"admin"}'),('${b}','{"requested_role":"ambassador"}'),('${admin}','{}'); update public.profiles set role='admin' where id='${admin}';`);
async function as(id,sql){await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${id}',false);`);try{return await db.query(sql);}finally{await db.exec('reset role');}}
async function denied(id,sql){await assert.rejects(()=>as(id,sql));}
assert.equal((await as(a,`select role from profiles where id='${a}'`)).rows[0].role,'mom');
assert.equal((await as(b,`select requested_role from profiles where id='${b}'`)).rows[0].requested_role,'ambassador');
await denied(a,`update profiles set role='admin' where id='${a}'`);
await denied(a,`select set_user_role('${a}','admin')`);
await as(a,`insert into budgets(user_id,category,amount,type,month) values('${a}','Food',100,'expense','2026-09-01')`);
assert.equal((await as(b,'select * from budgets')).rows.length,0);
await denied(b,`insert into budgets(user_id,category,amount,type,month) values('${a}','Bad',100,'expense','2026-09-01')`);
await as(b,`update budgets set amount=999 where user_id='${a}'`);
assert.equal((await as(a,'select amount from budgets')).rows[0].amount,'100.00');
const workshop='20000000-0000-4000-8000-000000000001';
await as(a,`select register_free_workshop('${workshop}')`);
await as(a,`select register_free_workshop('${workshop}')`);
assert.equal((await as(a,'select * from registrations')).rows.length,1);
await denied(b,`insert into registrations(user_id,workshop_id) values('${b}','${workshop}')`);
const rid=(await db.query('select id from registrations')).rows[0].id;
await denied(a,`select check_in_registration('${rid}')`);
await denied(a,`select workshop_attendees('${workshop}')`);
await as(admin,`select set_user_role('${b}','ambassador')`);
await as(b,`select check_in_registration('${rid}')`);
assert.ok((await as(a,'select checked_in_at from registrations')).rows[0].checked_in_at);
assert.equal((await as(b,`select * from workshop_attendees('${workshop}')`)).rows.length,1);
await as(a,`insert into forum_posts(user_id,title,body) values('${a}','Hello','World')`);
const post=(await db.query('select id from forum_posts')).rows[0].id;
await denied(a,`select moderate_forum('${post}',false,true)`);
await as(b,`select moderate_forum('${post}',false,true)`);
assert.equal((await db.query(`select hidden from forum_posts where id='${post}'`)).rows[0].hidden,true);
await denied(a,`insert into user_badges(user_id,badge_id) values('${a}','40000000-0000-4000-8000-000000000001')`);
await denied(a,`insert into storage.objects(bucket_id,name) values('avatars','${b}/avatar.png')`);
await as(a,`insert into storage.objects(bucket_id,name) values('avatars','${a}/avatar.png')`);
await denied(a,`insert into storage.objects(bucket_id,name) values('videos','unauthorized.mp4')`);
await db.exec(`set role anon;`);
await assert.rejects(()=>db.query('select * from profiles'));
assert.equal((await db.query('select * from workshops')).rows.length,6);
await db.exec('reset role');
// Migration 3: enforce column grants, lesson validation, grading, and idempotent awards.
const course='10000000-0000-4000-8000-000000000001', training='10000000-0000-4000-8000-000000000002';
const missing='99999999-9999-4999-8999-999999999999';
const scalar=async(id,sql)=>(await as(id,sql)).rows[0];
await denied(a,`insert into course_progress(user_id,course_id,quiz_score,completed_at) values('${a}','${course}',100,now())`);
await denied(a,`insert into course_progress(user_id,course_id) values('${b}','${course}')`);
await denied(a,`select complete_course('${missing}', '{}')`);
await denied(a,`select complete_course('${course}', '{0}')`);
await as(a,`insert into course_progress(course_id,completed_lessons) values('${course}','{0}')`);
await denied(a,`select complete_course('${course}', '{0}')`);
for(const indices of ['{-1}','{2}','{0,0}','{NULL}','{{0,1},{0,1}}']) {
 await denied(a,`update course_progress set completed_lessons='${indices}' where course_id='${course}'`);
}
await denied(a,`update course_progress set quiz_score=100`);
await denied(admin,`update course_progress set quiz_score=100`);
await denied(a,`update course_progress set completed_at=now()`);
await denied(a,`update course_progress set user_id='${b}'`);
await denied(a,`update course_progress set course_id='${training}'`);
await denied(a,`delete from course_progress`);
await as(b,`update course_progress set completed_lessons='{0,1}' where course_id='${course}'`);
assert.deepEqual((await scalar(a,`select completed_lessons from course_progress where course_id='${course}'`)).completed_lessons,[0]);
await as(a,`update course_progress set completed_lessons='{1,0}' where course_id='${course}'`);
for(const answers of ['NULL',"'{}'","'{0,0}'","'{2}'","'{-1}'","'{NULL}'","'{{0},{0}}'"]) {
 await denied(a,`select complete_course('${course}', ${answers})`);
}
let progress=await scalar(a,`select * from complete_course('${course}', '{1}')`);
assert.equal(progress.quiz_score,0); assert.equal(progress.completed_at,null);
assert.equal((await as(a,`select * from user_badges where badge_id='40000000-0000-4000-8000-000000000003'`)).rows.length,0);
progress=await scalar(a,`select * from complete_course('${course}', '{0}')`);
assert.equal(progress.quiz_score,100); assert.ok(progress.completed_at);
const completedAt=progress.completed_at;
progress=await scalar(a,`select * from complete_course('${course}', '{1}')`);
assert.equal(progress.quiz_score,100); assert.deepEqual(progress.completed_at,completedAt);
await denied(a,`update course_progress set completed_lessons='{0}' where course_id='${course}'`);
assert.equal((await as(a,`select * from user_badges where badge_id='40000000-0000-4000-8000-000000000003'`)).rows.length,1);
await as(a,`insert into course_progress(course_id,completed_lessons) values('${training}','{0}')`);
await as(a,`select complete_course('${training}','{}')`);
assert.equal((await as(a,'select * from ambassador_certifications')).rows.length,0);
assert.equal((await scalar(a,`select role from profiles where id='${a}'`)).role,'mom');
await as(b,`insert into course_progress(course_id,completed_lessons) values('${training}','{0}')`);
await as(b,`select complete_course('${training}','{}')`);
await as(b,`select complete_course('${training}','{}')`);
assert.equal((await as(b,'select * from ambassador_certifications')).rows.length,1);
await denied(a,`insert into ambassador_certifications(user_id,module_id) values('${a}','${training}')`);
// Malformed and unpublished authoring must fail closed, even for admins.
await db.exec(`insert into courses(id,title,lessons,quiz,published) values('${missing}','Validation','[{"title":"one"}]','[]',false)`);
await denied(a,`insert into course_progress(course_id) values('${missing}')`);
await denied(admin,`select complete_course('${missing}','{}')`);
await db.exec(`update courses set published=true where id='${missing}'`);
await as(a,`insert into course_progress(course_id,completed_lessons) values('${missing}','{0}')`);
for(const quiz of ['{}','[{"options":["a","b"]}]','[{"options":["a","b"],"answerIndex":3}]','[{"options":["a","b"],"answerIndex":"0"}]','[{"options":{},"answerIndex":0}]']) {
 await db.exec(`update courses set quiz='${quiz}' where id='${missing}'`);
 await denied(a,`select complete_course('${missing}','{0}')`);
}
await db.exec(`update courses set quiz='[{"options":["a","b"],"answerIndex":0},{"options":["a","b"],"answerIndex":1}]' where id='${missing}'`);
assert.equal((await scalar(a,`select * from complete_course('${missing}','{0,0}')`)).quiz_score,50);
await db.exec(`update courses set lessons='[]',quiz='[]' where id='${missing}'`);
await denied(a,`select complete_course('${missing}','{}')`);
// Milestones arise only from successful writes and remain idempotent.
assert.equal((await as(a,`select * from user_badges where badge_id='40000000-0000-4000-8000-000000000001'`)).rows.length,1);
await as(a,`insert into savings_goals(user_id,name,target_amount,current_amount) values('${a}','Emergency',100,50)`);
assert.equal((await as(a,`select * from user_badges where badge_id='40000000-0000-4000-8000-000000000002'`)).rows.length,0);
await denied(b,`insert into savings_goals(user_id,name,target_amount,current_amount) values('${a}','Forged',100,100)`);
await as(a,`update savings_goals set current_amount=100`);
await as(a,`update savings_goals set current_amount=110`);
assert.equal((await as(a,`select * from user_badges where badge_id='40000000-0000-4000-8000-000000000002'`)).rows.length,1);
await as(b,`insert into savings_goals(user_id,name,target_amount,current_amount) values('${b}','Already saved',10,20)`);
assert.equal((await as(b,`select * from user_badges where badge_id='40000000-0000-4000-8000-000000000002'`)).rows.length,1);
await as(b,`delete from registrations where id='${rid}'`);
await as(admin,`delete from registrations where id='${rid}'`);
assert.equal((await as(a,'select * from registrations')).rows.length,1);
await as(a,`delete from registrations where id='${rid}'`);
assert.equal((await as(a,'select * from registrations')).rows.length,0);
await as(a,`select register_free_workshop('${workshop}')`);
// Published content analytics, no spoofed owner/date or direct client writes.
const video='60000000-0000-4000-8000-000000000001', brochure='70000000-0000-4000-8000-000000000001';
await denied(a,`select record_content_event('video','${video}')`);
await denied(a,`select record_content_event('brochure','${brochure}')`);
await denied(a,`select record_content_event('other','${video}')`);
await denied(a,`select record_content_event('video','${missing}')`);
await db.exec(`update videos set published=true; update brochures set published=true`);
assert.equal((await scalar(a,`select record_content_event('video','${video}') as recorded`)).recorded,true);
assert.equal((await scalar(a,`select record_content_event('video','${video}') as recorded`)).recorded,false);
await as(b,`select record_content_event('video','${video}')`);
await as(a,`select record_content_event('brochure','${brochure}')`);
assert.equal((await as(a,'select * from content_events')).rows.length,0);
assert.equal((await as(b,'select * from content_events')).rows.length,0);
assert.equal((await as(admin,'select * from content_events')).rows.length,3);
await denied(a,`insert into content_events(user_id,content_type,content_id) values('${a}','video','${video}')`);
await denied(admin,`update content_events set event_date='2020-01-01'`);
await denied(a,'delete from content_events');
await db.exec(`update content_events set event_date=event_date-1 where user_id='${a}' and content_type='video'`);
assert.equal((await scalar(a,`select record_content_event('video','${video}') as recorded`)).recorded,true);
// Reports flag visible content, never hide it or permit arbitrary moderation.
await denied(a,`select report_forum('${post}',false)`);
await as(b,`select moderate_forum('${post}',false,false)`);
await as(a,`insert into forum_comments(user_id,post_id,body) values('${a}','${post}','Comment')`);
const comment=(await db.query('select id from forum_comments')).rows[0].id;
await as(b,`select report_forum('${post}',false)`);
await as(a,`select report_forum('${post}',false)`);
assert.deepEqual(await scalar(b,`select flagged,hidden from forum_posts where id='${post}'`),{flagged:true,hidden:false});
await as(a,`select report_forum('${comment}',true)`);
assert.equal((await scalar(b,`select flagged from forum_comments where id='${comment}'`)).flagged,true);
await denied(a,`update forum_posts set flagged=false where id='${post}'`);
await denied(a,`select report_forum('${missing}',false)`);
await denied(a,`select report_forum('${post}',null)`);
await as(b,`select moderate_forum('${post}',false,true)`);
await denied(a,`select report_forum('${comment}',true)`);
await as(b,`select moderate_forum('${post}',false,false)`);
await as(b,`select moderate_forum('${comment}',true,true)`);
await denied(a,`select report_forum('${comment}',true)`);
for(const sql of [`select complete_course('${course}','{0}')`,`select record_content_event('video','${video}')`,`select report_forum('${post}',false)`]) {
 await denied('',sql);
 await db.exec('set role anon');
 await assert.rejects(()=>db.query(sql));
 await db.exec('reset role');
}
await db.exec('set role anon');
await assert.rejects(()=>db.query('select * from content_events'));
await db.exec('reset role');
await db.exec(`delete from auth.users where id='${a}'`);
assert.equal((await db.query(`select * from content_events where user_id='${a}'`)).rows.length,0);
assert.equal((await db.query(`select * from course_progress where user_id='${a}'`)).rows.length,0);
assert.equal((await db.query(`select * from user_badges where user_id='${a}'`)).rows.length,0);
console.log('PASS all migrations + seed; identity/RLS/storage; free RSVP/cancellation; lesson validation/grading/certifications; milestone badges; content analytics; forum reports; anonymous denial; deletion cascades');
await db.close();
