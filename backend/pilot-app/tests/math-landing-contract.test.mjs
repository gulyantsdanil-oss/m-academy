import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const get=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const landing=get('components/MathLanding.tsx');
const home=get('app/page.tsx');
const css=get('app/styles.css');

test('public landing has Eco Club-style sections and bilingual language controls',()=>{
 for(const anchor of ['math-about','math-paths','math-lab','math-activity','academy-access']){
  assert.ok(landing.includes(anchor)||home.includes(anchor),'missing '+anchor);
 }
 assert.match(landing,/useState<'ru'\|'kz'>\('ru'\)/);
 assert.match(landing,/aria-pressed=\{lang==='ru'\}/);
 assert.match(landing,/aria-pressed=\{lang==='kz'\}/);
 assert.match(landing,/Математика за пределами учебника/);
 assert.match(landing,/Оқулық шеңберінен тыс математика/);
});

test('arithmetic progression calculator uses correct n-th and finite sum formulas',()=>{
 assert.match(landing,/nth=a\+\(n-1\)\*d/);
 assert.match(landing,/sum=n\*\(2\*a\+\(n-1\)\*d\)\/2/);
 for(const [a,d,n,expectedNth,expectedSum] of [[2,3,6,17,57],[0,0,10,0,0],[-3,2,5,5,5],[6,-2,4,0,12]]){
  const nth=a+(n-1)*d,sum=n*(2*a+(n-1)*d)/2;
  assert.deepEqual([nth,sum],[expectedNth,expectedSum]);
 }
});

test('redesign preserves Google auth and teacher/admin/student tools',()=>{
 assert.match(home,/import \{MathLanding\} from '@\/components\/MathLanding'/);
 assert.match(home,/<MathLanding\/>/);
 assert.match(home,/id="academy-access"/);
 assert.match(home,/signInWithGoogle/);
 assert.match(home,/auth\.signInWithOAuth/);
 assert.match(home,/active\.membership\.role==='admin'/);
 assert.match(home,/active\.membership\.role==='teacher'/);
 assert.match(home,/active\.membership\.role==='student'/);
 assert.match(home,/id="teacher-materials"/);
 assert.match(home,/id="teacher-assignments"/);
 assert.match(css,/\.math-cover/);
 assert.match(css,/\.math-lab/);
 assert.match(css,/@media\(max-width:520px\)/);
});

test('teacher screenshots: KTP import appears only in KTP mode and editors stay constrained',()=>{
 const teacher=get('components/TeacherMaterials.tsx');
 assert.match(teacher,/\{kind==='ktp'&&<section className="card">\s*<h3>Импорт КТП из Excel/);
 assert.match(css,/\.math-home-main>#teacher-materials/);
 assert.match(css,/\.math-home-main>#teacher-assignments/);
 assert.match(css,/max-width:1144px/);
});
