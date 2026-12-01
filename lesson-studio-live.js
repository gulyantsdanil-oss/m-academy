/* Lesson Studio 2.0: live classroom mode. Browser-local and without student identities. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const STAGES=[["Организационный момент",3],["Актуализация знаний",5],["Объяснение нового",12],["Индивидуальная работа",10],["Работа в парах",6],["Групповая работа",6],["Рефлексия",3]];
const STORE="m-academy-live-studio-v1";
const KTP="m-academy-ktp-v1",JOURNAL="m-academy-ktp-journal-v1",DRAFTS="m-academy-lesson-drafts-v1";
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"{}")}catch{return {}}};
const params=new URLSearchParams(location.search),planKey=params.get("plan"),rowParam=params.get("row");
const index=/^\d{1,3}$/.test(rowParam||"")?Number(rowParam):-1;
const plan=planKey&&read(KTP)[planKey],row=index>=0?plan?.rows?.[index]:null;
const valid=!!(plan&&Array.isArray(plan.rows)&&row&&typeof row.topic==="string");
const context=valid?{key:planKey,index,grade:String(plan.grade||""),subject:String(plan.subjectLabel||plan.subject||""),year:String(plan.year||""),topic:row.topic,goals:String(row.goals||"")}:null;
const contextId=context?"ktp-row::"+encodeURIComponent(context.key)+"::"+context.index:"standalone";
const researchLink=$("liveResearchLink");
if(researchLink&&context)researchLink.href="./research-builder.html?"+new URLSearchParams({plan:context.key,row:String(context.index)}).toString();

const defaults=STAGES.map(()=>""),drafts=read(DRAFTS);
function studioDraft(){
 if(!context)return null;
 const draftKey=[plan.grade,plan.subject,plan.year,row.num==="Каталог"?"catalog::"+row.topic:(row.num||index+1)].join("::");
 return drafts[draftKey]||null;
}
const draft=studioDraft();
function kspDraft(){
 if(!context)return null;
 const saved=read("m-academy-ksp-v1"),key="ktp-row::"+encodeURIComponent(context.key)+"::"+context.index;
 if(saved[key]?.phases?.length)return saved[key];
 return Object.values(saved).find(p=>p?.ktpRef?.planKey===context.key&&p?.ktpRef?.rowIndex===context.index&&Array.isArray(p.phases))||null;
}
const ksp=kspDraft();
function kspText(phase){
 if(!phase)return "";
 return [["Действия учителя",phase.teacher],["Действия учащихся",phase.student],["Формативное оценивание",phase.evaluation],["Ресурсы",phase.resources]]
  .filter(([,value])=>String(value||"").trim()).map(([title,value])=>title+":\n"+String(value)).join("\n\n");
}
function lessonParts(){
 if(Array.isArray(draft?.parts))return STAGES.map((_,i)=>String(draft.parts[i]||""));
 if(Array.isArray(ksp?.phases))return STAGES.map((_,i)=>kspText(ksp.phases[i]));
 return [...defaults];
}
function emptyState(){return {version:1,context:contextId,topic:context?.topic||"Свободный урок",goals:String(draft?.goals||ksp?.fields?.objectives||context?.goals||""),parts:lessonParts(),task:"",taskMode:"individual",taskVisible:false,stage:0,reflection:{good:0,question:0,help:0},updated:null}}
const existing=read(STORE)?.[contextId];
let state=existing?.context===contextId&&Array.isArray(existing.parts)?{...emptyState(),...existing,parts:STAGES.map((_,i)=>String(existing.parts[i]||""))}:emptyState();
let stage=Math.max(0,Math.min(STAGES.length-1,Number(state.stage)||0));
let seconds=STAGES[stage][1]*60,deadline=null,remaining=seconds,interval=null,running=false;
const message=document.createElement("div");message.style.cssText="position:fixed;bottom:15px;left:15px;z-index:10;background:#10203c;color:white;padding:11px 15px;border-radius:12px;font:13px system-ui;max-width:90vw;display:none";message.setAttribute("role","status");document.body.append(message);
function toast(text){message.textContent=text;message.style.display="block";clearTimeout(toast.timer);toast.timer=setTimeout(()=>{message.style.display="none"},2800)}
function persist(){
 const all=read(STORE);
 if(!all||typeof all!=="object"||Array.isArray(all))throw Error("Invalid lesson store");
 state.stage=stage;state.updated=new Date().toISOString();all[contextId]=state;
 localStorage.setItem(STORE,JSON.stringify(all));
}
function save(silent=false){try{persist();if(!silent)toast("✓ Сценарий сохранён на этом устройстве")}catch{toast("Не удалось сохранить сценарий. Экспортируйте TXT")}}
function renderStage(){
 $("lessonTitle").textContent=state.topic;
 const badges=$("lessonContext");badges.replaceChildren();
 for(const v of context?[context.grade,context.subject,context.year,"Урок "+(context.index+1)]:["Свободный сценарий без КТП"]){
  if(!v)continue;const span=document.createElement("span");span.className="chip";span.textContent=v;badges.append(span)
 }
 $("stageNav").replaceChildren();
 STAGES.forEach(([name],i)=>{const b=document.createElement("button");b.type="button";b.textContent=(i+1)+". "+name;if(i===stage)b.setAttribute("aria-current","step");b.addEventListener("click",()=>changeStage(i));$("stageNav").append(b)});
 $("stageTitle").textContent=STAGES[stage][0];
 $("stageGoals").textContent=state.goals?"Цель: "+state.goals:"";
 $("stageText").textContent=state.parts[stage]||"Подготовьте текст этого этапа в редакторе ниже.";
 $("stageText").classList.toggle("stage-placeholder",!state.parts[stage]);
 $("stageEditor").value=state.parts[stage];
 $("prev").disabled=stage===0;$("next").disabled=stage===STAGES.length-1;
 $("progress").textContent="Этап "+(stage+1)+" из "+STAGES.length+" · рекомендовано "+STAGES[stage][1]+" мин";
 $("taskText").value=state.task||"";$("taskMode").value=state.taskMode||"individual";
 drawTask();drawReflection();
}
function changeStage(next){if(next<0||next>=STAGES.length)return;applyStage(false);stage=next;stopTimer();seconds=STAGES[stage][1]*60;remaining=seconds;drawClock();renderStage();save(true)}
function applyStage(notify){state.parts[stage]=$("stageEditor").value;const txt=$("stageText");txt.textContent=state.parts[stage]||"Подготовьте текст этого этапа в редакторе ниже.";txt.classList.toggle("stage-placeholder",!state.parts[stage]);save(!notify)}
function drawClock(){const min=Math.floor(Math.max(0,remaining)/60),sec=Math.max(0,remaining)%60;$("clock").textContent=String(min).padStart(2,"0")+":"+String(sec).padStart(2,"0");$("clock").classList.toggle("finished",remaining===0);$("timerStart").textContent=running?"Пауза":"Старт"}
function stopTimer(){if(interval!==null){clearInterval(interval);interval=null}running=false;deadline=null;$("timerStatus").textContent="Таймер остановлен"}
function pulse(){if(!running)return;remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));drawClock();if(remaining===0){stopTimer();$("timerStatus").textContent="Время этапа завершилось";drawClock()}}
function toggleTimer(){if(running){pulse();stopTimer();drawClock();return}if(remaining===0)remaining=seconds;running=true;deadline=Date.now()+remaining*1000;interval=setInterval(pulse,200);$("timerStatus").textContent="Отсчёт идёт";drawClock()}
function resetTimer(){stopTimer();remaining=seconds;drawClock()}
function drawTask(){
 const target=$("taskDisplay"),modes={individual:"Индивидуальное задание",pair:"Работа в парах",group:"Групповая работа"};
 const visible=!!state.taskVisible&&!!state.task.trim();
 target.classList.toggle("hidden",!visible);
 target.textContent=visible?(modes[state.taskMode]||modes.individual)+"\n\n"+state.task:"";
}
function updateTask(visible){state.task=$("taskText").value.slice(0,7000);state.taskMode=$("taskMode").value;state.taskVisible=visible;drawTask();save(true)}
function drawReflection(){
 for(const [key,id] of [["good","rGood"],["question","rQuestion"],["help","rHelp"]])$(id).textContent=Number(state.reflection?.[key]||0);
}
function exportTxt(){
 const text=["M-ACADEMY · LESSON STUDIO 2.0","Тема: "+state.topic,"Класс: "+(context?.grade||"Не указан"),"Предмет: "+(context?.subject||"Не указан"),"Цель: "+state.goals,"","ЭТАПЫ УРОКА",...STAGES.flatMap(([title,minutes],i)=>["",String(i+1)+". "+title+" ("+minutes+" мин)",state.parts[i]||"—"]),"","ЗАДАНИЕ",state.taskMode+": "+state.task,"","РЕФЛЕКСИЯ",...Object.entries(state.reflection).map(([k,v])=>k+": "+v)].join("\r\n");
 const blob=new Blob(["\uFEFF"+text],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="M-academy-Lesson-Studio-"+new Date().toISOString().slice(0,10)+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
$("prev").addEventListener("click",()=>changeStage(stage-1));$("next").addEventListener("click",()=>changeStage(stage+1));
$("applyStage").addEventListener("click",()=>applyStage(true));$("save").addEventListener("click",()=>{applyStage(false);save()});
$("copyStage").addEventListener("click",()=>{const txt=$("stageEditor").value;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(txt).then(()=>toast("Текст скопирован")).catch(()=>toast("Копирование недоступно"));else toast("Копирование недоступно")});
$("timerStart").addEventListener("click",toggleTimer);$("timerReset").addEventListener("click",resetTimer);
$("quickMinutes").addEventListener("click",event=>{const mins=Number(event.target?.dataset?.minutes);if(![3,5,10,15].includes(mins))return;stopTimer();seconds=mins*60;remaining=seconds;drawClock()});
$("showTask").addEventListener("click",()=>updateTask(true));$("hideTask").addEventListener("click",()=>updateTask(false));
$("reflectReset").addEventListener("click",()=>{if(!confirm("Сбросить анонимные результаты рефлексии?"))return;state.reflection={good:0,question:0,help:0};drawReflection();save(true)});
document.querySelectorAll("[data-reflect]").forEach(button=>button.addEventListener("click",()=>{const key=button.dataset.reflect;if(!["good","question","help"].includes(key))return;state.reflection[key]=Math.min(9999,(Number(state.reflection[key])||0)+1);drawReflection();save(true)}));
$("reload").addEventListener("click",()=>{const d=studioDraft(),k=kspDraft();if(!Array.isArray(d?.parts)&&!Array.isArray(k?.phases)){toast("Сохранённый черновик Lesson Studio или КСП для этого урока не найден");return}if(!confirm("Заменить текущие этапы содержанием подготовленного урока? Сначала рекомендуется экспортировать сценарий."))return;state.parts=Array.isArray(d?.parts)?STAGES.map((_,i)=>String(d.parts[i]||"")):STAGES.map((_,i)=>kspText(k.phases[i]));state.goals=String(d?.goals||k?.fields?.objectives||state.goals);renderStage();save()});
$("export").addEventListener("click",exportTxt);
$("projection").addEventListener("click",()=>{const enabled=document.body.classList.toggle("projector");$("projection").textContent=enabled?"Обычный вид":"Режим проектора";window.dispatchEvent(new Event("resize"))});
window.addEventListener("pagehide",()=>{if(interval!==null)clearInterval(interval)});
renderStage();drawClock();
})();