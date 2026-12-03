(function(){
"use strict";
const $=id=>document.getElementById(id),db=window.MAcademyObjectives;
if(!db){$("resultCount").textContent="Источник данных не загрузился.";return}
const subjectLabel={math:"Математика",algebra:"Алгебра",geometry:"Геометрия",analysis:"Алгебра и начала анализа"};
const qs=new URLSearchParams(location.search), initialGrade=qs.get("grade"),initialSubject=qs.get("subject"),initialTopic=qs.get("topic");
const returnCourse=qs.get("course"),returnRow=qs.get("row");
const canReturn=/^\\d{1,3}$/.test(returnCourse||"")&&/^\\d{1,3}$/.test(returnRow||"")&&initialGrade&&/^(?:[5-9]|10|11)$/.test(initialGrade);
$("returnHint").hidden=!canReturn;
for(let n=5;n<=11;n++){const o=document.createElement("option");o.value=String(n);o.textContent=n+" класс";$("grade").append(o)}
if(initialGrade&&/^(5|6|7|8|9|10|11)$/.test(initialGrade))$("grade").value=initialGrade;
if(subjectLabel[initialSubject])$("subject").value=initialSubject;
if(initialTopic)$("search").value=initialTopic;
const initialProfile=qs.get("profile");if(initialProfile==="emn"||initialProfile==="ogn")$("profile").value=initialProfile;
$("statCount").textContent=db.records.length+" найденных целей";
$("statSources").textContent=db.sourceIndex.length+" программных источников";
const sources=$("sources");
for(const source of db.sourceIndex){
 const card=document.createElement("div");card.className="source";
 const title=document.createElement("a");title.href=source.url;title.target="_blank";title.rel="noopener noreferrer";
 const nums=source.grades.join("–");
 title.textContent=nums+" кл. · "+source.group;
 const small=document.createElement("small");small.textContent="Приложение №"+source.appendix+" · "+(source.profile==="emn"?"ЕМН":source.profile==="ogn"?"ОГН":"основная программа");
 card.append(title,small);sources.append(card)
}
function render(){
 const search=$("search").value.trim().toLowerCase(),grade=$("grade").value,subject=$("subject").value;
 const profile=$("profile").value;
 const matches=db.records.filter(row=>(!grade||String(row.grade)===grade)&&(!subject||row.subject===subject)&&(!profile||row.profile===profile||row.grade<10)&&(!search||row.code.toLowerCase().includes(search)||row.summary.toLowerCase().includes(search)));
 $("resultCount").textContent="Показано "+matches.length+" из "+db.records.length+" записей. Важна сверка с действующей редакцией.";
 const list=$("goals");list.replaceChildren();
 if(!matches.length){
  const el=document.createElement("div");el.className="empty";
  el.textContent="По этому запросу код и формулировка пока не собраны. Используйте ссылки на приложение №399 ниже; отсутствие записи не означает отсутствие цели в учебной программе.";
  list.append(el);return
 }
 for(const item of matches){
  const card=document.createElement("article");card.className="goal";
  const h=document.createElement("h3");
  const code=document.createElement("span");code.className="code";code.textContent=item.code;
  const descr=document.createElement("p");descr.textContent=item.summary;
  const meta=document.createElement("small");meta.textContent=item.grade+" класс · "+subjectLabel[item.subject]+(item.profile==="emn"?" · ЕМН":item.profile==="ogn"?" · ОГН":"");
  const foot=document.createElement("footer");
  const status=document.createElement("span");status.className="flag"+(item.sourceClass==="official"?" official":"");
  status.textContent=item.sourceClass==="official"?"Поправки к №399 · gov.kz":item.sourceClass==="official_historical"?"Приказ №399 · исходная редакция 2022":item.sourceClass==="academy_historical"?"Академия Алтынсарина · материалы 2020 г.":"Вторичный предметный источник";
  const link=document.createElement("a");link.href=item.sourceUrl;link.target="_blank";link.rel="noopener noreferrer";link.textContent=item.sourceClass==="official"?"Открыть документ gov.kz":item.sourceClass==="official_historical"?"Открыть приложение №54 (ред. 2022)":item.sourceClass==="academy_historical"?"Открыть архивный методический материал":"Открыть вторичный каталог";
  const button=document.createElement("button");button.type="button";button.className="button secondary";button.textContent="Копировать код";
  button.addEventListener("click",async()=>{
   try{await navigator.clipboard.writeText(item.code);button.textContent="Скопировано"}catch{button.textContent="Выделите код для копирования"}
  });
  h.append(code);foot.append(status,link,button);
  if(canReturn&&String(item.grade)===initialGrade&&(!initialSubject||item.subject===initialSubject)&&(!initialProfile||item.profile===initialProfile||item.grade<10)){
   const choose=document.createElement("a");choose.className="button";choose.textContent="Выбрать для Math Lab";
   choose.href="./math-lab.html?"+new URLSearchParams({grade:initialGrade,course:returnCourse,topic:returnRow,objective:item.code});
   foot.append(choose);
  }
  card.append(h,descr,meta,foot);list.append(card);
 }
}
for(const id of ["search","grade","subject","profile"])$(id).addEventListener("input",render);
render();
})();