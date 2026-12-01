/* Local DOCX/ZIP exporter for a real selected KTP lesson. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const keys={ktp:"m-academy-ktp-v1",journal:"m-academy-ktp-journal-v1",ksp:"m-academy-ksp-v1",research:"m-academy-custom-research-v1",draft:"m-academy-lesson-drafts-v1",live:"m-academy-live-studio-v1"};
const read=k=>{try{const d=JSON.parse(localStorage.getItem(k)||"{}");return d&&typeof d==="object"&&!Array.isArray(d)?d:{}}catch{return {}}};
const S=v=>String(v??""),text=(v,max=6000)=>S(v).slice(0,max);
function context(){
 const key=$("plan").value,index=Number($("row").value),plan=read(keys.ktp)[key],row=plan?.rows?.[index];
 if(!plan||!Array.isArray(plan.rows)||!row||!Number.isInteger(index)||index<0)return null;
 const ref="ktp-row::"+encodeURIComponent(key)+"::"+index;
 const saved=read(keys.ksp);
 const ksp=saved[ref]||Object.values(saved).find(x=>x?.ktpRef?.planKey===key&&Number(x.ktpRef.rowIndex)===index);
 const journal=read(keys.journal)?.[key]?.items?.[String(index)]||{};
 const draft=read(keys.draft)?.[[plan.grade,plan.subject,plan.year,row.num||index+1].join("::")];
 const live=read(keys.live)?.[ref];
 const research=Object.values(read(keys.research)).filter(x=>x&&x.context?.planKey===key&&Number(x.context.rowIndex)===index&&x.topic);
 return {key,index,plan,row,ref,ksp,journal,draft,live,research,topic:S(row.topic||"Без названия"),grade:S(plan.grade||""),subject:S(plan.subjectLabel||plan.subject||"")};
}
function engineId(topic){
 const t=S(topic).toLowerCase();
 const engine=window.MAcademyMath;
 if(engine?.topicIds.includes(topic))return topic;
 const aliases=[
 [/арифметическ.*прогресс|арифметикалық прогресс/,"progression"],
 [/квадратные корни|квадрат түбір/,"roots"],
 [/квадратные уравнения|квадрат теңдеу/,"quadratic"],
 [/рационал/,"rational"],[/процент|пайыз/,"percent"],
 [/линейн.*функц|сызықтық функция/,"linear"],
 [/тригонометрич.*уравнен|тригонометриялық теңдеу/,"trig"],
 [/обыкновенные дроби|жай бөлшек/,"fractions"],
 [/пропорци|пропорция/,"proportion"],
 [/свойства степеней|дәрежелердің қасиеттері/,"powers"],
 [/теорема пифагора|пифагор теоремасы/,"pythagoras"],
 [/геометрическая прогрессия|геометриялық прогрессия/,"geometric"],
 [/производная функции|туынды/,"derivative"],
 [/логарифм числа|логарифм/,"logarithm"]
 ];
 const match=aliases.find(([re])=>re.test(t));return match&&engine?.topicIds.includes(match[1])?match[1]:null;
}
const title=(str)=>({type:"title",text:str}),head=str=>({type:"heading",text:str}),para=str=>({type:"paragraph",text:str});
function packageKsp(c){
 if(!c.ksp?.fields||!Array.isArray(c.ksp?.phases))return null;
 const f=c.ksp.fields;
 const fields=[["Организация образования","school"],["Педагог","teacher"],["Раздел","section"],["Дата","date"],["Класс","grade"],["Присутствовали","present"],["Отсутствовали","absent"],["Тема","topic"],["Цели обучения","learning"],["Цели урока","objectives"]];
 const blocks=[title("Краткосрочный план урока"),para("M-academy · "+c.grade+" · "+c.subject),{type:"table",rows:fields.map(([label,key])=>[label,text(f[key]||((key==="topic")?c.topic:(key==="grade")?c.grade:""))]),widths:[4100,10500],headerRow:false},head("Ход урока")];
 const rows=[["Этап / время","Действия учителя","Действия учащихся","Оценивание","Ресурсы"],...c.ksp.phases.map((p,i)=>[text(p.title||"Этап "+(i+1))+" / "+text(p.minutes||"")+" мин",text(p.teacher),text(p.student),text(p.evaluation),text(p.resources)])];
 blocks.push({type:"table",rows,widths:[2600,4050,3450,2500,2000],headerRow:true});
 return blocks;
}
function researchDoc(r,c,teacher){
 const rubric=Array.isArray(r.rubric)?r.rubric:[];
 const blocks=[title("Исследовательский рабочий лист"),para(c.grade+" · "+c.subject),head("Тема"),para(text(r.topic)),head("Вопрос"),para(text(r.question)),head("Цель"),para(text(r.aim)),head("Гипотеза"),para(text(r.hypothesis))];
 if(r.materials)blocks.push(head("Ресурсы"),para(text(r.materials)));
 blocks.push(head("Этапы исследования"));
 (Array.isArray(r.steps)?r.steps:[]).forEach((step,i)=>blocks.push(para((i+1)+". "+text(step))));
 blocks.push(head("Наблюдения"),para(text(r.observationPrompt)),{type:"table",rows:[["Опыт","Параметры","Результат"],["1","",""],["2","",""],["3","",""]],widths:[2200,6000,6300],headerRow:true});
 blocks.push(head("Вывод"),para(text(r.conclusionPrompt)),head("Критерии оценивания"),{type:"table",rows:[["Критерий","Баллы"],...rubric.map(x=>[text(x.text),text(x.points)])],widths:[11700,2800],headerRow:true});
 if(teacher&&r.teacherNotes)blocks.push(head("Рекомендации учителю"),para(text(r.teacherNotes)));
 return blocks;
}
function lessonDoc(c,source){
 const parts=Array.isArray(source?.parts)?source.parts:[];
 if(!parts.length)return null;
 const stages=["Организационный момент","Актуализация знаний","Объяснение нового","Индивидуальная работа","Работа в парах","Групповая работа","Рефлексия"];
 const blocks=[title("Сценарий урока"),para(c.grade+" · "+c.subject),head(c.topic),para(text(source.goals||c.row.goals)),head("Этапы")];
 parts.forEach((part,i)=>blocks.push(head((i+1)+". "+stages[i%stages.length]),para(text(part))));
 return blocks;
}
function generatedTasks(c){
 const engine=window.MAcademyMath,id=engineId(c.topic);
 if(!id||!engine)return null;
 const variant=c.index+1;
 const items=engine.generate(id,"all",9,variant);
 const student=[title("Математические задания A/B/C"),para(c.grade+" · "+c.subject+" · "+c.topic),para("Вариант "+variant+" · девять заданий")];
 const teacher=[title("Ключ и решения (только учителю)"),para(c.grade+" · "+c.topic)];
 items.forEach((it,i)=>{const q=typeof it.q==="string"?it.q:S(it.q?.ru||it.q?.kk||"");
  student.push(head((i+1)+". Уровень "+it.level),para(q),para("Ответ: ____________________"));
  teacher.push(head((i+1)+". Уровень "+it.level),para(q),para("Ответ: "+text(it.ans)),para("Решение: "+text(it.solution)));
 });
 return {student,teacher,id,variant};
}
function describe(c,files,generated){
 return ["M-ACADEMY · ОПИСЬ КОМПЛЕКТА УРОКА","Класс: "+c.grade,"Предмет: "+c.subject,"Тема: "+c.topic,"Урок №: "+(c.index+1),"","Состав архива:",...files.map(([name])=>"- "+name),"","Задания A/B/C: "+(generated?"Созданы математическим генератором ("+generated.id+"), вариант "+generated.variant:"Не сформированы: тема не распознана как поддерживаемая"),"КСП: "+(c.ksp?.fields&&Array.isArray(c.ksp.phases)?"Взят из сохранённого плана":"Не найден, в архив не включён"),"Исследовательские задания: "+c.research.length,"","Ответы к заданиям расположены отдельно от ученических материалов.","Не отправляйте ученикам архив целиком: он может содержать ответы педагога и КСП.","Проверяйте математическую корректность и соответствие учебной программе.","Данные взяты из браузера на вашем устройстве; сервер не используется."].join("\r\n");
}
async function exportPackage(){
 const button=$("exportPackage"),status=$("exportStatus"),c=context(),docs=window.MAcademyDocs;
 if(!c){status.textContent="Сначала выберите занятие из КТП.";return}
 if(!docs||!window.MAcademyMath){status.textContent="Модули Word или заданий не загрузились. Обновите страницу.";return}
 button.disabled=true;status.textContent="Формирование Word-документов…";
 try{
  const jobs=[],generated=generatedTasks(c);
  const ksp=packageKsp(c);
  if(ksp)jobs.push(["01_KSP.docx",ksp,true]);
  const stages=lessonDoc(c,c.live?.updated?c.live:c.draft);
  if(stages)jobs.push(["02_Lesson_stages.docx",stages,false]);
  if(generated){jobs.push(["03_Student_tasks_ABC.docx",generated.student,false],["04_Teacher_answers.docx",generated.teacher,false])}
  c.research.slice(0,30).forEach((r,i)=>{
   const n=String(i+1).padStart(2,"0");
   jobs.push(["Research_"+n+"_student.docx",researchDoc(r,c,false),false]);
   if(r.teacherNotes)jobs.push(["Research_"+n+"_teacher_notes.docx",[title("Рекомендации учителю"),head(text(r.topic)),para(text(r.teacherNotes))],false]);
  });
  if(!jobs.length){status.textContent="Нет сохранённых документов, а генератор не поддерживает выбранную тему. Сначала подготовьте материалы.";return}
  const entries=await Promise.all(jobs.map(async ([name,blocks,landscape])=>[name,await docs.docx(blocks,{landscape})]));
  entries.push(["00_README.txt","\uFEFF"+describe(c,entries,generated)]);
  const zip=docs.zip(entries);
  docs.download(zip,"M-academy-lesson-"+(c.index+1)+"-"+new Date().toISOString().slice(0,10)+".zip");
  status.textContent="ZIP сформирован: "+jobs.length+" Word-документов и опись. Проверьте ответы перед использованием.";
 }catch(error){status.textContent="Не удалось создать ZIP: "+S(error?.message||error)}
 finally{button.disabled=false}
}
function exportReadme(){
 const c=context();if(!c){$("exportStatus").textContent="Выберите урок.";return}
 const entries=[];
 if(c.ksp?.fields&&Array.isArray(c.ksp.phases))entries.push(["Сохранённый КСП"]);
 if((c.live?.updated&&Array.isArray(c.live.parts))||Array.isArray(c.draft?.parts))entries.push(["Этапы урока"]);
 if(engineId(c.topic)){entries.push(["Задания A/B/C"],["Ответы педагога"])}
 c.research.forEach((r,i)=>{entries.push(["Исследование "+(i+1)]);if(r.teacherNotes)entries.push(["Рекомендации педагогу "+(i+1)])});
 const t="\uFEFF"+describe(c,entries,engineId(c.topic)?{id:engineId(c.topic),variant:c.index+1}:null);
 window.MAcademyDocs?.download(new Blob([t],{type:"text/plain;charset=utf-8"}),"M-academy-lesson-inventory.txt");
}
function refresh(){const c=context();$("exportPanel").hidden=!c;$("exportStatus").textContent=c?"Выбрано занятие №"+(c.index+1)+". В архив войдут только доступные документы.":""}
$("exportPackage").addEventListener("click",exportPackage);
$("exportReadme").addEventListener("click",exportReadme);
$("plan").addEventListener("change",refresh);
$("row").addEventListener("change",refresh);
$("refresh").addEventListener("click",refresh);
refresh();
})();