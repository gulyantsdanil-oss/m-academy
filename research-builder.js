/* M-academy custom mathematics inquiry builder. Local-only, no student data. */
(function(){
"use strict";
const $=id=>document.getElementById(id),KEY="m-academy-custom-research-v1";
const MAX={steps:8,rubric:8,records:80};
const blank=()=>({id:"",grade:"6",subject:"Математика",topic:"",question:"",aim:"",hypothesis:"Сформулируйте проверяемую гипотезу и объясните, почему вы так считаете.",materials:"",steps:["Определите изменяемый параметр и постоянные величины.","Проведите три наблюдения с различными значениями параметра.","Сравните результаты и проверьте гипотезу."],observationPrompt:"Запишите не менее трёх разных опытов и результаты в таблицу.",conclusionPrompt:"Подтвердилась ли ваша гипотеза? Обоснуйте вывод. Помните, что отдельные наблюдения не заменяют доказательство.",teacherNotes:"",rubric:[{text:"Проверяемая гипотеза",points:1},{text:"Три разных наблюдения",points:1},{text:"Сравнение результатов",points:1},{text:"Математический вывод",points:1}],updated:"",context:null});
let currentId="",steps=[],rubric=[];
const urlParams=new URLSearchParams(location.search);
const planKey=urlParams.get("plan"),rowText=urlParams.get("row");
const rowIndex=/^\d{1,3}$/.test(rowText||"")?Number(rowText):-1;
const ktpPlans=(()=>{try{const data=JSON.parse(localStorage.getItem("m-academy-ktp-v1")||"{}");return data&&typeof data==="object"&&!Array.isArray(data)?data:{}}catch{return {}}})();
const plan=planKey?ktpPlans[planKey]:null;
const lessonRow=plan&&Array.isArray(plan.rows)&&rowIndex>=0?plan.rows[rowIndex]:null;
const linkedLesson=lessonRow&&typeof lessonRow.topic==="string"?{
 planKey,rowIndex,grade:String(plan.grade||""),subject:String(plan.subjectLabel||plan.subject||""),
 topic:String(lessonRow.topic).slice(0,150),goals:String(lessonRow.goals||"").slice(0,1200)
}:null;
const incomingTopic=String(urlParams.get("topic")||"").slice(0,150);
const incomingGrade=String(urlParams.get("grade")||"");
const incomingSubject=String(urlParams.get("subject")||"");
function subjectFrom(value){
 const t=value.toLowerCase();
 if(/геом|geometry/.test(t))return "Геометрия";
 if(/анализ|analysis/.test(t))return "Алгебра и начала анализа";
 if(/алгеб|algebra/.test(t))return "Алгебра";
 if(/грамотн|literacy/.test(t))return "Математическая грамотность";
 return "Математика";
}
function sameLesson(item){
 const c=item?.context;
 return !!(linkedLesson&&c?.planKey===linkedLesson.planKey&&Number(c?.rowIndex)===linkedLesson.rowIndex);
}
function contextualBlank(){
 const d=blank(),source=linkedLesson;
 if(source){
  d.grade=/^(?:[5-9]|10|11)/.exec(source.grade)?.[0]||"6";
  d.subject=subjectFrom(source.subject);
  d.topic=source.topic;
  d.aim=source.goals;
  d.context={planKey:source.planKey,rowIndex:source.rowIndex};
 }else if(incomingTopic){
  d.topic=incomingTopic;
  if(/^(?:[5-9]|10|11)$/.test(incomingGrade))d.grade=incomingGrade;
  d.subject=subjectFrom(incomingSubject);
 }
 return d;
}
function showContext(){
 const el=$("researchContext");
 if(!linkedLesson){
  el.hidden=!incomingTopic;
  if(incomingTopic)el.textContent="Тема из каталога: "+incomingTopic+". Исследование не привязано к строке КТП.";
 }else{
  el.hidden=false;
  el.textContent="Привязка к КТП · "+linkedLesson.grade+" · "+linkedLesson.topic+" · урок №"+(linkedLesson.rowIndex+1)+". Сохранённые здесь исследования будут связаны с этим уроком.";
  $("savedFilter").value="lesson";
 }
 $("savedFilter").querySelector('option[value="lesson"]').disabled=!linkedLesson;
}

const fieldIds=["grade","subject","topic","question","aim","hypothesis","materials","observationPrompt","conclusionPrompt","teacherNotes"];
function safe(s,n=1500){return String(s??"").slice(0,n)}
function normalize(obj){
 if(!obj||typeof obj!=="object"||Array.isArray(obj))throw Error("Некорректная структура задания");
 const def=blank();
 const item={...def,id:safe(obj.id||"",90),updated:safe(obj.updated||"",50)};
 if(obj.context&&typeof obj.context.planKey==="string"&&Number.isInteger(Number(obj.context.rowIndex))&&Number(obj.context.rowIndex)>=0&&Number(obj.context.rowIndex)<=999)item.context={planKey:obj.context.planKey.slice(0,500),rowIndex:Number(obj.context.rowIndex)};
 for(const id of fieldIds)item[id]=safe(obj[id]===undefined?def[id]:obj[id],["topic"].includes(id)?150:id==="materials"?500:1500);
 item.steps=Array.isArray(obj.steps)?obj.steps.slice(0,MAX.steps).map(v=>safe(v,2000)):def.steps;
 item.rubric=Array.isArray(obj.rubric)?obj.rubric.slice(0,MAX.rubric).map(v=>({text:safe(v?.text||"",300),points:Math.max(0,Math.min(20,Number(v?.points)||0))})):def.rubric;
 if(!item.steps.length)item.steps=[...def.steps];if(!item.rubric.length)item.rubric=[...def.rubric];
 if(!["5","6","7","8","9","10","11"].includes(item.grade))item.grade="6";
 if(!["Математика","Алгебра","Геометрия","Алгебра и начала анализа","Математическая грамотность"].includes(item.subject))item.subject="Математика";
 return item;
}
function getStore(){try{const a=JSON.parse(localStorage.getItem(KEY)||"{}");return a&&typeof a==="object"&&!Array.isArray(a)?a:{}}catch{return {}}}
function status(s){$("status").textContent=s}
function make(tag,content){const e=document.createElement(tag);if(content!==undefined)e.textContent=content;return e}
function inputBox(value,placeholder,callback){
 const t=make("textarea");t.value=value;t.maxLength=2000;t.placeholder=placeholder;t.addEventListener("input",()=>{callback(t.value);schedulePreview()});return t;
}
function drawSteps(){
 const node=$("steps");node.replaceChildren();
 steps.forEach((value,i)=>{
  const el=make("div");el.className="step";
  const head=make("div");head.className="stepbar";
  head.append(make("span","Этап "+(i+1)));
  const del=make("button","Удалить");del.type="button";del.className="btn danger";del.addEventListener("click",()=>{if(steps.length===1)return status("Оставьте минимум один этап.");steps.splice(i,1);drawSteps();preview()});
  head.append(del);el.append(head,inputBox(value,"Действие учащегося",v=>{steps[i]=v}));node.append(el)
 });
 $("stepAdd").disabled=steps.length>=MAX.steps;
}
function drawRubric(){
 const node=$("rubric");node.replaceChildren();
 rubric.forEach((v,i)=>{
  const row=make("div");row.className="rubric-row";
  const desc=make("input");desc.value=v.text;desc.maxLength=300;desc.setAttribute("aria-label","Критерий "+(i+1));desc.addEventListener("input",()=>{rubric[i].text=desc.value;schedulePreview()});
  const points=make("input");points.type="number";points.min="0";points.max="20";points.step="1";points.value=v.points;points.setAttribute("aria-label","Баллы критерия "+(i+1));points.addEventListener("input",()=>{rubric[i].points=Math.max(0,Math.min(20,Math.round(Number(points.value)||0)));schedulePreview()});
  const del=make("button","×");del.className="btn danger";del.type="button";del.setAttribute("aria-label","Удалить критерий "+(i+1));del.addEventListener("click",()=>{if(rubric.length===1)return status("Нужен минимум один критерий.");rubric.splice(i,1);drawRubric();preview()});
  row.append(desc,points,del);node.append(row)
 });
 $("rubricAdd").disabled=rubric.length>=MAX.rubric;
 $("totalPoints").textContent="Всего: "+rubric.reduce((a,b)=>a+(Number(b.points)||0),0)+" баллов";
}
function collect(){
 const data={id:currentId,context:activeContext,steps:[...steps],rubric:rubric.map(x=>({...x})),updated:""};
 for(const id of fieldIds)data[id]=$(id).value;
 return normalize(data);
}
let activeContext=null;
function load(item){
 const data=normalize(item);currentId=data.id;activeContext=data.context||null;steps=data.steps.slice();rubric=data.rubric.map(x=>({...x}));
 for(const id of fieldIds)$(id).value=data[id];
 drawSteps();drawRubric();preview()
}
let previewTimer=0;function schedulePreview(){clearTimeout(previewTimer);previewTimer=setTimeout(preview,150)}
function preview(){
 const data=collect(),node=$("preview");node.replaceChildren();drawRubricSummary();
 const title=make("h2",data.topic.trim()||"Тема исследования");node.append(title);
 const meta=make("p",data.grade+" класс · "+data.subject);meta.className="hint";node.append(meta);
 function section(heading,value,empty="_____________________________"){node.append(make("h3",heading),make("p",value?.trim()||empty))}
 section("Исследовательский вопрос",data.question);
 section("Цель исследования",data.aim);
 section("Гипотеза",data.hypothesis);
 if(data.materials) section("Ресурсы",data.materials);
 node.append(make("h3","План эксперимента"));
 const list=make("ol");data.steps.forEach(s=>list.append(make("li",s||"________________________________")));node.append(list);
 section("Таблица наблюдений",data.observationPrompt);
 const table=make("table"),tr=make("tr");["№","Изменяемый параметр","Результат наблюдения"].forEach(v=>tr.append(make("th",v)));table.append(tr);for(let i=1;i<=3;i++){const t=make("tr");[String(i),"___________________","________________________"].forEach(v=>t.append(make("td",v)));table.append(t)}node.append(table);
 section("Вывод",data.conclusionPrompt);
 node.append(make("h3","Критерии оценивания"));
 const rub=make("table");const h=make("tr");h.append(make("th","Критерий"),make("th","Баллы"));rub.append(h);
 data.rubric.forEach(v=>{const r=make("tr");r.append(make("td",v.text||"—"),make("td",String(v.points)));rub.append(r)});
 node.append(rub,make("p","Итого: "+data.rubric.reduce((a,b)=>a+b.points,0)+" баллов. Оценивание выполняет учитель."));
}
function drawRubricSummary(){$("totalPoints").textContent="Всего: "+rubric.reduce((a,b)=>a+(Number(b.points)||0),0)+" баллов"}
function validate(data){
 if(!data.topic.trim())return "Укажите тему исследования.";
 if(!data.question.trim())return "Укажите исследовательский вопрос.";
 if(!data.steps.some(x=>x.trim()))return "Добавьте хотя бы один содержательный этап.";
 if(!data.rubric.some(x=>x.text.trim()&&x.points>0))return "Добавьте критерий с положительным количеством баллов.";
 return "";
}
function uid(){return "research-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8)}
function save(){
 const data=collect(),error=validate(data);if(error)return status(error);
 const store=getStore();if(!currentId&&Object.keys(store).length>=MAX.records)return status("Лимит 80 исследований. Экспортируйте JSON и удалите ненужные.");
 const id=currentId||uid();data.id=id;data.updated=new Date().toISOString();store[id]=data;
 try{localStorage.setItem(KEY,JSON.stringify(store));currentId=id;status("✓ Исследование сохранено в браузере");listSaved()}catch{status("Не удалось сохранить. Выгрузите файл JSON.")}
}
function listSaved(){
 const root=$("savedList");root.replaceChildren();const onlyLinked=$("savedFilter").value==="lesson";const records=Object.values(getStore()).filter(x=>x&&x.id&&x.topic&&(!onlyLinked||sameLesson(x))).sort((a,b)=>String(b.updated).localeCompare(String(a.updated)));
 if(!records.length){root.append(make("p","Сохранённых исследований пока нет."));return}
 for(const item of records.slice(0,MAX.records)){
  const box=make("div");box.className="saved-item";const detail=make("div");detail.append(make("strong",safe(item.topic,150)),make("small",safe(item.grade,3)+" класс · "+safe(item.updated,10)+(sameLesson(item)?" · Этот урок":"")));
  const actions=make("div");actions.className="actions";
  const open=make("button","Открыть");open.type="button";open.className="btn";open.addEventListener("click",()=>{load(item);status("Исследование открыто для редактирования.");window.scrollTo({top:0,behavior:"smooth"})});
  const del=make("button","Удалить");del.type="button";del.className="btn danger";del.addEventListener("click",()=>{if(!confirm("Удалить сохранённое исследование «"+safe(item.topic,100)+"»?"))return;const all=getStore();delete all[item.id];try{localStorage.setItem(KEY,JSON.stringify(all));if(currentId===item.id)currentId="";listSaved();status("Исследование удалено.")}catch{status("Удалить не удалось.")}});
  actions.append(open,del);box.append(detail,actions);root.append(box)
 }
}
function download(filename,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=make("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
function exportTxt(){
 const d=collect(),error=validate(d);if(error)return status(error);
 const sections=["M-ACADEMY · ИССЛЕДОВАТЕЛЬСКИЙ РАБОЧИЙ ЛИСТ",d.grade+" класс · "+d.subject,"ТЕМА: "+d.topic,"","ИССЛЕДОВАТЕЛЬСКИЙ ВОПРОС",d.question,"","ЦЕЛЬ",d.aim,"","ГИПОТЕЗА",d.hypothesis,"","РЕСУРСЫ",d.materials,"","ЭТАПЫ ИССЛЕДОВАНИЯ",...d.steps.map((x,i)=>(i+1)+". "+x),"","НАБЛЮДЕНИЯ",d.observationPrompt,"1. ________________________","2. ________________________","3. ________________________","","ВЫВОД",d.conclusionPrompt,"","КРИТЕРИИ ОЦЕНИВАНИЯ",...d.rubric.map((x,i)=>(i+1)+". "+x.text+" — "+x.points+" балл(ов)"),"Итого: "+d.rubric.reduce((a,b)=>a+b.points,0)+" баллов","Экспериментальные наблюдения не заменяют математического доказательства."];
 download("M-academy-research-worksheet.txt","\uFEFF"+sections.join("\r\n"),"text/plain;charset=utf-8");status("Рабочий лист TXT подготовлен.")
}
function exportJson(){const d=collect();download("M-academy-research.json",JSON.stringify({schema:"m-academy-research-v1",research:d},null,2),"application/json");status("JSON экспортирован — сохраните резервную копию.")}
$("stepAdd").addEventListener("click",()=>{if(steps.length>=MAX.steps)return;steps.push("");drawSteps();preview()});
$("rubricAdd").addEventListener("click",()=>{if(rubric.length>=MAX.rubric)return;rubric.push({text:"",points:1});drawRubric();preview()});
for(const id of fieldIds)$(id).addEventListener("input",schedulePreview);
$("save").addEventListener("click",save);$("refreshPreview").addEventListener("click",preview);
$("new").addEventListener("click",()=>{if(!confirm("Начать новый проект? Несохранённые изменения исчезнут."))return;load(contextualBlank());status("Новый проект создан.")});
$("demo").addEventListener("click",()=>{if(!confirm("Загрузить пример? Несохранённые изменения исчезнут."))return;load({...blank(),context:null,grade:"9",subject:"Геометрия",topic:"Как меняется площадь при гомотетии?",question:"Как связаны коэффициент гомотетии k и отношение площадей подобных треугольников?",aim:"Исследовать зависимость площади образа от коэффициента подобия.",hypothesis:"Предположите, что при изменении размеров в k раз площадь изменится в k² раз.",materials:"Lesson Studio — геометрические преобразования, калькулятор",steps:["Постройте треугольник и вычислите его площадь.","Примените гомотетию с k = 0,5; 1,5; 2.","Сравните длины соответствующих сторон и площади образов.","Проверьте, выполняется ли отношение S₂/S₁ = k²."],observationPrompt:"Запишите коэффициент k, исходную площадь, площадь образа и их отношение для трёх опытов.",conclusionPrompt:"Какой вывод можно сделать? Почему площадь меняется пропорционально квадрату коэффициента?"});status("Загружен демонстрационный пример.")});
$("exportTxt").addEventListener("click",exportTxt);$("exportJson").addEventListener("click",exportJson);$("print").addEventListener("click",()=>{preview();window.print()});
$("importJson").addEventListener("change",async event=>{const file=event.target.files?.[0];if(!file)return;if(file.size>200000){status("Файл слишком большой (максимум 200 КБ).");return}try{const value=JSON.parse(await file.text()),obj=value.schema==="m-academy-research-v1"?value.research:value;if(!obj||typeof obj!=="object"||Array.isArray(obj)||typeof obj.topic!=="string"||typeof obj.question!=="string"||!Array.isArray(obj.steps)||!Array.isArray(obj.rubric))throw Error("Invalid schema");const d=normalize(obj);const error=validate(d);if(error)throw Error(error);d.id="";load(d);status("Импорт успешен. Нажмите «Сохранить исследование».")}catch{status("Не удалось прочитать JSON задания.")}event.target.value=""});
$("savedFilter").addEventListener("change",listSaved);
showContext();load(contextualBlank());listSaved();
})();