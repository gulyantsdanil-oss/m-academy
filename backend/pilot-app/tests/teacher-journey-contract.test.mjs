import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const overview=read('../app/overview/page.tsx');
const home=read('../app/page.tsx');
const css=read('../app/styles.css');
test('teacher journey reads school-scoped role-scoped records from Supabase',()=>{
 assert.match(overview,/\.eq\('school_id',school\)/);
 assert.match(overview,/\.eq\('teacher_id',identity\)/);
 for(const entity of ['curriculum_plans','curriculum_topics','lesson_drafts','assignments','class_teachers']){
  assert.ok(overview.includes("'"+entity+"'"),entity);
 }
 assert.match(overview,/const permitted=new Set/);
});
test('five milestones describe real state, not fabricated progress',()=>{
 for(const condition of [
 'ownClasses.length>0','snapshot.plans.length>0','snapshot.topics.length>0','snapshot.drafts.length>0','countPublished>0']){
  assert.ok(overview.includes(condition),condition);
 }
 assert.match(overview,/teacher-workflow-five/);
 assert.match(overview,/step\.done\?'Есть материалы'/);
 assert.match(overview,/Нет назначений/);
});
test('KTP milestone links to actual home editor and user-visible labels match current capabilities',()=>{
 assert.match(overview,/href:'\/#teacher-materials'/);
 assert.match(home,/id="teacher-materials"/);
 assert.doesNotMatch(home,/Редактор заданий и отправка результатов — следующий этап/);
 assert.match(css,/teacher-workflow-five/);
 assert.match(css,/@media\(max-width:690px\).*teacher-workflow-five/);
});

test('published milestone is limited to work authored by the current teacher',()=>{
 assert.match(overview,/teacher_id:string;topic:string;published:boolean/);
 assert.match(overview,/a\.teacher_id===identity/);
 assert.match(overview,/\.select\('id,class_id,teacher_id,topic,published,created_at'\)/);
});
