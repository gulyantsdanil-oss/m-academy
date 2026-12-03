-- Math Lab teacher feedback: TEST ONLY.
-- Apply after 20261203160000_canonical_math_lab_topics.sql.
begin;
create table public.math_lab_reviews(
 report_id uuid primary key references public.math_lab_reports(id) on delete cascade,
 school_id uuid not null references public.schools(id) on delete cascade,
 class_id uuid not null,
 graded_by uuid not null references auth.users(id),
 score smallint not null check(score between 0 and 10),
 feedback text not null check(length(btrim(feedback)) between 5 and 1200),
 reviewed_at timestamptz not null default now(),
 foreign key(class_id,school_id) references public.classes(id,school_id) on delete cascade
);
create index math_lab_reviews_class_idx on public.math_lab_reviews(class_id);
alter table public.math_lab_reviews enable row level security;
alter table public.math_lab_reviews force row level security;
create policy math_lab_reviews_read on public.math_lab_reviews for select to authenticated
using(
 (app_private.has_role(school_id,array['teacher']) and app_private.is_teacher_of(class_id))
 or (app_private.has_role(school_id,array['student']) and app_private.is_student_of(class_id)
  and exists(select 1 from public.math_lab_reports r where r.id=report_id and r.student_id=(select auth.uid())))
);
revoke all on public.math_lab_reviews from public,anon,authenticated;
grant select on public.math_lab_reviews to authenticated;

-- One-time teacher review. No client INSERT/UPDATE/DELETE.
create function public.review_math_lab_report(p_report uuid,p_score integer,p_feedback text)
returns uuid language plpgsql security definer set search_path=''
as $$
declare
 v_uid uuid := (select auth.uid());
 v_report public.math_lab_reports%rowtype;
begin
 if v_uid is null then raise exception 'Authentication required' using errcode='28000'; end if;
 if p_score is null or p_score not between 0 and 10 or p_feedback is null
  or length(pg_catalog.btrim(p_feedback)) not between 5 and 1200 then
  raise exception 'Invalid review'; end if;
 select * into v_report from public.math_lab_reports where id=p_report;
 if not found or not app_private.has_role(v_report.school_id,array['teacher'])
  or not app_private.is_teacher_of(v_report.class_id) then
  raise exception 'Only assigned teacher may review this report' using errcode='42501'; end if;
 insert into public.math_lab_reviews(report_id,school_id,class_id,graded_by,score,feedback)
 values(v_report.id,v_report.school_id,v_report.class_id,v_uid,p_score,pg_catalog.btrim(p_feedback));
 return v_report.id;
end;
$$;
revoke all on function public.review_math_lab_report(uuid,integer,text) from public,anon;
grant execute on function public.review_math_lab_report(uuid,integer,text) to authenticated;
commit;
