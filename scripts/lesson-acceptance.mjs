import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
async function unzip(blob){
 const b=Buffer.from(blob instanceof Uint8Array?blob:await blob.arrayBuffer()),out=[];let i=0;
 while(i+30<=b.length&&b.readUInt32LE(i)===0x04034b50){
  const size=b.readUInt32LE(i+18),n=b.readUInt16LE(i+26),extra=b.readUInt16LE(i+28),start=i+30+n+extra;
  out.push({name:b.subarray(i+30,i+30+n).toString(),bytes:b.subarray(start,start+size)});i=start+size;
 }
 return out;
}
const examples=[['6Е','Рациональные числа','math'],['7Е','Линейная функция','algebra'],['9Ж','Арифметическая прогрессия','algebra'],['10Д','Тригонометрические уравнения','algebra']];
function setup([grade,topic,subject],empty=false){
 const key='test-'+grade,ref='ktp-row::'+encodeURIComponent(key)+'::0',db={
  'm-academy-ktp-v1':{[key]:{grade,subject,year:'2026-2027',rows:[{num:1,topic,goals:'Тестовая цель'}]}}
 };
 if(!empty){
  db['m-academy-ksp-v1']={[ref]:{fields:{topic,grade,objectives:'Цель теста'},phases:[{title:'Объяснение',minutes:10,teacher:'Текст учителя',student:'Решает'}]}};
  db['m-academy-lesson-drafts-v1']={[ [grade,subject,'2026-2027',1].join('::') ]:{parts:['Первый этап']}};
  db['m-academy-custom-research-v1']={sample:{id:'sample',topic:'Тест исследования',question:'Что изменится?',hypothesis:'Проверяем',steps:['Эксперимент'],rubric:[{text:'Гипотеза',points:1}],teacherNotes:'SECRET_TEACHER_NOTES',context:{planKey:key,rowIndex:0}}};
 }
 const els=new Map(),downloads=[],get=id=>{
  if(!els.has(id))els.set(id,{value:id==='plan'?key:id==='row'?'0':'',textContent:'',hidden:false,disabled:false,listeners:{},addEventListener(type,fn){this.listeners[type]=fn}});
  return els.get(id);
 };
 const window={},sandbox={window,Blob,TextEncoder,URL,URLSearchParams,Uint8Array,ArrayBuffer,DataView,Math,Date,Number,Object,JSON,String,Set,console,encodeURIComponent,
  localStorage:{getItem(k){return db[k]?JSON.stringify(db[k]):null}},
  document:{getElementById:get},location:{search:'?plan='+key+'&row=0'},setTimeout(){},clearTimeout(){}};
 vm.createContext(sandbox);
 for(const file of ['docx-utils.js','math-engine.js','math-topic-match.js','lesson-package-export.js'])vm.runInContext(source(file),sandbox,{filename:file,timeout:2000});
 window.MAcademyDocs.download=(blob,name)=>downloads.push({blob,name});
 return {get,downloads};
}
for(const sample of examples){
 const e=setup(sample);await e.get('exportPackage').listeners.click();
 assert.equal(e.downloads.length,1,sample[0]+' export: '+e.get('exportStatus').textContent);
 const parts=await unzip(e.downloads[0].blob),names=parts.map(x=>x.name);
 for(const name of ['01_KSP.docx','02_Lesson_stages.docx','03_Student_tasks_ABC.docx','04_Teacher_answers.docx','Research_01_student.docx','Research_01_teacher_notes.docx','00_README.txt'])
  assert.ok(names.includes(name),sample[0]+' missing '+name);
 const doc=async name=>(await unzip(parts.find(x=>x.name===name).bytes)).find(x=>x.name==='word/document.xml').bytes.toString('utf8');
 assert.ok(!(await doc('Research_01_student.docx')).includes('SECRET_TEACHER_NOTES'),'Teacher notes leaked');
 assert.ok((await doc('Research_01_teacher_notes.docx')).includes('SECRET_TEACHER_NOTES'),'Teacher notes missing');
 assert.ok((await doc('04_Teacher_answers.docx')).includes('Решение'),'Teacher solutions missing');
 assert.ok(!(await doc('03_Student_tasks_ABC.docx')).includes('Решение:'),'Student solutions leak');
 console.log('PASS',sample[0],names.length,'files');
}
const unsupported=setup(['10Д','Тригонометрические неравенства','algebra']);
await unsupported.get('exportPackage').listeners.click();
const names=(await unzip(unsupported.downloads[0].blob)).map(x=>x.name);
assert.ok(!names.some(n=>n.includes('Student_tasks')||n.includes('Teacher_answers')),'Unrelated tasks generated');
console.log('PASS unsupported topic — no unrelated tasks');
const empty=setup(['6Е','Тригонометрические неравенства','math'],true);
await empty.get('exportPackage').listeners.click();
assert.equal(empty.downloads.length,0,'False archive for empty lesson');
console.log('PASS empty lesson — no false export');
console.log('6/6 integration scenarios passed');
