import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url);
const files=[
 'curriculum-data.js','math-lab-engines.js','math-lab-topic-specs.js',
 'math-lab-topic-render.js','math-lab-inquiry.js','learning-objectives-data.js'
];
const sandbox={window:{}};
for(const name of files){
 const text=readFileSync(new URL(name,root),'utf8');
 runInNewContext(text,sandbox,{filename:name,timeout:10000});
}
const W=sandbox.window;
const all=W.MAcademyCurriculum.flatMap((program,course)=>
 program.topics.map((title,row)=>({...W.MAcademyLabTopics.create(program,title,course,row),course,row})));
const active=W.MAcademyLabSpecial,task=W.MAcademyInquiry;
test('Catalog is deterministic and every school topic has a unique stable ID',()=>{
 assert.equal(W.MAcademyCurriculum.length,16);
 assert.equal(all.length,342);
 assert.equal(new Set(all.map(t=>t.id)).size,342);
 assert.equal(new Set(all.map(t=>t.mode)).size,65);
 assert.deepEqual([...new Set(all.map(t=>t.grade))],[5,6,7,8,9,10,11]);
});
test('Math Lab creates valid parameters, graphics, and A/B/C inquiry tasks for every topic',()=>{
 const invalid=[];
 for(const t of all){
  try{
   const p=active.parameters(t);
   assert.equal(p.length,10);
   assert.ok(Number.isFinite(Number(p[3]))&&Number.isFinite(Number(p[8])));
   assert.ok(p[3]>=p[1]&&p[3]<=p[2]);
   assert.ok(p[8]>=p[6]&&p[8]<=p[7]);
   const v={a:p[3],b:p[8]};
   const model=active.render(t,v);
   assert.ok(model.svg.includes('<svg'));
   assert.ok(Array.isArray(model.metrics));
   const abc=task.build(t,v,active);
   for(const stage of ['stageA','stageB','stageC'])assert.ok(abc[stage]?.length>10);
   assert.ok(abc.changed.a!==v.a||abc.changed.b!==v.b);
   if(abc.auto){
    assert.ok(Number.isFinite(abc.answer));
    assert.equal(task.check(abc,String(abc.answer)).ok,true);
    assert.equal(task.check(abc,String(abc.answer+Math.max(2,Math.abs(abc.answer)*0.1))).ok,false);
   }
  }catch(e){invalid.push(t.id+': '+e.message)}
 }
 assert.deepEqual(invalid,[]);
});
test('Learning objective records never lack provenance',()=>{
 const r=W.MAcademyObjectives?.records;
 assert.ok(Array.isArray(r)&&r.length>0);
 for(const goal of r){
  assert.match(goal.code,/^(?:[5-9]|10|11)\.\d+\.\d+\.\d+$/);
  assert.match(goal.sourceUrl,/^https:\/\//);
  assert.ok(goal.status);
 }
});
test('Pre-release links and research pages remain available',()=>{
 for(const name of ['index.html','pre-final.html','math-lab.html','math-lab-audit.html','math-lab-print.html','math-lab-journal.html']){
  const contents=readFileSync(new URL(name,root),'utf8');
  assert.ok(contents.includes('<html')||contents.includes('<!DOCTYPE html>'),name);
 }
 assert.match(readFileSync(new URL('math-lab.html',root),'utf8'),/pre-final\.html/);
 assert.match(readFileSync(new URL('pre-final.html',root),'utf8'),/pre-final-audit\.js/);
});

test('Independent numerical identities: arithmetic, geometric, Pythagorean and similarity',()=>{
 function metricsFor(mode,a,b){
  const t=all.find(x=>x.mode===mode);
  assert.ok(t,'Missing mode '+mode);
  return new Map(active.render(t,{a,b}).metrics.map(([label,value])=>[label,String(value)]));
 }
 let m=metricsFor('arithSeq',2,3);
 assert.equal(Number(m.get('a₆')),17);
 assert.equal(Number(m.get('S₆')),57);
 m=metricsFor('geomSeq',2,2);
 assert.equal(Number(m.get('b₆')),64);
 assert.equal(Number(m.get('S₆')),126);
 m=metricsFor('pythagorean',3,4);
 assert.equal(Number(m.get('c')),5);
 m=metricsFor('triangleSimilarity',3,2);
 assert.equal(Number(m.get('Новая сторона')),6);
 assert.equal(Number(m.get('Площадь ×')),4);
});
