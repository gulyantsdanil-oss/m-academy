import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync(new URL('../../supabase/migrations/20261203150000_math_lab_reports.sql',import.meta.url),'utf8');
const rubricMigration=readFileSync(new URL('../../supabase/migrations/20261203180000_math_lab_rubric.sql',import.meta.url),'utf8');
const reviews=readFileSync(new URL('../../supabase/migrations/20261203170000_math_lab_reviews.sql',import.meta.url),'utf8');
const topics=readFileSync(new URL('../../supabase/migrations/20261203160000_canonical_math_lab_topics.sql',import.meta.url),'utf8');
const page=readFileSync(new URL('../app/lab-reports/page.tsx',import.meta.url),'utf8');
const header=readFileSync(new URL('../components/SiteHeader.tsx',import.meta.url),'utf8');
test('Math Lab reports are restricted to active enrolled students or assigned teachers',()=>{
 assert.match(sql,/enable row level security/i);
 assert.match(sql,/force row level security/i);
 assert.match(sql,/for select to authenticated/i);
 assert.match(sql,/student_id\s*=\s*\(select auth\.uid\(\)\)/i);
 assert.match(sql,/app_private\.is_teacher_of\(class_id\)/i);
 assert.match(sql,/app_private\.is_student_of\(class_id\)/i);
 assert.match(sql,/app_private\.has_role\(school_id,array\['teacher'\]\)/i);
 assert.match(sql,/app_private\.has_role\(school_id,array\['student'\]\)/i);
});
test('Report submission uses authenticated protected RPC and not direct client insert',()=>{
 assert.match(sql,/create function public\.submit_math_lab_report/i);
 assert.match(sql,/v_student uuid := \(select auth\.uid\(\)\)/i);
 assert.match(sql,/Class enrollment required/i);
 assert.match(sql,/revoke all on public\.math_lab_reports from public,anon,authenticated/i);
 assert.match(sql,/grant select on public\.math_lab_reports to authenticated/i);
 assert.match(sql,/revoke all on function public\.submit_math_lab_report/i);
 assert.match(sql,/grant execute on function public\.submit_math_lab_report/i);
 assert.match(page,/\.rpc\('submit_math_lab_report'/);
 assert.doesNotMatch(page,/\.from\('math_lab_reports'\)\.insert\(/);
});
test('Input limits and duplicate prevention are enforced at database boundary',()=>{
 assert.match(sql,/unique\(class_id,student_id,topic_key\)/i);
 assert.match(sql,/jsonb_array_length\(p_observations\) not between 2 and 25/i);
 assert.match(sql,/octet_length\(p_observations::text\)>16000/i);
 assert.match(sql,/length\(pg_catalog\.btrim\(p_hypothesis\)\) not between 10 and 1200/i);
 assert.match(sql,/p_stage_a is distinct from true/i);
});
test('Client requires explicit import and school selection, with no automatic upload',()=>{
 assert.match(page,/await file\.text\(\)/);
 assert.match(page,/setFileContent\(parsed\)/);
 assert.match(page,/onClick=\{\(\)=>void submit\(\)\}/);
 assert.match(page,/p_class_id:activeClass/);
 assert.match(header,/href:'\/lab-reports'/);
});

test('Canonical topic catalogue includes every school topic and blocks forged titles',()=>{
 assert.match(topics,/create table public\.math_lab_topics/i);
 assert.match(topics,/force row level security/i);
 assert.match(topics,/grant select on public\.math_lab_topics to authenticated/i);
 assert.match(topics,/Unknown Math Lab topic or mismatched title/i);
 assert.match(topics,/p_topic_title is distinct from v_topic/i);
 assert.match(page,/\.from\('math_lab_topics'\)/);
 assert.match(page,/canonicalTopic\.topic_title/);
 assert.doesNotMatch(page,/setTopicTitle/);
});

test('Teacher reviews are one-time and limited to assigned class, student only reads own',()=>{
 assert.match(reviews,/create table public\.math_lab_reviews/);
 assert.match(reviews,/force row level security/i);
 assert.match(reviews,/app_private\.is_teacher_of\(class_id\)/);
 assert.match(reviews,/app_private\.is_student_of\(class_id\)/);
 assert.match(reviews,/r\.student_id=\(select auth\.uid\(\)\)/);
 assert.match(reviews,/p_score not between 0 and 10/);
 assert.match(reviews,/Only assigned teacher may review this report/);
 assert.match(reviews,/revoke all on public\.math_lab_reviews from public,anon,authenticated/);
 assert.match(reviews,/grant select on public\.math_lab_reviews to authenticated/);
 assert.match(rubricMigration,/create function public\.review_math_lab_rubric/);
 assert.match(rubricMigration,/drop function public\.review_math_lab_report/);
 assert.match(page,/\.rpc\('review_math_lab_rubric'/);
 assert.doesNotMatch(page,/\.from\('math_lab_reviews'\)\.insert\(/);
});

test('Teacher research export is role gated and spreadsheet formula safe',()=>{
 assert.match(page,/function exportReviewsCSV\(\)/);
 assert.match(page,/if\(role!=='teacher'\)return/);
 assert.match(page,/visibleReports\.map\(/);
 assert.match(page,/reports\.filter\(r=>r\.class_id===activeClass\)/);
 assert.match(page,/csvCell\(value:unknown\)/);
 assert.match(page,/\[=\+@-\]/);
 assert.match(page,/URL\.revokeObjectURL/);
 assert.match(page,/Гипотеза|гипотеза/);
 assert.match(page,/0–10|0–2/);
});

test('Four teacher criterion scores are validated in database and match total',()=>{
 assert.match(rubricMigration,/check\(score=hypothesis_points\+experiments_points\+reasoning_points\+conclusion_points\)/);
 assert.match(rubricMigration,/p_hypothesis not between 0 and 2/);
 assert.match(rubricMigration,/p_experiments not between 0 and 3/);
 assert.match(rubricMigration,/p_reasoning not between 0 and 3/);
 assert.match(rubricMigration,/p_conclusion not between 0 and 2/);
 assert.match(page,/p_hypothesis:Number\(draft\.hypothesis\)/);
 assert.match(page,/p_experiments:Number\(draft\.experiments\)/);
 assert.match(page,/p_reasoning:Number\(draft\.reasoning\)/);
 assert.match(page,/p_conclusion:Number\(draft\.conclusion\)/);
 assert.match(page,/g\?\.hypothesis_points\?\?/);
});
