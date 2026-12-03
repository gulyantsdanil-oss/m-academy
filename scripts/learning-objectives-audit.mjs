/* Validation of sourced objectives only, not certification of 2026-27 curriculum. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const text=readFileSync(new URL('../learning-objectives-data.js',import.meta.url),'utf8');
const sandbox={window:{}};vm.createContext(sandbox);vm.runInContext(text,sandbox,{timeout:3000});
const db=sandbox.window.MAcademyObjectives;
assert.ok(db&&Array.isArray(db.records)&&Array.isArray(db.sourceIndex));
assert.equal(db.sourceIndex.length,16,'Expected each profile/course reference');
assert.ok(db.records.length>=90,'Source registry incomplete');
const unique=new Set();
for(const record of db.records){
 assert.match(record.code,/^(?:[5-9]|1[01])\.\d+\.\d+\.\d+$/);
 assert.equal(Number(record.code.split('.')[0]),record.grade,'Code grade differs from record grade');
 assert.ok(['math','algebra','geometry','analysis'].includes(record.subject));
 assert.ok(record.summary.length>=9&&record.summary.length<=160);
 assert.ok(/^https:\/\//.test(record.sourceUrl),'Source URL required');
 assert.ok(['official','secondary','academy_historical'].includes(record.sourceClass));
 assert.match(record.status,/needs_.*confirmation/,'Must not mark historical codes certified for current year');
 assert.ok(record.grade>=10?record.profile==='emn'||record.profile==='ogn':!record.profile,'Program track invalid');
 const key=[record.grade,record.subject,record.profile,record.code].join('|');
 assert.ok(!unique.has(key),'Duplicate objective '+key);unique.add(key);
}
assert.ok(db.records.some(x=>x.grade===11&&x.profile==='emn'&&x.code==='11.4.1.1'));
assert.ok(db.records.some(x=>x.grade===11&&x.profile==='ogn'&&x.code==='11.3.1.1'));
for(const n of [5,6,7,8,9,10,11])assert.ok(db.records.some(x=>x.grade===n),'No objectives for grade '+n);
console.log('PASS learning objectives:',db.records.length,'records,',unique.size,'unique grade/profile/code combinations,',db.sourceIndex.length,'source references');
console.log('PASS provenance, grade alignment, curriculum-edition caveats and EMN/OGN distinction');
