import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {runInNewContext} from 'node:vm';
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

test('Landing page contains an accessible bilingual interactive mathematics preview',()=>{
 const html=readFileSync(path.join(root,'index.html'),'utf8');
 assert.match(html,/id="homeLabDemo"/);
 assert.match(html,/id="demoCurve"/);
 assert.match(html,/id="demoA"/);
 assert.match(html,/id="demoB"/);
 assert.ok(html.includes('home-lab-demo.js'));
 assert.match(html,/href="#home-content"/);
 assert.match(html,/Инструменты учителю/);
 assert.match(html,/data-kk="Мұғалім құралдары"/);
});
test('Interactive graph responds to parameters and handles the degenerate a=0 case',()=>{
 const attrs={};
 const create=()=>({value:'',textContent:'',listeners:{},setAttribute(k,v){this[k]=v},append(){},addEventListener(k,fn){this.listeners[k]=fn}});
 const nodes=new Map(['demoA','demoB','demoCurve','demoZero','demoVertex','demoFormula','demoSummary','demoGrid','demoReset'].map(id=>[id,create()]));
 nodes.get('demoA').value='1';nodes.get('demoB').value='0';
 const rootElement={querySelector(q){return nodes.get(q.slice(1))}};
 const document={documentElement:{lang:'ru'},getElementById(id){return id==='homeLabDemo'?rootElement:null},createElementNS(){return create()}};
 const browser={};
 const source=readFileSync(path.join(root,'home-lab-demo.js'),'utf8');
 runInNewContext(source,{document,window:browser});
 const positive=nodes.get('demoCurve').d;
 assert.ok(positive&&positive.includes('M'));
 assert.match(nodes.get('demoSummary').textContent,/Вершина/);
 nodes.get('demoB').value='2';nodes.get('demoB').listeners.input();
 assert.ok(nodes.get('demoFormula').textContent.includes('+ 2'));
 assert.notEqual(nodes.get('demoCurve').d,positive);
 nodes.get('demoA').value='0';nodes.get('demoA').listeners.input();
 assert.match(nodes.get('demoSummary').textContent,/Постоянная функция/);
 assert.equal(nodes.get('demoVertex').visibility,'hidden');
 document.documentElement.lang='kk';
 browser.MAcademyHomeDemo.refreshLabels();
 assert.match(nodes.get('demoSummary').textContent,/Тұрақты функция/);
 nodes.get('demoReset').listeners.click();
 assert.equal(nodes.get('demoA').value,'1');
 assert.equal(nodes.get('demoB').value,'0');
});
test('The seven central pages share visual tokens and keyboard navigation',()=>{
 for(const p of ['catalog.html','lesson.html','teacher-hub.html','student-dashboard.html','math-lab.html','math-lab-journal.html','final.html']){
  const contents=readFileSync(path.join(root,p),'utf8');
  assert.ok(contents.includes('academy-release.css'),p);
  assert.match(contents,/class="ma-skip"/,p);
  assert.match(contents,/id="main-content"/,p);
 }
 const styles=readFileSync(path.join(root,'academy-release.css'),'utf8');
 assert.match(styles,/prefers-reduced-motion/);
 assert.match(styles,/ma-skip:focus/);
});

test('Local data transparency, public sitemap and core index are published',()=>{
 const home=readFileSync(path.join(root,'index.html'),'utf8');
 const privacy=readFileSync(path.join(root,'privacy.html'),'utf8');
 const sitemap=readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const robots=readFileSync(path.join(root,'robots.txt'),'utf8');
 assert.ok(home.includes('href="./privacy.html"'));
 assert.ok(privacy.includes('не синхронизируются автоматически'));
 assert.ok(privacy.includes('персональные сведения детей'));
 assert.match(sitemap,/<urlset /);
 assert.ok(sitemap.includes('math-lab.html'));
 assert.ok(sitemap.includes('privacy.html'));
 assert.ok(robots.includes('Sitemap: '));
});

test('All literal static page links resolve across the complete public HTML collection',()=>{
 const known=new Set(readdirSync(root));
 const missing=[];
 let count=0;
 for(const file of known){
  if(!file.endsWith('.html'))continue;
  count++;
  const html=readFileSync(path.join(root,file),'utf8');
  for(const match of html.matchAll(/(?:href|src)=["']([^"'#?]+)(?:[?#][^"']*)?["']/g)){
   const raw=match[1];
   if(/^(?:https?:|mailto:|data:|javascript:|\/\/|#)/i.test(raw)||raw.includes('{'))continue;
   const relative=raw.replace(/^\.\//,'');
   if(!relative||relative==='.')continue;
   if(!known.has(relative))missing.push(file+' → '+relative);
  }
 }
 assert.ok(count>=39,'Expected at least 39 public HTML routes');
 assert.deepEqual(missing,[]);
});

test('Competition demonstration has safe reproducible slides and live learning route',()=>{
 const h=readFileSync(path.join(root,'competition.html'),'utf8');
 assert.match(h,/Конкурсная демонстрация/);
 assert.equal((h.match(/class="stage"/g)||[]).length,6);
 assert.match(h,/index\.html#homeLabDemo/);
 assert.match(h,/aria-hidden="false"/);
 assert.match(h,/ArrowRight/);
 assert.match(h,/Никаких вымышленных/);
 assert.match(readFileSync(path.join(root,'final.html'),'utf8'),/href="\.\/competition\.html"/);
});

test('Competition portfolio has scripts and private-by-default evidence collection',()=>{
 for(const name of ['competition.html','competition-evidence.html','competition-lesson-15min.md','competition-video-5min.md'])assert.ok(existsSync(path.join(root,name)),name);
 const page=readFileSync(path.join(root,'competition.html'),'utf8');
 const evidence=readFileSync(path.join(root,'competition-evidence.html'),'utf8');
 assert.ok(page.includes('href="./competition-evidence.html"'));
 assert.ok(page.includes('href="./competition-lesson-15min.md"'));
 assert.ok(page.includes('href="./competition-video-5min.md"'));
 assert.ok(evidence.includes('Все четыре критерия'));
 assert.ok(evidence.includes('URL.createObjectURL'));
 assert.ok(evidence.includes('Нет полных пар'));
 assert.ok(!evidence.includes('localStorage.setItem'));
 assert.ok(!evidence.includes('fetch('));
 assert.ok(!evidence.includes('XMLHttpRequest'));
 const lesson=readFileSync(path.join(root,'competition-lesson-15min.md'),'utf8');
 assert.match(lesson,/Класс:\*\* 7/);
 assert.match(lesson,/0:00–1:00/);
 assert.match(lesson,/13:30–15:00/);
});
