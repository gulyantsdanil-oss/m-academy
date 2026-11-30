/* Explicit KTP lesson card. Activated only by ?plan=<KTP key>&row=<zero-based index>. */
(function(){
"use strict";
const q=new URLSearchParams(location.search),planKey=q.get("plan"),rowString=q.get("row");
if(!planKey||!/^\d{1,3}$/.test(rowString||""))return;
const $=id=>document.getElementById(id),STORAGE="m-academy-ktp-v1",JOURNAL="m-academy-ktp-journal-v1",NOTES="m-academy-ktp-lesson-notes-v1",index=Number(rowString);
function read(k){try{const value=JSON.parse(localStorage.getItem(k)||"{}");return value&&typeof value==="object"&&!Array.isArray(value)?value:{}}catch{return {}}}
function validDate(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const [y,m,d]=v.split("-").map(Number),date=new Date(Date.UTC(y,m-1,d));return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d}
function normalize(v){const s=String(v||"").trim(),m=s.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})$/);if(m){const n=m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");return validDate(n)?n:""}return validDate(s)?s:""}
const plan=read(STORAGE)[planKey],entry=plan?.rows?.[index],panel=$("ktpLessonCard");
if(!panel)return;
document.body.classList.add("ktp-focused");
panel.hidden=false;
const labels={new:"Не начат",ready:"Подготовлен",done:"Проведён"};
if(!plan||!Array.isArray(plan.rows)||!entry||typeof entry.topic!=="string"){
 $("ktpCardHeading").textContent="Занятие не найдено";$("ktpCardContext").textContent="Строка КТП отсутствует или план был заменён. Вернитесь в журнал.";for(const el of panel.querySelectorAll("input,textarea,select,button"))el.disabled=true;return;
}
const grade=String(plan.grade||""),subject=String(plan.subject||""),topic=entry.topic,year=String(plan.year||"");
const statusEl=$("ktpCardStatus"),dateEl=$("ktpCardDate"),notesEl=$("ktpCardNotes"),message=$("ktpCardMessage");
for(const [value,label] of Object.entries(labels)){const opt=document.createElement("option");opt.value=value;opt.textContent=label;statusEl.append(opt)}
$("ktpCardHeading").textContent=topic;$("ktpCardContext").textContent=[grade,plan.subjectLabel||subject,year,"№ "+(entry.num||index+1),String(entry.hours||"1")+" ч."].join(" · ");
$("ktpCardGoals").textContent=String(entry.goals||"").trim()||"Цели обучения в исходной строке не указаны.";
function links(){
 const params=new URLSearchParams({grade,subject,topic,plan:planKey,row:String(index),from:"ktp-lesson"});
 $("ktpCardKsp").href="./ksp.html?"+params.toString();
 $("ktpCardTasks").href="./tasks.html?"+params.toString();
 $("ktpCardJournal").href="./ktp-journal.html?plan="+encodeURIComponent(planKey);
}
links();
const noteKey=JSON.stringify([planKey,index]);
function show(){
 const stored=read(JOURNAL)[planKey]?.items?.[String(index)]||{};
 dateEl.value=normalize(stored.date||entry.date);statusEl.value=labels[stored.status]?stored.status:"new";
 const personal=read(NOTES)[noteKey]||{};notesEl.value=typeof personal.notes==="string"?personal.notes.slice(0,1200):"";
 message.textContent="";
}
$("ktpCardSave").addEventListener("click",()=>{
 if(dateEl.value&&!validDate(dateEl.value)){message.textContent="Проверьте дату.";return}
 const all=read(JOURNAL),part=all[planKey]&&typeof all[planKey]==="object"?all[planKey]:{items:{}};
 if(!part.items||typeof part.items!=="object"||Array.isArray(part.items))part.items={};
 const current=part.items[String(index)]||{};
 part.items[String(index)]={...current,date:dateEl.value,status:statusEl.value};
 part.updated=new Date().toISOString();all[planKey]=part;
 const notes=read(NOTES);notes[noteKey]={notes:notesEl.value.slice(0,1200),updated:part.updated};
 try{localStorage.setItem(JOURNAL,JSON.stringify(all));localStorage.setItem(NOTES,JSON.stringify(notes));message.textContent="✓ Сохранено в этом браузере: дата, статус и заметка."}
 catch{message.textContent="Не удалось сохранить данные. Проверьте настройки браузера."}
});
show();
})();