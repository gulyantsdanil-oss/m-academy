import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import axe from 'axe-core';
const root=fileURLToPath(new URL('../',import.meta.url));
const base='http://127.0.0.1:8765';
let server,browser;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
before(async()=>{
 server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
 let ready=false;
 for(let n=0;n<60;n++){
  try{const r=await fetch(base+'/index.html');if(r.ok){ready=true;break}}catch{}
  await sleep(150);
 }
 assert.ok(ready,'Static test server did not start');
 browser=await chromium.launch({headless:true});
});
after(async()=>{await browser?.close();server?.kill('SIGTERM')});
const visit=async(path,viewport={width:1440,height:900})=>{
 const page=await browser.newPage({viewport});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto(base+path,{waitUntil:'networkidle'});
 assert.equal(response?.status(),200,path+' not served');
 return{page,errors};
};
test('Landing page is functional and keyboard-accessible on desktop',async()=>{
 const {page,errors}=await visit('/index.html');
 assert.equal(await page.locator('h1').count(),1);
 assert.ok((await page.locator('h1').innerText()).includes('математику'));
 await page.keyboard.press('Tab');
 assert.ok((await page.locator('.home-skip').evaluate(el=>el===document.activeElement)),'Skip link should get keyboard focus first');
 await page.locator('#demoA').evaluate(el=>{el.value='-1';el.dispatchEvent(new Event('input',{bubbles:true}))});
 await page.locator('#demoB').evaluate(el=>{el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}))});
 assert.match(await page.locator('#demoFormula').innerText(),/−x² \+ 2/);
 assert.match(await page.locator('#demoSummary').innerText(),/вниз/);
 await page.locator('#language').click();
 assert.equal(await page.locator('html').getAttribute('lang'),'kk');
 assert.match(await page.locator('#demoSummary').innerText(),/төмен/);
 await page.locator('#demoReset').click();
 assert.match(await page.locator('#demoFormula').innerText(),/x²/);
 assert.deepEqual(errors,[],'Uncaught JS exceptions on landing page');
 await page.close();
});
test('Mobile navigation and graph fit within viewport without accidental overflow',async()=>{
 const {page,errors}=await visit('/index.html',{width:390,height:844});
 assert.ok(await page.locator('#menuToggle').isVisible());
 await page.locator('#menuToggle').click();
 assert.ok(await page.locator('#mainnav').evaluate(el=>el.classList.contains('open')));
 const widths=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
 assert.ok(widths.scroll<=widths.client+2,'Mobile horizontal overflow: '+JSON.stringify(widths));
 await page.locator('#menuToggle').click();
 assert.ok(await page.locator('#homeLabDemo').isVisible());
 assert.deepEqual(errors,[],'Uncaught JS exceptions on mobile');
 await page.close();
});
test('Core public modules render on 390px screen without global horizontal overflow',async()=>{
 for(const name of ['catalog.html','lesson.html?course=0&topic=0','math-lab.html','student-dashboard.html','teacher-hub.html','final.html','privacy.html']){
  const {page,errors}=await visit('/'+name,{width:390,height:844});
  const dimensions=await page.evaluate(()=>({body:document.body.scrollWidth,document:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));
  assert.ok(dimensions.document<=dimensions.viewport+4,'Overflow in '+name+': '+JSON.stringify(dimensions));
  assert.deepEqual(errors,[],'Uncaught JS errors in '+name);
  await page.close();
 }
});
test('Local data transparency and lab report preview link are discoverable',async()=>{
 const {page}=await visit('/index.html');
 await page.locator('a[href="./privacy.html"]').click();
 assert.match(await page.locator('h1').innerText(),/Данные и безопасность/);
 await page.goto(base+'/final.html');
 assert.ok(await page.locator('a[href*="vercel.app/lab-reports"]').count());
 await page.close();
});

test('WCAG accessibility smoke: landing, catalog and Math Lab',async()=>{
 const problems=[];
 for(const name of ['index.html','catalog.html','math-lab.html','student-dashboard.html','teacher-hub.html','final.html']){
  const {page}=await visit('/'+name);
  await page.addScriptTag({content:axe.source});
  const audit=await page.evaluate(async()=>await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
  for(const violation of audit.violations.filter(v=>v.impact==='critical'||v.impact==='serious')){
   problems.push(name+': '+violation.id+' ('+violation.nodes.length+' elements) '+violation.nodes.slice(0,24).map(n=>n.target.join(' ')).join(', '));
  }
  await page.close();
 }
 assert.deepEqual(problems,[],'Critical or serious WCAG findings');
});

test('Student journey: catalog → exact theory → answers → saved practice after reload',async()=>{
 const {page,errors}=await visit('/catalog.html',{width:1280,height:900});
 assert.ok(await page.locator('.lesson-ready').count()>=1,'Catalog should identify detailed lessons');
 assert.ok(await page.locator('.lesson-overview').count()>=1,'Catalog should distinguish overview-only content');
  const link=page.locator('a.study[href*="course=3&topic=10"]').first();
 await link.waitFor();
 await link.click();
 await page.waitForURL(/lesson\.html\?course=3&topic=10/);
 assert.match(await page.locator('#lessonTitle').innerText(),/Равнобедренный треугольник/);
 assert.match(await page.locator('#quality').innerText(),/специально для этой темы/);
 assert.match(await page.locator('#definition').innerText(),/основани/);
 assert.equal(await page.locator('#problems article.problem').count(),3);
 const first=page.locator('#problems article.problem').first();
 await first.locator('button').first().click();
 assert.ok(await first.locator('.answer').isVisible());
 await first.locator('input[type="checkbox"]').check();
 assert.equal(await page.locator('#progressBadge').innerText(),'33%');
 await page.reload({waitUntil:'networkidle'});
 assert.equal(await page.locator('#progressBadge').innerText(),'33%');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('m-academy-lesson-progress-v1::3::10')||'null'));
 assert.equal(saved?.checked?.[0],true);
 const mastered=await page.evaluate(()=>JSON.parse(localStorage.getItem('m-academy-mastery-v1')||'{}')['3:10']);
 assert.ok(mastered?.updatedAt,'Started topic must be listed in student dashboard');
 assert.equal(mastered.confidence,0,'Self-marked practice must not become verified mastery');
 await page.goto(base+'/student-dashboard.html',{waitUntil:'networkidle'});
 assert.ok(Number(await page.locator('#studied').innerText())>=1,'Dashboard must show started topic');
 assert.deepEqual(errors,[]);
 await page.close();
});
test('Generic lessons disclose overview scope instead of claiming exact-topic validation',async()=>{
 const {page,errors}=await visit('/lesson.html?course=7&topic=11');
 assert.match(await page.locator('#quality').innerText(),/Обзорная теория/);
 assert.equal(await page.locator('#problems article.problem').count(),3);
 assert.deepEqual(errors,[]);
 await page.close();
});

test('Contest presentation has six keyboard-controlled scenes and linked resources',async()=>{
 const {page,errors}=await visit('/competition.html',{width:1280,height:800});
 assert.equal(await page.locator('section.stage').count(),6);
 assert.equal(await page.locator('section.stage[aria-hidden="false"]').count(),1);
 await page.locator('#next').click();
 assert.equal(await page.locator('#count').innerText(),'2 / 6');
 await page.keyboard.press('ArrowRight');
 assert.equal(await page.locator('#count').innerText(),'3 / 6');
 await page.locator('#previous').click();
 assert.equal(await page.locator('#count').innerText(),'2 / 6');
 assert.ok(await page.locator('a[href="./competition-evidence.html"]').count());
 assert.deepEqual(errors,[]);
 await page.close();
});
test('Anonymous contest rubric calculates only complete real-data pairs',async()=>{
 const {page,errors}=await visit('/competition-evidence.html',{width:390,height:844});
 assert.equal(await page.locator('#count').innerText(),'0');
 const first=page.locator('#rows tr').first();
 await first.locator('input.code').fill('A01');
 const nums=first.locator('input[type="number"]');
 for(let i=0;i<8;i++)await nums.nth(i).fill(String([1,2,2,1,2,3,3,2][i]));
 assert.equal(await first.locator('.before-total').innerText(),'6');
 assert.equal(await first.locator('.after-total').innerText(),'10');
 assert.equal(await first.locator('.delta').innerText(),'4');
 assert.equal(await page.locator('#count').innerText(),'1');
 assert.equal(await page.locator('#before').innerText(),'6,00');
 assert.equal(await page.locator('#after').innerText(),'10,00');
 assert.equal(await page.locator('#difference').innerText(),'4,00');
 const second=page.locator('#rows tr').nth(1);
 await second.locator('input.code').fill('A01');
 assert.match(await page.locator('#status').innerText(),/повторяющиеся коды/);
 assert.equal(await page.locator('#count').innerText(),'1');
 assert.equal(await page.evaluate(()=>Object.keys(localStorage).length),0,'No local storage of contest pupils');
 assert.deepEqual(errors,[]);
 await page.close();
});
