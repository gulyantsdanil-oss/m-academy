(function(){"use strict";
const $=id=>document.getElementById(id);
const courses=window.MAcademyCurriculum||[];
const full=courses.flatMap((p,c)=>p.topics.map((topic,row)=>({p,c,row,topic})));
$("courseCount").textContent=String(courses.length);
$("topicCount").textContent=String(full.length);
const models=window.MAcademyLabTopics,math=window.MAcademyLabSpecial,steps=window.MAcademyInquiry;
const modes=new Set();
if(models)for(const t of full){try{modes.add(models.create(t.p,t.topic,t.c,t.row).mode)}catch{}}
$("modelCount").textContent=String(modes.size);
const setRow=(name,pass,message)=>{
 const tr=document.createElement("tr"),td=document.createElement("td"),right=document.createElement("td");
 td.textContent=name;right.textContent=(pass?"✓ ":"✗ ")+message;
 right.className=pass?"ok":"error";tr.append(td,right);$("auditRows").append(tr)
};
function run(){
 $("auditRows").replaceChildren();$("auditStats").replaceChildren();
 const errors=[],grades=new Map(),seen=new Set();
 const valid=courses.length===16&&full.length===342;
 setRow("Каталог программ",valid,courses.length+" программ · "+full.length+" тем");
 if(!models||!math||!steps){
  setRow("Математические движки",false,"Отсутствует один или несколько скриптов");
  $("auditStatus").textContent="Диагностика остановлена: не загружен движок.";return
 }
 let rendered=0,numeric=0,written=0,independent=0;
 for(const entry of full){
  try{
   const t=models.create(entry.p,entry.topic,entry.c,entry.row);
   if(!t||!t.mode||seen.has(t.id))throw Error("Дублированный или отсутствующий ID");
   seen.add(t.id);
   const p=math.parameters(t),v={a:Number(p[3]),b:Number(p[8])};
   if(p.length<10||p.some((x,i)=>![0,5].includes(i)&&!Number.isFinite(Number(x))))throw Error("Неверный набор параметров");
   if(v.a<Number(p[1])||v.a>Number(p[2])||v.b<Number(p[6])||v.b>Number(p[7]))throw Error("Начальное значение вне диапазона");
   const picture=math.render(t,v);
   if(!picture||typeof picture.svg!=="string"||!picture.svg.includes("<svg"))throw Error("Нет SVG-модели");
   if(!Array.isArray(picture.metrics))throw Error("Нет структуры метрик");
   const task=steps.build(t,v,math);
   if(!task.stageA||!task.stageB||!task.stageC||!task.note)throw Error("Не все задания A/B/C сформированы");
   if(task.auto){
    numeric++;
    if(!steps.check(task,String(task.answer)).ok)throw Error("Движок не принимает собственный корректный результат");
    if(steps.check(task,String(task.answer+Math.max(2,Math.abs(task.answer)*0.1))).ok)throw Error("Движок принимает явно неверный результат");
   }else written++;
   if(task.changed.a!==v.a||task.changed.b!==v.b)independent++;
   rendered++;
   grades.set(t.grade,(grades.get(t.grade)||0)+1);
  }catch(e){errors.push({entry,error:String(e instanceof Error?e.message:e)})}
 }
 setRow("Уникальность записей",seen.size===full.length,seen.size+" уникальных ID");
 setRow("SVG и параметры моделей",rendered===full.length,rendered+" из "+full.length);
 setRow("Задания A/B/C",rendered===full.length,rendered+" сформированы");
 setRow("Числовые проверки",numeric>0,"Проверяемых: "+numeric+" · письменных: "+written);
 setRow("Изменение параметров для прогноза",independent===full.length,independent+" из "+full.length);
 const db=window.MAcademyObjectives;
 const sourceOK=!!db&&Array.isArray(db.records)&&db.records.length>0&&db.records.every(x=>typeof x.code==="string"&&typeof x.sourceUrl==="string"&&x.sourceUrl.startsWith("https://"));
 setRow("Реестр целей и ссылки",sourceOK,db?.records?.length?db.records.length+" записей (актуальность требует сверки)":"Не загружен");
 let browserStorage=true;
 try{localStorage.getItem("m-academy-math-lab-explorer-v1")}catch{browserStorage=false}
 setRow("Локальное чтение исследований",browserStorage,browserStorage?"Доступно в браузере":"Ограничено настройками приватности");
 for(let grade=5;grade<=11;grade++){
  const span=document.createElement("span");
  span.textContent=grade+" кл. · "+(grades.get(grade)||0);
  $("auditStats").append(span);
 }
 if(errors.length){
  const sample=errors.slice(0,6).map(x=>x.entry.p.grade+" кл. / "+x.entry.topic+": "+x.error).join(" | ");
  setRow("Обнаруженные исключения",false,errors.length+"; "+sample);
 }
 $("auditStatus").textContent=errors.length?"Есть ошибки: "+errors.length+". Проверьте записи таблицы.":"Программный аудит завершён без исключений: "+rendered+" тем. Это не сертификат нормативной и методической корректности.";
}
$("runAudit").addEventListener("click",run);
})();