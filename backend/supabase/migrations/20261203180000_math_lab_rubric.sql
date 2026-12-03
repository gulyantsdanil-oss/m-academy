-- Structured 10-point Math Lab rubric; TEST pilot only.
-- Enforces score = sum of four criteria on the database, not in browser.
begin;
alter table public.math_lab_reviews
 add column hypothesis_points smallint not null default 0 check(hypothesis_points between 0 and 2),
 add column experiments_points smallint not null default 0 check(experiments_points between 0 and 3),
 add column reasoning_points smallint not null default 0 check(reasoning_points between 0 and 3),
 add column conclusion_points smallint not null default 0 check(conclusion_points between 0 and 2);
-- Existing pilot reviews use previous unstructured scores; backfill is deliberately
-- not faked. Fail this migration if manual assessment records already exist.
do $$ begin
 if exists(select 1 from public.math_lab_reviews) then
   raise exception 'Existing reviews require manual rubric migration; abort';
 end if;
end $$;
alter table public.math_lab_reviews add constraint math_lab_review_total_matches_rubric
 check(score=hypothesis_points+experiments_points+reasoning_points+conclusion_points);

-- Remove obsolete score-only privileged RPC, so even older clients cannot bypass the rubric.
revoke all on function public.review_math_lab_report(uuid,integer,text) from public,anon,authenticated;
drop function public.review_math_lab_report(uuid,integer,text);

create function public.review_math_lab_rubric(
 p_report uuid,
 p_hypothesis integer,
 p_experiments integer,
 p_reasoning integer,
 p_conclusion integer,
 p_feedback text
) returns uuid language plpgsql security definer set search_path=''
as $$
declare
 v_uid uuid := (select auth.uid());
 v_report public.math_lab_reports%rowtype;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_hypothesis is null or p_hypothesis not between 0 and 2
  or p_experiments is null or p_experiments not between 0 and 3
  or p_reasoning is null or p_reasoning not between 0 and 3
  or p_conclusion is null or p_conclusion not between 0 and 2
  or p_feedback is null or length(pg_catalog.btrim(p_feedback)) not between 5 and 1200 then
   raise exception 'Invalid rubric or feedback';
 end if;
 select * into v_report from public.math_lab_reports where id=p_report;
 if not found
   or not app_private.has_role(v_report.school_id,array['teacher'])
   or not app_private.is_teacher_of(v_report.class_id) then
  raise exception 'Only assigned teacher may review this report' using errcode='42501';
 end if;
 insert into public.math_lab_reviews(
  report_id,school_id,class_id,graded_by,score,feedback,
  hypothesis_points,experiments_points,reasoning_points,conclusion_points
 ) values(
  v_report.id,v_report.school_id,v_report.class_id,v_uid,
  p_hypothesis+p_experiments+p_reasoning+p_conclusion,pg_catalog.btrim(p_feedback),
  p_hypothesis,p_experiments,p_reasoning,p_conclusion
 );
 return v_report.id;
end;
$$;
revoke all on function public.review_math_lab_rubric(uuid,integer,integer,integer,integer,text) from public,anon;
grant execute on function public.review_math_lab_rubric(uuid,integer,integer,integer,integer,text) to authenticated;
commit;
