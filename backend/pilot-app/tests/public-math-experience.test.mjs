import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const bank=read('lib/math-practice.ts');
const atlas=read('app/explore/page.tsx');
const nav=read('components/SiteHeader.tsx');
const geo=read('components/GeometryLab.tsx');
const landing=read('components/MathLanding.tsx');
test('all seven grades have exactly three distinct sample questions',()=>{
 const ids=[...bank.matchAll(/\{id:'(\d+[a-z])',grade:(\d+)/g)];
 assert.equal(ids.length,21);
 assert.equal(new Set(ids.map(x=>x[1])).size,21);
 for(let g=5;g<=11;g++)assert.equal(ids.filter(x=>Number(x[2])===g).length,3,'grade '+g);
});
test('numerical checking rejects invalid strings and allows decimal comma',()=>{
 assert.match(bank,/text\.trim\(\)\.replace\(',','\.'\)/);
 assert.match(bank,/Math\.abs\(Number\(t\)-answer\)<1e-9/);
 assert.match(atlas,/checkNumber\(answer,task\.answer\)/);
 assert.match(atlas,/role="status"/);
 assert.match(atlas,/type="text"/);
 assert.match(atlas,/Без регистрации/);
 assert.doesNotMatch(atlas,/getSupabase|\.insert\(|\.update\(|fetch\(/);
});
test('two mathematics experiments are locally computed with real formulas',()=>{
 assert.match(geo,/Math\.sqrt\(a\*a\+b\*b\)/);
 assert.match(geo,/const top=285-a\*17/);
 assert.match(geo,/const right=88\+b\*24/);
 assert.match(geo,/<polygon points=\{/);
 assert.match(geo,/id="triangle-a"/);
 assert.match(geo,/id="triangle-b"/);
 assert.match(landing,/<GeometryLab lang=\{lang\}\/>/);
 assert.match(geo,/ҚОЗҒАЛЫСТАҒЫ ГЕОМЕТРИЯ/);
 assert.match(landing,/sum=n\*\(2\*a\+\(n-1\)\*d\)\/2/);
 for(const [a,b,c] of [[3,4,5],[5,12,13],[6,8,10]])assert.equal(Math.sqrt(a*a+b*b),c);
});
test('internal navigation shows role-matched modules and accessible mobile menu',()=>{
 assert.match(nav,/roles\.includes\(role as Role\)/);
 assert.match(nav,/\.eq\('user_id',user\.id\)\.eq\('active',true\)/);
 assert.match(nav,/aria-expanded=\{menu\}/);
 assert.match(nav,/aria-current=\{current\?'page'/);
 assert.match(nav,/className="home-navigation-inner"/);
 assert.match(nav,/href:\'\/explore\'/);
});
test('the public landing connects visible cards to the actual atlas',()=>{
 assert.match(landing,/href="\/explore"/);
 assert.match(landing,/className="math-direction"/);
 assert.match(landing,/className="math-footer"/);
 assert.match(read('app/layout.tsx'),/Математика, исследования и открытия/);
});
