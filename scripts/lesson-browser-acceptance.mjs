/* Browser smoke of real static pages with synthetic KTP and no student data. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const BASE=process.env.M_ACADEMY_BASE||'http://127.0.0.1:8787';
const classes=[['6Е','Рациональные числа','math'],['7Е','Линейная функция','algebra'],['9Ж','Арифметическая прогрессия','algebra'],['10Д','Тригонометрические уравнения','algebra']];
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [grade,topic,subject] of classes){
  const id='test-'+grade,ref='ktp-row::'+encodeURIComponent(id)+'::0';
  const records={
   'm-academy-ktp-v1':{[id]:{grade,subject,year:'2026-2027',rows:[{num:1,topic,goals:'Учебная цель — демонстрационная'}]}},
   'm-academy-ksp-v1':{[ref]:{fields:{topic,grade},phases:[{title:'Начало',minutes:5,teacher:'Объяснение'}]}},
   'm-academy-custom-research-v1':{research:{id:'research',topic:'Исследовательский урок',question:'Сравните',context:{planKey:id,rowIndex:0},steps:['Эксперимент'],rubric:[{text:'Гипотеза',points:1}]}}
  };
  for(const width of [390,1366]){
   const context=await browser.newContext({viewport:{width,height:850},acceptDownloads:true});
   await context.addInitScript(data=>{
    for(const [key,value] of Object.entries(data))localStorage.setItem(key,JSON.stringify(value));
   },records);
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.goto(BASE+'/lesson-package.html?plan='+encodeURIComponent(id)+'&row=0',{waitUntil:'load'});
   await page.locator('#lessonPanel').waitFor({state:'visible'});
   const displayed=await page.locator('#lessonTitle').innerText();
   assert.equal(displayed,topic,'Wrong KTP topic at '+grade+' '+width);
   assert.equal(await page.locator('#researchCount').innerText(),'1','Linked research missing');
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
   assert.ok(overflow<=4,'Horizontal overflow '+grade+' width='+width+' overflow='+overflow);
   const dl=page.waitForEvent('download',{timeout:20000});
   await page.locator('#exportPackage').click();
   const file=await dl;
   assert.ok(file.suggestedFilename().endsWith('.zip'),'No ZIP download '+grade);
   assert.equal(errors.length,0,grade+' '+width+' runtime errors: '+errors.join('; '));
   console.log('PASS browser package',grade,width+'px',file.suggestedFilename());
   if(width===390){
    const link=page.locator('a[href*="research-builder.html?"]').first();
    await link.click();
    await page.locator('#topic').waitFor({state:'visible'});
    assert.equal(await page.locator('#topic').inputValue(),topic,'Research prefill incorrect');
    assert.equal(errors.length,0,grade+' research errors: '+errors.join('; '));
    console.log('PASS research context',grade);
    await page.goto(BASE+'/ksp.html?plan='+encodeURIComponent(id)+'&row=0',{waitUntil:'load'});
    await page.locator('#topic').waitFor({state:'visible'});
    assert.equal(await page.locator('#topic').inputValue(),topic,'KSP context missing');
    await page.locator('#objectives').fill('Проверочная цель урока');
    await page.locator('#saveBtn').click();
    const kspSaved=await page.evaluate(k=>{
      const all=JSON.parse(localStorage.getItem('m-academy-ksp-v1')||'{}');
      return all['ktp-row::'+encodeURIComponent(k)+'::0']||null;
    },id);
    assert.ok(kspSaved?.fields&&Array.isArray(kspSaved.phases),'KSP save missing '+grade);
    console.log('PASS KSP editor',grade);
    await page.goto(BASE+'/lesson-studio-live.html?plan='+encodeURIComponent(id)+'&row=0',{waitUntil:'load'});
    await page.locator('#lessonTitle').waitFor({state:'visible'});
    assert.equal(await page.locator('#lessonTitle').innerText(),topic,'Studio lesson context missing');
    await page.locator('#stageEditor').fill('Тестовый этап урока');
    await page.locator('#applyStage').click();
    await page.locator('#save').click();
    const saved=await page.evaluate(k=>{
      const all=JSON.parse(localStorage.getItem('m-academy-live-studio-v1')||'{}');
      return all['ktp-row::'+encodeURIComponent(k)+'::0']||null;
    },id);
    assert.ok(saved?.parts?.includes('Тестовый этап урока'),'Studio did not save stage '+grade);
    assert.equal(errors.length,0,grade+' KSP/Studio errors: '+errors.join('; '));
    console.log('PASS Lesson Studio',grade);

   }
   await context.close();
  }
 }

 for(const width of [390,1366]){
  const context=await browser.newContext({viewport:{width,height:850},acceptDownloads:true});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(BASE+'/math-lab.html',{waitUntil:'load'});
  await page.locator('#topics .topic').first().waitFor({state:'visible'});
  assert.match(await page.locator('#statTopics').innerText(),/342/,'Curriculum count not 342');
  const families=await page.locator('#family option').count();
  assert.ok(families>=56,'Expected specialized topic models (plus all)');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(overflow<=4,'Math Lab horizontal overflow at '+width+'px: '+overflow);
  for(const grade of ['5','6','7','8','9','10','11']){
    await page.locator('#grades button').filter({hasText:grade}).first().click();;
    assert.ok(await page.locator('#topics .topic').count()>0,'No subjects for grade '+grade);
    await page.locator('#topics .topic').first().click();
    assert.ok((await page.locator('#model svg').count())===1,'No model for grade '+grade);
  }
  const kinds=await page.locator('#family option').evaluateAll(options=>options.map(o=>o.value).filter(Boolean));
  await page.locator('#grades button').filter({hasText:/^Все$/}).click();
  for(const kind of kinds){
    await page.locator('#family').selectOption(kind);
    assert.ok(await page.locator('#topics .topic').count()>0,'No topic mapped to '+kind);
    await page.locator('#topics .topic').first().click();
    const before=await page.locator('#formula').innerText();
    const slider=page.locator('#params input[type=range]').first();
    await slider.evaluate(el=>{el.value=el.max;el.dispatchEvent(new Event('input',{bubbles:true}))});
    assert.ok(await page.locator('#model svg').count()===1,'Model missing after '+kind+' slider change');
    await page.locator('#capture').click();
    assert.ok(await page.locator('#observations .observation').count()>=1,'Observation absent for '+kind);
    const check=page.locator('#quickQuestion');assert.ok((await check.innerText()).length>30,'Mini-check missing '+kind);
    const current=await page.evaluate(()=>{
      const raw=window.__mathLabQuickAnswer;
      return typeof raw==='number'&&Number.isFinite(raw)?String(raw):null;
    });
    if(current!==null){
      await page.locator('#quickAnswer').fill(current);
      await page.locator('#quickCheck').click();
      assert.match(await page.locator('#quickFeedback').innerText(),/Верно/,'Mini-check failed for '+kind);
    }
    console.log('PASS Math Lab model',kind,width+'px',before);
  }
  await page.locator('#hypothesis').fill('Тестовая гипотеза');
  await page.locator('#conclusion').fill('Тестовый вывод');
  await page.reload({waitUntil:'load'});
  assert.equal(await page.locator('#hypothesis').inputValue(),'Тестовая гипотеза');
  assert.equal(await page.locator('#conclusion').inputValue(),'Тестовый вывод');
  const downloaded=page.waitForEvent('download');
  await page.locator('#download').click();
  assert.ok((await downloaded).suggestedFilename().endsWith('.txt'));
  assert.equal(errors.length,0,'Math Lab runtime errors: '+errors.join('; '));
  await context.close();
 }

 for(const width of [390,1366]){
  const context=await browser.newContext({viewport:{width,height:850}});
  const page=await context.newPage(),errs=[];
  page.on('pageerror',err=>errs.push(String(err)));
  await page.goto(BASE+'/learning-objectives.html?grade=6&subject=math',{waitUntil:'load'});
  await page.locator('#goals .goal').first().waitFor({state:'visible'});
  assert.equal(await page.locator('#goals .goal').count(),18,'Grade 6 mathematics objectives mismatch');
  await page.locator('#search').fill('6.1.2.16');
  assert.equal(await page.locator('#goals .goal').count(),1,'Objective 6.1.2.16 missing');
  assert.match(await page.locator('#goals .goal').first().innerText(),/Деление рациональных/);
  await page.goto(BASE+'/learning-objectives.html?grade=11&subject=analysis&profile=ogn',{waitUntil:'load'});
  await page.locator('#goals .goal').first().waitFor({state:'visible'});
  assert.equal(await page.locator('#goals .goal').count(),3,'Do not mix EMN and OGN grade 11 codes');
  assert.match(await page.locator('#goals').innerText(),/11.3.1.1/);
  assert.ok(!(await page.locator('#goals').innerText()).includes('11.4.1.1'));
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(overflow<=4,'Objectives page horizontal overflow '+width+'px: '+overflow);
  assert.equal(errs.length,0,'Objectives browser errors '+errs.join('; '));
  console.log('PASS objectives browser',width+'px','sources and grade/profile filters');
  await context.close();
 }
}finally{await browser.close()}
console.log('Browser acceptance complete.');
