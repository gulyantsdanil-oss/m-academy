import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const pages=['index.html','final.html','404.html','math-lab.html','math-lab-print.html','math-lab-journal.html','teacher-hub.html','catalog.html','lesson.html','tasks.html'];
test('Final public routes and diagnostic modules exist',()=>{
 for(const name of pages)assert.ok(existsSync(path.join(root,name)),name);
 for(const name of ['pre-final-audit.js','math-lab-audit.html','tests/math-lab-catalogue.test.mjs'])assert.ok(existsSync(path.join(root,name)),name);
});
test('All root-relative links of top-level release pages have files',()=>{
 for(const name of ['index.html','final.html','404.html','math-lab.html','teacher-hub.html']){
  const html=readFileSync(path.join(root,name),'utf8');
  assert.match(html,/<html/i,name);
  const refs=[...html.matchAll(/(?:href|src)=["']\.\/([^"'#?]+)(?:[?#][^"']*)?["']/g)].map(x=>x[1]);
  for(const ref of refs){
   assert.ok(!ref.includes('..'),'path traversal in '+name);
   assert.ok(existsSync(path.join(root,ref)),name+' links to missing '+ref);
  }
 }
});
test('Final route does not impersonate approved student production authentication',()=>{
 const final=readFileSync(path.join(root,'final.html'),'utf8');
 assert.match(final,/Финальная версия/);
 assert.match(final,/защищённ|пилот/i);
 assert.match(final,/Math Lab/);
 assert.match(final,/pre-final-audit\.js/);
 const home=readFileSync(path.join(root,'index.html'),'utf8');
 assert.match(home,/href="\.\/final\.html"/);
 assert.match(home,/href="\.\/math-lab\.html"/);
});
