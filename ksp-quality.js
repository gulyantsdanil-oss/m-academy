/* M-academy KSP editorial checklist (not official regulatory validation). */
(function(){
"use strict";
const $=id=>document.getElementById(id),root=$("qualityPanel"),button=$("qualityCheck");
if(!root||!button)return;
const fields=[["school","Организация образования","Білім беру ұйымы"],["teacher","ФИО педагога","Педагогтің аты-жөні"],["section","Раздел","Бөлім"],["date","Дата урока","Сабақ күні"],["grade","Класс","Сынып"],["present","Присутствующие","Қатысушылар"],["absent","Отсутствующие","Қатыспағандар"],["topic","Тема урока","Сабақ тақырыбы"],["learning","Цели обучения из программы","Бағдарламадағы оқу мақсаттары"],["objectives","Цели урока","Сабақ мақсаттары"]];
const langs={ru:{button:"Проверить КСП",title:"Проверка структуры и содержания",sub:"Проверяются заполненность и учебная логика. Это не официальная экспертиза КСП, приказа № 130 или учебных целей.",pass:"Замечаний не обнаружено по встроенным проверкам. Перед использованием проверьте предметную и нормативную корректность.",missing:"Не заполнено поле",noStages:"Этапы урока не добавлены.",incomplete:"В этапе отсутствуют действия учителя, учащихся, оценивание или ресурсы",time:"Проверьте общую продолжительность урока",minutes:"мин.",zero:"У этапа указана нулевая продолжительность",reflection:"Не обнаружен явный этап рефлексии или самооценки.",tasks:"Проверьте наличие конкретных учебных заданий: система не распознала их в действиях учителя.",criteria:"Оценивание содержит мало конкретики. Добавьте проверяемые дескрипторы к заданиям.",goals:"Сверьте код и формулировку целей обучения с утверждённым КТП и учебной программой — автоматически это не проверяется.",level:"Проверьте соответствие сложности заданий возрасту и теме.",results:"Результат проверки",errors:"Требует внимания",checks:"Проверено"},kk:{button:"ҚМЖ тексеру",title:"Құрылымы мен мазмұнын тексеру",sub:"Толтырылуы және оқу логикасы тексеріледі. Бұл №130 бұйрыққа сәйкестіктің ресми сараптамасы емес.",pass:"Ішкі тексерулер бойынша ескерту табылмады. Пәндік және нормативтік сәйкестікті мұғалім тексеруі тиіс.",missing:"Өріс толтырылмаған",noStages:"Сабақ кезеңдері енгізілмеген.",incomplete:"Кезеңде педагог, оқушы әрекеті, бағалау не ресурс жетіспейді",time:"Сабақтың жалпы уақытын тексеріңіз",minutes:"мин.",zero:"Кезең уақыты нөлге тең",reflection:"Рефлексия немесе өзін-өзі бағалау кезеңі анықталмады.",tasks:"Нақты оқу тапсырмаларын тексеріңіз: жүйе оларды педагог әрекетінен анықтамады.",criteria:"Бағалау жеткілікті нақты емес. Тапсырмаларға дескрипторлар қосыңыз.",goals:"Оқу мақсаттарының коды мен тұжырымын бекітілген КТЖ және бағдарламамен салыстырыңыз.",level:"Тапсырма күрделілігінің сынып пен тақырыпқа сәйкестігін тексеріңіз.",results:"Тексеру нәтижесі",errors:"Назар аударыңыз",checks:"Тексерілді"}};
const value=id=>String($(id)?.value??"").trim();
function language(){return document.documentElement.lang==="kk"?"kk":"ru"}
function collect(){
 const data=[],lang=language(),t=langs[lang],issues=[];
 for(const [id,ru,kk] of fields){if(!value(id))issues.push({type:"missing",text:t.missing+": "+(lang==="kk"?kk:ru),id})}
 const nodes=[...document.querySelectorAll("#phases .phase")];
 if(!nodes.length)issues.push({type:"missing",text:t.noStages,id:"phases"});
 let sum=0,filled=0,scoreFields=0;
 for(const [i,node] of nodes.entries()){
  const textareas=[...node.querySelectorAll("textarea")];
  const inputs=[...node.querySelectorAll('input')],mins=inputs.find(el=>el.type==="number");
  const n=Number(mins?.value??0);sum+=Number.isFinite(n)?n:0;
  const complete=textareas.length>=4&&textareas.slice(0,4).every(el=>el.value.trim());
  if(!complete)issues.push({type:"missing",text:(i+1)+". "+t.incomplete,id:"phases"});
  else filled++;
  if(n<=0)issues.push({type:"warning",text:(i+1)+". "+t.zero,id:"phases"});
  data.push({text:[node.querySelector('input[aria-label]')?.value||"",...textareas.map(a=>a.value)].join(" ").toLocaleLowerCase(),assessment:textareas[2]?.value||""});
 }
 if(nodes.length&&sum!==45)issues.push({type:"warning",text:t.time+": "+sum+" "+t.minutes+" (45 "+t.minutes+" — ориентир; проверьте фактическую продолжительность).",id:"phases"});
 const all=data.map(p=>p.text).join(" ");
 if(nodes.length&&!/(рефлекс|самооцен|кері байланыс|өзін-өзі бағалау|exit ticket|выходной билет)/i.test(all))issues.push({type:"warning",text:t.reflection,id:"phases"});
 if(nodes.length&&!/(задани|задач|реши|вычисл|найд|доказ|сократ|дроб|процент|тапсырма|есеп)/i.test(all))issues.push({type:"warning",text:t.tasks,id:"phases"});
 if(nodes.length&&!/(дескриптор|критери|верно|правил|корректн|дұрыс|бағалау критери)/i.test(data.map(p=>p.assessment).join(" ").toLocaleLowerCase()))issues.push({type:"warning",text:t.criteria,id:"phases"});
 issues.push({type:"advice",text:t.goals,id:"learning"});issues.push({type:"advice",text:t.level,id:"phases"});
 return {issues,fieldsFilled:fields.filter(([id])=>value(id)).length,fieldsTotal:fields.length,stages:nodes.length,stagesFilled:filled,minutes:sum};
}
function render(){
 const lang=language(),t=langs[lang],result=collect(),items=root.querySelector("#qualityIssues");
 button.textContent=t.button;
 $("qualityTitle").textContent=t.title;$("qualityDescription").textContent=t.sub;
 $("qualitySummary").textContent=t.checks+": "+result.fieldsFilled+"/"+result.fieldsTotal+" "+(lang==="ru"?"полей":"өріс")+" · "+result.stagesFilled+"/"+result.stages+" "+(lang==="ru"?"этапов":"кезең")+" · "+result.minutes+" "+t.minutes;
 items.replaceChildren();
 const problems=result.issues.filter(x=>x.type!=="advice");
 if(!problems.length){const li=document.createElement("li");li.textContent=t.pass;items.append(li)}
 for(const entry of result.issues){
  const li=document.createElement("li");li.style.marginBottom="8px";
  const status=document.createElement("span");status.textContent=entry.type==="missing"?"● ":entry.type==="warning"?"⚠ ":"ℹ ";status.style.color=entry.type==="missing"?"#ba315b":"#7751ae";
  const link=document.createElement("a");link.href="#"+entry.id;link.textContent=entry.text;link.style.color="inherit";link.style.textDecoration="underline";li.append(status,link);items.append(li);
 }
 root.hidden=false;
 root.scrollIntoView({behavior:"smooth",block:"start"});
}
button.addEventListener("click",render);
window.MAcademyKspQuality={collect,render};
})();