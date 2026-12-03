-- Math Lab reports: separate protected pilot storage (TEST environment only).
-- Apply AFTER 20261123110000_teacher_materials.sql. No production learner data.
begin;

create table public.math_lab_reports (
 id uuid primary key default gen_random_uuid(),
 school_id uuid not null,
 class_id uuid not null,
 student_id uuid not null references auth.users(id) on delete cascade,
 topic_key text not null check(topic_key ~ '^[0-9]{1,3}:[0-9]{1,3}$'),
 topic_title text not null check(length(btrim(topic_title)) between 3 and 250),
 learning_objective text not null default '' check(length(learning_objective)<=500),
 hypothesis text not null check(length(btrim(hypothesis)) between 10 and 1200),
 conclusion text not null check(length(btrim(conclusion)) between 10 and 1800),
 observations jsonb not null default '[]'::jsonb
  check(jsonb_typeof(observations)='array' and jsonb_array_length(observations) between 2 and 25 and octet_length(observations::text)<=16000),
 stage_a boolean not null default false,
 stage_b boolean not null default false,
 stage_c boolean not null default false,
 submitted_at timestamptz not null default now(),
 foreign key(class_id,school_id) references public.classes(id,school_id) on delete cascade,
 unique(class_id,student_id,topic_key)
);
create index math_lab_student_idx on public.math_lab_reports(student_id,submitted_at desc);
create index math_lab_class_idx on public.math_lab_reports(class_id,submitted_at desc);

alter table public.math_lab_reports enable row level security;
alter table public.math_lab_reports force row level security;

-- RLS SELECT checks ACTIVE role and enrollment/assignment, not supplied client labels.
create policy math_lab_select_own_or_assigned on public.math_lab_reports
 for select to authenticated
 using(
 (student_id=(select auth.uid()) and app_private.has_role(school_id,array['student'])
  and app_private.is_student_of(class_id))
 or (app_private.has_role(school_id,array['teacher']) and app_private.is_teacher_of(class_id))
 );

revoke all on public.math_lab_reports from public,anon,authenticated;
grant select on public.math_lab_reports to authenticated;

-- Atomic submission: no client-chosen student/school, no anonymous or direct write.
create function public.submit_math_lab_report(
 p_class_id uuid,
 p_topic_key text,
 p_topic_title text,
 p_learning_objective text,
 p_hypothesis text,
 p_conclusion text,
 p_observations jsonb,
 p_stage_a boolean,
 p_stage_b boolean,
 p_stage_c boolean
) returns uuid
language plpgsql security definer set search_path=''
as $$
declare
 v_student uuid := (select auth.uid());
 v_school uuid;
 v_id uuid;
begin
 if v_student is null then raise exception 'Authentication required' using errcode='28000'; end if;
 select c.school_id into v_school from public.classes c where c.id=p_class_id;
 if v_school is null
    or not app_private.has_role(v_school,array['student'])
    or not app_private.is_student_of(p_class_id) then
  raise exception 'Class enrollment required' using errcode='42501';
 end if;
 if p_topic_key is null or p_topic_key !~ '^[0-9]{1,3}:[0-9]{1,3}$'
   or p_topic_title is null or length(pg_catalog.btrim(p_topic_title)) not between 3 and 250
   or coalesce(length(p_learning_objective),0)>500
   or p_hypothesis is null or length(pg_catalog.btrim(p_hypothesis)) not between 10 and 1200
   or p_conclusion is null or length(pg_catalog.btrim(p_conclusion)) not between 10 and 1800
   or p_observations is null or jsonb_typeof(p_observations)<>'array'
   or jsonb_array_length(p_observations) not between 2 and 25
   or octet_length(p_observations::text)>16000 then
  raise exception 'Invalid research content';
 end if;
 if p_stage_a is distinct from true or p_stage_b is distinct from true
    or p_stage_c is distinct from true then
  raise exception 'Complete the research stages before submission';
 end if;
 if exists(
  select 1 from jsonb_array_elements(p_observations) as obs(value)
  where jsonb_typeof(obs.value)<>'string'
    or length(obs.value #>> '{}')>1000
 ) then raise exception 'Invalid observation entry'; end if;
 if (select count(distinct split_part(obs.value #>> '{}',';',1)||';'||split_part(obs.value #>> '{}',';',2))
     from jsonb_array_elements(p_observations) obs(value))<2 then
  raise exception 'At least two different parameter sets are required'; end if;

 insert into public.math_lab_reports(
  school_id,class_id,student_id,topic_key,topic_title,learning_objective,
  hypothesis,conclusion,observations,stage_a,stage_b,stage_c
 )values(
  v_school,p_class_id,v_student,p_topic_key,pg_catalog.btrim(p_topic_title),
  coalesce(p_learning_objective,''),p_hypothesis,p_conclusion,
  p_observations,true,true,true
 )returning id into v_id;
 return v_id;
end;
$$;
revoke all on function public.submit_math_lab_report(uuid,text,text,text,text,text,jsonb,boolean,boolean,boolean) from public,anon;
grant execute on function public.submit_math_lab_report(uuid,text,text,text,text,text,jsonb,boolean,boolean,boolean) to authenticated;
commit;
