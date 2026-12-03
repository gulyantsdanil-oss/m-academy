(function(){"use strict";
const $=id=>document.getElementById(id),STORE="m-academy-math-lab-explorer-v1",catalog=window.MAcademyCurriculum||[];
const all=catalog.flatMap((p,course)=>p.topics.map((topic,row)=>({id:course+":"+row,course,row,grade:p.grade,subject:p.subject,subjectRu:p.subjectRu,profile:p.profile||"",topic})));
const byId=new Map(all.map(x=>[x.id,x]));
const safeText=x=>String(x??"").slice(0,2500);
let records={},loadError="";
try{const parsed=JSON.parse(localStorage.getItem(STORE)||"{}");if(parsed&&typeof parsed==="object"&&!Array.isArray(parsed))records=parsed}catch(e){loadError="Локальное хранилище содержит некорректный JSON. Данные не изменены."}
const observations=r=>Array.isArray(r.observations)?r.observations.length:0;
const progress=r=>r.inquiryProgress||{};
const done=r=>["a","b","c"].every(k=>progress(r)[k]===true);
const meaningful=r=>!!(r&&typeof r==="object"&&(observations(r)||safeText(r.hypothesis).trim()||safeText(r.conclusion).trim()||safeText(r.learningObjective).trim()||["a","b","c"].some(k=>progress(r)[k])));
const dataRows=()=>all.filter(x=>meaningful(records[x.id])).map(x=>({...x,data:records[x.id]}));
function filtered(){
 const g=$("filterGrade").value,s=$("filterSubject").value,p=$("filterProgress").value,q=$("filterSearch").value.toLowerCase().trim();
 return dataRows().filter(r=>(!g||String(r.grade)===g)&&(!s||r.subject===s)&&(!p||(p==="completed"?done(r.data):!done(r.data)))&&(!q||(r.topic+" "+safeText(r.data.learningObjective)).toLowerCase().includes(q)));
}
function status(t){$("status").textContent=t}
function render(){
 const data=dataRows(),rows=filtered();
 $("countTopics").textContent=data.length;
 $("countFinished").textContent=data.filter(x=>done(x.data)).length;
 $("countObservations").textContent=data.reduce((n,x)=>n+observations(x.data),0);
 $("countObjectives").textContent=data.filter(x=>safeText(x.data.learningObjective).trim()).length;
 $("exportCSV").disabled=!rows.length;
 $("exportJSON").disabled=!Object.keys(records).length;
 const body=$("rows");body.replaceChildren();
 if(!rows.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=6;td.className="empty";td.textContent="Сохранённых исследований по выбранным фильтрам пока нет. Откройте Math Lab и начните работу.";tr.append(td);body.append(tr);return}
 for(const r of rows){
  const tr=document.createElement("tr"),first=document.createElement("td");first.textContent=r.grade+" класс · "+r.subjectRu+(r.profile?" · "+r.profile.toUpperCase():"");
  const title=document.createElement("td");title.textContent=r.topic;
  const goal=document.createElement("td");goal.textContent=safeText(r.data.learningObjective)||"—";
  const exp=document.createElement("td");exp.textContent=String(observations(r.data));
  const stages=document.createElement("td");const flags=progress(r.data);stages.textContent=["a","b","c"].map(k=>k.toUpperCase()+": "+(flags[k]?"✓":"—")).join("  ");
  const actions=document.createElement("td");
  for(const [label,path] of [["Открыть","./math-lab.html?"],["A4","./math-lab-print.html?"]]){
   const a=document.createElement("a");a.textContent=label;a.href=path+new URLSearchParams({grade:String(r.grade),course:String(r.course),topic:String(r.row)});a.style.marginRight="12px";actions.append(a)
  }
  for(const cell of [first,title,goal,exp,stages,actions])tr.append(cell);
  body.append(tr);
 }
}
function fileDownload(name,content,type){
 const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200)
}
function csvCell(x){let s=String(x??"");if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function exportCSV(){
 const header=["Класс","Предмет","Направление","Тема","Цель","Источник цели","Количество опытов","Этап A","Этап B","Этап C","Гипотеза","Вывод"];
 const lines=[header,...filtered().map(r=>[r.grade,r.subjectRu,r.profile,r.topic,r.data.learningObjective||"",r.data.objectiveMeta?.sourceUrl||"",observations(r.data),!!progress(r.data).a,!!progress(r.data).b,!!progress(r.data).c,r.data.hypothesis||"",r.data.conclusion||""])];
 fileDownload("M-academy-Math-Lab-journal.csv","\uFEFF"+lines.map(row=>row.map(csvCell).join(";")).join("\r\n"),"text/csv;charset=utf-8");
 status("CSV сформирован из "+(lines.length-1)+" записей.");
}
function exportJSON(){
 fileDownload("M-academy-Math-Lab-backup.json",JSON.stringify({format:"m-academy-math-lab-backup",version:1,records},null,2),"application/json;charset=utf-8");
 status("Резервная копия создана для локального хранения. Не загружайте её в открытый доступ.");
}
function validBackup(obj){
 if(!obj||obj.format!=="m-academy-math-lab-backup"||obj.version!==1||!obj.records||typeof obj.records!=="object"||Array.isArray(obj.records))throw Error("Неизвестный формат резервной копии.");
 const entries=Object.entries(obj.records);
 if(entries.length>all.length)throw Error("Слишком много записей.");
 const safe={};
 for(const [k,v] of entries){
  if(!byId.has(k)||!v||typeof v!=="object"||Array.isArray(v))throw Error("Недопустимая запись "+k);
  if(v.hypothesis!=null&&typeof v.hypothesis!=="string")throw Error("Неверная гипотеза "+k);
  if(v.conclusion!=null&&typeof v.conclusion!=="string")throw Error("Неверный вывод "+k);
  if(v.learningObjective!=null&&typeof v.learningObjective!=="string")throw Error("Неверная цель "+k);
  if(v.observations!=null&&(!Array.isArray(v.observations)||v.observations.length>25||v.observations.some(x=>typeof x!=="string"||x.length>1000)))throw Error("Неверные опыты "+k);
  if(v.hypothesis?.length>1200||v.conclusion?.length>1800||v.learningObjective?.length>500)throw Error("Слишком длинное поле "+k);
  if(v.values!=null&&(!v.values||typeof v.values!=="object"||!Number.isFinite(v.values.a)||!Number.isFinite(v.values.b)))throw Error("Недопустимые параметры "+k);
  const state={a:!!v.inquiryProgress?.a,b:!!v.inquiryProgress?.b,c:!!v.inquiryProgress?.c};
  if(state.c&&!state.b||state.b&&!state.a)throw Error("Непоследовательные этапы "+k);
  const cleaned={values:v.values||{},hypothesis:v.hypothesis||"",conclusion:v.conclusion||"",learningObjective:v.learningObjective||"",observations:(v.observations||[]).slice(-25),inquiryProgress:state};
  if(v.objectiveMeta&&typeof v.objectiveMeta==="object"&&v.objectiveMeta.code===cleaned.learningObjective){
   cleaned.objectiveMeta={code:safeText(v.objectiveMeta.code),summary:safeText(v.objectiveMeta.summary),sourceUrl:safeText(v.objectiveMeta.sourceUrl),status:safeText(v.objectiveMeta.status),profile:safeText(v.objectiveMeta.profile)};
  }
  safe[k]=cleaned;
 }
 return safe;
}
async function importBackup(file){
 if(file.size>1024*1024)throw Error("Файл превышает 1 МБ.");
 const parsed=JSON.parse(await file.text()),data=validBackup(parsed);
 if(!confirm("Заменить локальные исследования ("+Object.keys(records).length+") данными из копии ("+Object.keys(data).length+")? Отменить это действие нельзя."))return;
 localStorage.setItem(STORE,JSON.stringify(data));records=data;render();status("Резервная копия восстановлена на этом устройстве.");
}
for(let i=5;i<=11;i++){const op=document.createElement("option");op.value=String(i);op.textContent=i+" класс";$("filterGrade").append(op)}
for(const id of ["filterGrade","filterSubject","filterProgress","filterSearch"])$(id).addEventListener("input",render);
$("exportCSV").addEventListener("click",exportCSV);
$("exportJSON").addEventListener("click",exportJSON);
$("importJSON").addEventListener("click",()=>$("importFile").click());
$("importFile").addEventListener("change",async()=>{const file=$("importFile").files[0];$("importFile").value="";if(!file)return;try{await importBackup(file)}catch(e){status("Ошибка восстановления: "+e.message)}});
if(loadError)status(loadError);render();
})();