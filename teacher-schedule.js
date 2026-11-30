/* M-academy upcoming KTP lessons. Read only, exact class/subject/year matching. */
(function(){
"use strict";
const KTP="m-academy-ktp-v1",CLASSES="m-academy-teacher-classes-v1",JOURNAL="m-academy-ktp-journal-v1";
const $=id=>document.getElementById(id);
const N=v=>String(v??"").trim(),Y=v=>N(v).replace(/[–—−/]/g,"-");
const safe=key=>{try{const v=JSON.parse(localStorage.getItem(key)||"null");return v}catch{return null}};
function parseDate(value){
 const v=N(value);if(!v)return null;
 let yy,mm,dd,m;
 if(m=/^(20\d{2})-(\d{2})-(\d{2})$/.exec(v)){yy=Number(m[1]);mm=Number(m[2]);dd=Number(m[3])}
 else if(m=/^(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})$/.exec(v)){dd=Number(m[1]);mm=Number(m[2]);yy=Number(m[3])}
 else return null;
 const utc=new Date(Date.UTC(yy,mm-1,dd));if(utc.getUTCFullYear()!==yy||utc.getUTCMonth()!==mm-1||utc.getUTCDate()!==dd)return null;
 return yy+"-"+String(mm).padStart(2,"0")+"-"+String(dd).padStart(2,"0");
}
function read(){
 const classes=safe(CLASSES),plans=safe(KTP),journal=safe(JOURNAL)||{};
 if(!Array.isArray(classes)||!plans||typeof plans!=="object"||Array.isArray(plans))return {items:[],unknown:0,linked:0};
 const ours=classes.filter(v=>v&&typeof v==="object"&&/^(?:[5-9]|10|11)[A-Za-zА-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІіЁё]?$/.test(N(v.grade))&&["math","algebra","geometry","analysis"].includes(v.subject)&&/^20\d{2}[-–—]20\d{2}$/.test(N(v.year)));
 const items=[],unique=new Set();let unknown=0,linked=0;
 for(const [planKey,p] of Object.entries(plans)){
  if(!p||typeof p!=="object"||!Array.isArray(p.rows))continue;
  const cohort=ours.find(c=>c.grade===p.grade&&c.subject===p.subject&&Y(c.year)===Y(p.year));if(!cohort)continue;
  linked++;
  for(let i=0;i<Math.min(p.rows.length,500);i++){
   const row=p.rows[i];if(!row||typeof row!=="object"||!N(row.topic))continue;
   const override=journal[planKey]?.items?.[String(i)];const date=parseDate(override?.date||row.date);if(!date){unknown++;continue}
   const id=[cohort.grade,cohort.subject,Y(cohort.year),i,date,N(row.topic)].join("::");
   if(unique.has(id))continue;unique.add(id);
   items.push({grade:cohort.grade,subject:cohort.subject,year:cohort.year,topic:N(row.topic).slice(0,250),date,id,planKey,rowIndex:i});
  }
 }
 items.sort((a,b)=>a.date.localeCompare(b.date)||a.grade.localeCompare(b.grade,"ru")||a.topic.localeCompare(b.topic,"ru"));return {items,unknown,linked};
}
let lang="ru";try{lang=localStorage.getItem("m-academy-lang")==="kk"?"kk":"ru"}catch{}
const tx={ru:{title:"Предстоящие уроки по КТП",description:"Показываются только уроки с проверяемой датой и точным совпадением класса, предмета и учебного года.",empty:"Предстоящих уроков с датами не найдено. Добавьте КТП для своего класса или проверьте даты уроков.",noClasses:"Добавьте класс и сохраните соответствующий КТП, чтобы увидеть расписание.",unknown:"Строк без распознаваемой даты",dated:"Уроков с датой",pastCount:"Прошедших",linked:"Найдено подходящих КТП",open:"Подготовить урок →",import:"Импортировать КТП",count:"Предстоящих уроков",past:"Прошедшие",upcoming:"Предстоящие",refresh:"Обновить",all:"Все",filter:"Период"},kk:{title:"КТЖ бойынша алдағы сабақтар",description:"Тек күні тексерілген әрі сынып, пән және оқу жылы дәл сәйкес сабақтар көрсетіледі.",empty:"Күні көрсетілген алдағы сабақтар табылмады. Сыныптың КТЖ енгізіңіз немесе күндерді тексеріңіз.",noClasses:"Сабақ кестесін көру үшін сынып пен оның КТЖ қосыңыз.",unknown:"Күні анықталмаған жолдар",dated:"Күні бар сабақтар",pastCount:"Өткен сабақтар",linked:"Сәйкес КТЖ",open:"Сабақты дайындау →",import:"КТЖ импорттау",count:"Алдағы сабақтар",past:"Өткен",upcoming:"Алдағы",refresh:"Жаңарту",all:"Барлығы",filter:"Кезең"}};
function render(){
 const t=tx[lang],root=$("scheduleRows");if(!root)return;
 for(const [id,v] of Object.entries({scheduleTitle:t.title,scheduleDescription:t.description,scheduleRefresh:t.refresh,schedulePeriodLabel:t.filter,scheduleImport:t.import}))$(id).textContent=v;
 const select=$("schedulePeriod"),old=select.value;select.replaceChildren();
 for(const [value,label] of [["upcoming",t.upcoming],["past",t.past],["all",t.all]]){const o=document.createElement("option");o.value=value;o.textContent=label;select.append(o)}select.value=old||"upcoming";
 const data=read(),local=new Date(),today=[local.getFullYear(),String(local.getMonth()+1).padStart(2,"0"),String(local.getDate()).padStart(2,"0")].join("-");
 const shown=data.items.filter(x=>select.value==="all"||(select.value==="past"?x.date<today:x.date>=today));if(select.value==="past")shown.reverse();
 $("scheduleCount").textContent=t.count+": "+data.items.filter(x=>x.date>=today).length+" · "+t.dated+": "+data.items.length+" · "+t.pastCount+": "+data.items.filter(x=>x.date<today).length+" · "+t.linked+": "+data.linked+" · "+t.unknown+": "+data.unknown;
 root.replaceChildren();
 if(!shown.length){const p=document.createElement("div");p.className="empty";p.textContent=!Array.isArray(safe(CLASSES))||!safe(CLASSES).length?t.noClasses:(data.items.length&&select.value==="upcoming"?(lang==="ru"?"Даты сохранены, но все найденные занятия относятся к прошлым датам. Выберите период «Все», чтобы увидеть их.":"Күндер сақталған, бірақ табылған сабақтар өткен күндерге жатады. «Барлығы» кезеңін таңдаңыз."):t.empty);root.append(p);return}
 for(const item of shown.slice(0,12)){
  const article=document.createElement("article");article.className="lesson-row";
  const date=document.createElement("time");date.dateTime=item.date;const [y,m,d]=item.date.split("-");date.textContent=d+"."+m+"."+y;
  const info=document.createElement("div"),title=document.createElement("strong"),meta=document.createElement("small");title.textContent=item.topic;meta.textContent=item.grade+" · "+item.year;info.append(title,meta);
  const button=document.createElement("a");button.className="btn";button.textContent=t.open;
  const q=new URLSearchParams({plan:item.planKey,row:String(item.rowIndex)});
  button.href="./lesson-register.html?"+q.toString();
  article.append(date,info,button);root.append(article)
 }
}
function syncLanguage(){try{lang=localStorage.getItem("m-academy-lang")==="kk"?"kk":"ru"}catch{}render()}
$("scheduleRefresh").addEventListener("click",render);$("schedulePeriod").addEventListener("change",render);
window.addEventListener("storage",e=>{if([CLASSES,KTP,JOURNAL,"m-academy-lang"].includes(e.key))syncLanguage()});
window.MAcademyTeacherSchedule={refresh:syncLanguage,parseDate};
syncLanguage();
})();