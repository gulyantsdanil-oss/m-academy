/* M-academy 3.0: read-only teacher next-lesson dashboard.
   Uses only the browser's saved KTP and KTP journal; no invented schedule. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const KEY="m-academy-ktp-v1",JOURNAL="m-academy-ktp-journal-v1",CLASSES="m-academy-teacher-classes-v1",KSP="m-academy-ksp-v1";
const readObject=key=>{try{const v=JSON.parse(localStorage.getItem(key)||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}catch{return {}}};
const label=(plan)=>[plan.grade,plan.subjectLabel||plan.subject,plan.year].map(x=>String(x||"").trim()).filter(Boolean).join(" · ");
const isoDate=value=>{
 const s=String(value||"").trim();let y,m,d,match;
 if(match=/^(20\d{2})-(\d{2})-(\d{2})$/.exec(s)){y=+match[1];m=+match[2];d=+match[3]}
 else if(match=/^(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})$/.exec(s)){y=+match[3];m=+match[2];d=+match[1]}
 else return "";
 const dt=new Date(Date.UTC(y,m-1,d));
 return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d?y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0"):"";
};
function make(tag,cls,content){
 const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el;
}
function link(text,href,primary=false){const a=make("a",primary?"btn primary":"btn",text);a.href=href;return a}
const params=(key,index)=>"?plan="+encodeURIComponent(key)+"&row="+encodeURIComponent(index);
const kspStorage=(key,index)=>"ktp-row::"+encodeURIComponent(key)+"::"+index;
function loadLessons(){
 const plans=readObject(KEY),journal=readObject(JOURNAL),saved=readObject(KSP);
 const list=[];
 for(const [key,plan] of Object.entries(plans)){
  if(!plan||!Array.isArray(plan.rows))continue;
  const annotations=journal[key]?.items||{};
  for(let index=0;index<plan.rows.length;index++){
   const item=plan.rows[index];if(!item||!String(item.topic||"").trim())continue;
   const meta=annotations[String(index)]||{};
   const date=isoDate(meta.date||item.date);
   const status=["ready","done"].includes(meta.status)?meta.status:"new";
   const savedKsp=!!saved[kspStorage(key,index)]||Object.values(saved).some(v=>v?.ktpRef?.planKey===key&&v.ktpRef.rowIndex===index);
   list.push({key,index,plan,topic:String(item.topic),date,status,savedKsp});
  }
 }
 return list;
}
function render(){
 const root=$("nextLessonRows"),summary=$("nextLessonSummary"),picker=$("nextLessonPlan");
 if(!root||!summary||!picker)return;
 const all=loadLessons(),byPlan=new Map;
 for(const item of all){if(!byPlan.has(item.key))byPlan.set(item.key,item.plan)}
 const prev=picker.value;
 picker.replaceChildren();
 const opt=make("option","","Все КТП");opt.value="all";picker.append(opt);
 for(const [key,plan] of byPlan){const option=make("option","",label(plan));option.value=key;picker.append(option)}
 picker.value=byPlan.has(prev)?prev:"all";
 root.replaceChildren();
 if(!all.length){
  summary.textContent="На этом устройстве ещё нет импортированных КТП.";
  const empty=make("div","empty");empty.append(make("p","","Чтобы открыть маршрут подготовки урока, сначала импортируйте КТП."),link("Импортировать КТП","./ktp-import.html",true));root.append(empty);return;
 }
 const scoped=all.filter(x=>picker.value==="all"||picker.value===x.key);
 const today=new Date();const todayIso=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
 const pending=scoped.filter(x=>x.status!=="done");
 const upcoming=pending.filter(x=>x.date&&x.date>=todayIso).sort((a,b)=>a.date.localeCompare(b.date)||a.index-b.index);
 const overdue=pending.filter(x=>x.date&&x.date<todayIso).sort((a,b)=>a.date.localeCompare(b.date)||a.index-b.index);
 const undated=pending.filter(x=>!x.date).sort((a,b)=>a.index-b.index);
 const chosen=[...upcoming,...overdue,...undated].slice(0,4);
 const prepared=pending.filter(x=>x.status==="ready"||x.savedKsp).length;
 summary.textContent=scoped.length+" занятий · проведено "+scoped.filter(x=>x.status==="done").length+" · ожидают подготовки "+Math.max(0,pending.length-prepared)+". "+(overdue.length?"С датой в прошлом, но без статуса «Проведён»: "+overdue.length+".":"");
 if(!chosen.length){root.append(make("div","empty","Все занятия в выбранном КТП отмечены как проведённые."));return}
 for(const item of chosen){
  const card=make("article","ma-next-card");
  const details=make("div","ma-next-info");
  const pre=make("div","ma-next-meta",label(item.plan)+" · Урок "+(item.index+1)+" · "+(item.date?new Date(item.date+"T12:00:00").toLocaleDateString(document.documentElement.lang==="kk"?"kk-KZ":"ru-RU"):"Дата не указана"));
  const heading=make("h3","",item.topic);
  const statusText=item.status==="ready"?"Подготовлен":item.savedKsp?"Есть КСП":"Не начат";
  const status=make("small","ma-next-status",statusText);
  details.append(pre,heading,status);
  const actions=make("div","ma-next-actions");
  actions.append(link("Комплект урока","./lesson-package.html"+params(item.key,item.index),true),link("Провести урок","./lesson-studio-live.html"+params(item.key,item.index),true),link("Карточка урока","./lesson-register.html"+params(item.key,item.index)),link("КСП","./ksp.html"+params(item.key,item.index)),link("Исследование","./research-builder.html"+params(item.key,item.index)),link("КТП","./ktp-journal.html?plan="+encodeURIComponent(item.key)));
  card.append(details,actions);root.append(card)
 }
}
$("nextLessonPlan")?.addEventListener("change",render);
$("nextLessonRefresh")?.addEventListener("click",render);
window.addEventListener("storage",e=>{if([KEY,JOURNAL,KSP].includes(e.key))render()});
render();
})();