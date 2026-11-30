/* Template quick-launch for M-academy teacher dashboard. No personal data. */
(function(){
"use strict";
const $=id=>document.getElementById(id),library=window.MAcademyKspContent;
if(!library||typeof library.list!=="function"||!$("templateTopic")||!$("templateClass"))return;
const topic=$("templateTopic"),grade=$("templateClass"),link=$("templateOpen");
const labels={ru:{title:"Шаблоны КСП по математике",desc:"Выберите примерную структуру урока. В редакторе нажмите «Наполнить КСП по теме» и проверьте цели обучения по своей программе.",topic:"Тема шаблона",grade:"Класс",open:"Открыть шаблон КСП →",demo:"класс (пример)",help:"Для классов, ещё не добавленных в профиль, доступен учебный пример без буквы класса. Шаблоны — редактируемые образцы, не официальные КСП."},kk:{title:"Математика бойынша ҚМЖ үлгілері",desc:"Сабақ тақырыбын таңдаңыз. Редакторда «Тақырып бойынша ҚМЖ толтыру» батырмасын басыңыз. Оқу мақсаттарын КТЖ бойынша тексеріңіз.",topic:"Үлгі тақырыбы",grade:"Сынып",open:"ҚМЖ үлгісін ашу →",demo:"сынып (мысал)",help:"Профильде жоқ сынып үшін әріпсіз үлгі қолжетімді. Үлгілер ресми ҚМЖ емес, мұғалім өңдей алады."}};
const subjects={math:"Математика",algebra:"Алгебра",geometry:"Геометрия",analysis:"Алгебра және анализ бастамалары"};
const classKey="m-academy-teacher-classes-v1";
const getLang=()=>{try{return localStorage.getItem("m-academy-lang")==="kk"?"kk":"ru"}catch{return "ru"}};
function getClasses(){try{const v=JSON.parse(localStorage.getItem(classKey)||"[]");return Array.isArray(v)?v.filter(x=>x&&typeof x.grade==="string"&&typeof x.subject==="string"):[]}catch{return []}}
function fillSelect(el,values,selected){el.replaceChildren();for(const [v,t] of values){const op=document.createElement("option");op.value=v;op.textContent=t;el.append(op)}if(values.some(([v])=>v===selected))el.value=selected}
function updateClass(){
 const chosen=library.list().find(x=>x.id===topic.value),lang=getLang();if(!chosen)return;
 const saved=getClasses().filter(x=>Number(x.grade.match(/^\d+/)?.[0])===chosen.grade&&x.subject===chosen.subject);
 const options=[[String(chosen.grade),chosen.grade+" "+labels[lang].demo],...new Map(saved.map(x=>[x.grade,[x.grade,x.grade+" · "+subjects[x.subject]]])).values()];
 const previous=grade.value;fillSelect(grade,options,options.some(([v])=>v===previous)?previous:options[1]?.[0]||options[0][0]);
 const q=new URLSearchParams({grade:grade.value,subject:chosen.subject,topic:chosen.title,from:"template-picker"});
 link.href="./ksp.html?"+q.toString();
 if(lang==="kk"){$("templateHelp").textContent=labels.kk.help+" "+ "Назар аударыңыз: тапсырма мәтіндері орыс тілінде."}
}
function render(){
 const lang=getLang(),t=labels[lang];$("templatesTitle").textContent=t.title;$("templatesDesc").textContent=t.desc;$("templateTopicLabel").textContent=t.topic;$("templateClassLabel").textContent=t.grade;link.textContent=t.open;$("templateHelp").textContent=t.help;
 const current=topic.value;fillSelect(topic,library.list().map(x=>[x.id,x.grade+" · "+x.title]),current);updateClass();
}
topic.addEventListener("change",updateClass);grade.addEventListener("change",updateClass);
window.addEventListener("storage",e=>{if([classKey,"m-academy-lang"].includes(e.key))render()});
$("lang")?.addEventListener("click",()=>queueMicrotask(render));
const observer=new MutationObserver(()=>{const lang=getLang();if($("templatesTitle").textContent!==labels[lang].title)render()});
observer.observe($("templatesTitle"),{childList:true});
render();
})();