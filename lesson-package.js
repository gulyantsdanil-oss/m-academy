/* M-academy lesson package: read-only local KTP readiness overview. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const KEYS={plans:"m-academy-ktp-v1",journal:"m-academy-ktp-journal-v1",ksp:"m-academy-ksp-v1",draft:"m-academy-ksp-autodraft-v1",lessons:"m-academy-lesson-drafts-v1",research:"m-academy-custom-research-v1",live:"m-academy-live-studio-v1",notes:"m-academy-ktp-lesson-notes-v1"};
const read=key=>{try{const data=JSON.parse(localStorage.getItem(key)||"{}");return data&&typeof data==="object"&&!Array.isArray(data)?data:{}}catch{return {}}};
const params=new URLSearchParams(location.search);
const state={plan:params.get("plan")||"",row:/^\d{1,3}$/.test(params.get("row")||"")?Number(params.get("row")):0};
const normalizeDate=v=>{
 const s=String(v||"").trim(),m=/^(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})$/.exec(s);
 const iso=m?m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0"):s;
 if(!/^20\d{2}-\d{2}-\d{2}$/.test(iso))return "";
 const d=new Date(iso+"T00:00:00Z");
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===iso?iso:"";
};
const asLink=(page,key,index,extra={})=>"./"+page+"?"+new URLSearchParams({plan:key,row:String(index),...extra}).toString();
function make(tag,content,cls){const el=document.createElement(tag);if(content!==undefined)el.textContent=content;if(cls)el.className=cls;return el}
function action(title,url,primary){const a=make("a",title,"btn"+(primary?" primary":""));a.href=url;return a}
function findLessonData(plan,key,index){
 const row=plan.rows[index],journal=read(KEYS.journal)?.[key]?.items?.[String(index)]||{};
 const ksp=read(KEYS.ksp),auto=read(KEYS.draft),drafts=read(KEYS.lessons),research=read(KEYS.research),live=read(KEYS.live);
 const ref="ktp-row::"+encodeURIComponent(key)+"::"+index;
 const storedKsp=ksp[ref]||Object.values(ksp).find(x=>x?.ktpRef?.planKey===key&&Number(x.ktpRef.rowIndex)===index);
 const storedAuto=auto[ref];
 const normalDraftKey=[plan.grade,plan.subject,plan.year,row.num||index+1].join("::");
 const storedDraft=drafts[normalDraftKey];
 const linked=Object.values(research).filter(x=>x&&x.context?.planKey===key&&Number(x.context.rowIndex)===index);
 const currentLive=live[ref];
 const hasKsp=!!(storedKsp&&storedKsp.fields&&Array.isArray(storedKsp.phases));
 const hasDraft=!!(storedDraft&&Array.isArray(storedDraft.parts));
 const hasResearch=linked.length>0;
 const hasLive=!!(currentLive&&Array.isArray(currentLive.parts)&&currentLive.updated);
 const status=["ready","done"].includes(journal.status)?journal.status:"new";
 return {row,journal,hasKsp,hasAuto:!!storedAuto,hasDraft,hasResearch,hasLive,researchCount:linked.length,status,ref};
}
function drawPlans(){
 const plans=read(KEYS.plans),selector=$("plan");selector.replaceChildren();
 const list=Object.entries(plans).filter(([,p])=>p&&Array.isArray(p.rows)&&p.rows.length);
 if(!list.length){selector.append(new Option("Нет импортированных КТП",""));state.plan="";drawRows();return}
 for(const [key,p] of list){
  selector.append(new Option([p.grade,p.subjectLabel||p.subject,p.year].filter(Boolean).join(" · ")+" · "+p.rows.length+" занятий",key));
 }
 if(!list.some(([key])=>key===state.plan))state.plan=list[0][0];
 selector.value=state.plan;drawRows();
}
function drawRows(){
 const p=read(KEYS.plans)[state.plan],selector=$("row");selector.replaceChildren();
 if(!p||!Array.isArray(p.rows)){selector.append(new Option("Нет занятий",""));draw();return}
 p.rows.forEach((r,index)=>selector.append(new Option((index+1)+". "+String(r?.topic||"Без названия"),String(index))));
 if(!Number.isInteger(state.row)||state.row<0||state.row>=p.rows.length)state.row=0;
 selector.value=String(state.row);draw();
}
function tile(data){
 const el=make("article",undefined,"tile"),st=make("span",data.ready?"Сохранено":"Не подготовлено","status"+(data.ready?" ready":""));
 const title=make("h3",data.title),desc=make("p",data.desc),buttons=make("div",undefined,"actions");
 buttons.append(action(data.action,data.url,true));
 if(data.extra)buttons.append(action(data.extra.label,data.extra.url,false));
 el.append(st,title,desc,buttons);return el;
}
function draw(){
 const plans=read(KEYS.plans),p=plans[state.plan],index=state.row,root=$("tiles"),empty=$("emptyPanel"),panel=$("lessonPanel");
 if(!p||!Array.isArray(p.rows)||!p.rows[index]){root.hidden=true;panel.hidden=true;empty.hidden=false;return}
 const row=p.rows[index],key=state.plan,info=findLessonData(p,key,index),topic=String(row.topic||"Без названия");
 const query={topic,grade:String(p.grade||"").replace(/[^\d].*/,""),subject:String(p.subject||"")};
 const lessonPath=asLink("lesson-register.html",key,index);
 const taskUrl="./tasks.html?"+new URLSearchParams({...query,bundle:"1"}).toString();
 const multiUrl="./multivariant.html?"+new URLSearchParams({topic}).toString();
 const kspUrl=asLink("ksp.html",key,index);
 const researchUrl=asLink("research-builder.html",key,index);
 const liveUrl=asLink("lesson-studio-live.html",key,index);
 const stages=[
  {title:"КСП / поурочное планирование",ready:info.hasKsp,desc:info.hasKsp?"Сохранённый КСП обнаружен.":"Сохранённый КСП пока не найден."+(info.hasAuto?" Есть локальный автосохранённый черновик.":""),action:info.hasKsp?"Редактировать КСП":"Создать КСП",url:kspUrl},
  {title:"Содержание урока",ready:info.hasDraft,desc:info.hasDraft?"Найден сохранённый план этапов старого Lesson Studio.":"План этапов старого Lesson Studio не сохранён.",action:"Открыть карточку урока",url:lessonPath,extra:{label:"Редактор Lesson Studio",url:"./workspace.html#studio"}},
  {title:"Задания A/B/C и ответы",ready:false,desc:"Генератор формирует задания по поддерживаемым математическим темам. Наличие готового комплекта здесь не подтверждается.",action:"Открыть генератор ZIP",url:taskUrl,extra:{label:"Варианты для класса",url:multiUrl}},
  {title:"Исследовательская практика",ready:info.hasResearch,desc:info.hasResearch?"Привязанных исследований: "+info.researchCount+".":"К этому уроку ещё не сохранено исследование.",action:info.hasResearch?"Открыть исследования":"Создать исследование",url:researchUrl},
  {title:"Проведение урока",ready:info.hasLive,desc:info.hasLive?"Найден сохранённый сценарий Lesson Studio 2.0.":"Сценарий проведения ещё не сохранён.",action:"Открыть Lesson Studio 2.0",url:liveUrl}
 ];
 const count=stages.filter(s=>s.ready).length;
 // The task generator has no confirmed saved-state key; exclude it from readiness denominator.
 const verifiable=stages.length-1;
 $("lessonTitle").textContent=topic;
 $("lessonMeta").textContent=[p.grade,p.subjectLabel||p.subject,p.year,"Урок "+(index+1)].filter(Boolean).join(" · ");
 $("lessonGoals").textContent=row.goals?"Цели по КТП: "+String(row.goals):"Цели обучения в строке КТП не указаны.";
 $("readyCount").textContent=count+"/"+verifiable;
 $("journalStatus").textContent={done:"Проведён",ready:"Подготовлен",new:"Не начат"}[info.status];
 $("researchCount").textContent=info.researchCount;
 const date=normalizeDate(info.journal.date||row.date);
 $("lessonDate").textContent=date?new Date(date+"T12:00:00").toLocaleDateString("ru-RU"):"Не указана";
 $("progressFill").style.width=(count/verifiable*100)+"%";
 $("journalLink").href="./ktp-journal.html?plan="+encodeURIComponent(key);
 root.replaceChildren(...stages.map(tile));root.hidden=false;panel.hidden=false;empty.hidden=true;
 const next=new URLSearchParams({plan:key,row:String(index)});
 history.replaceState(null,"",location.pathname+"?"+next.toString());
}
$("plan").addEventListener("change",()=>{state.plan=$("plan").value;state.row=0;drawRows()});
$("row").addEventListener("change",()=>{state.row=Number($("row").value)||0;draw()});
$("refresh").addEventListener("click",drawPlans);
window.addEventListener("storage",e=>{if(Object.values(KEYS).includes(e.key))drawPlans()});
drawPlans();
})();