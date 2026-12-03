(function(){"use strict";
const $=id=>document.getElementById(id),curriculum=window.MAcademyCurriculum||[],engine=window.MAcademyLabEngines,registry=window.MAcademyLabTopics,advanced=window.MAcademyLabSpecial,inquiry=window.MAcademyInquiry,STORE="m-academy-math-lab-explorer-v1";
if(!engine||!registry||!advanced||!inquiry||!curriculum.length){$("status").textContent="Не удалось загрузить каталог или модели. Обновите страницу.";return}
const all=curriculum.flatMap((p,course)=>p.topics.map((topic,row)=>({...registry.create(p,topic,course,row),course,row,subjectLabel:p.subjectRu,family:engine.pick(topic,p.subject)})));
let grade="",selected=all[0],values={},records={};
try{const x=JSON.parse(localStorage.getItem(STORE)||"{}");if(x&&typeof x==="object")records=x}catch{}
const query=new URLSearchParams(location.search),startGrade=query.get("grade"),startCourse=Number(query.get("course")),startTopic=Number(query.get("topic"));
if(startGrade&&/^(?:[5-9]|10|11)$/.test(startGrade))grade=startGrade;
if(Number.isInteger(startCourse)&&Number.isInteger(startTopic)&&all.some(x=>x.course===startCourse&&x.row===startTopic))selected=all.find(x=>x.course===startCourse&&x.row===startTopic);
else if(grade)selected=all.find(x=>String(x.grade)===grade)||all[0];
if(!grade)grade=String(selected.grade);
const key=()=>selected.course+":"+selected.row;
const pendingCode=query.get("objective"),pendingCourse=Number(query.get("course")),pendingTopic=Number(query.get("topic"));
const pendingAllowed=/^(?:[5-9]|10|11)\.\d+\.\d+\.\d+$/.test(pendingCode||"")&&Number.isInteger(pendingCourse)&&Number.isInteger(pendingTopic);
const sourceRegistry=window.MAcademyObjectives?.records||[];
function pendingRecord(){
 if(!pendingAllowed||selected.course!==pendingCourse||selected.row!==pendingTopic)return null;
 return sourceRegistry.find(r=>r.code===pendingCode&&Number(r.grade)===Number(selected.grade)&&r.subject===selected.subject&&(Number(r.grade)<10||r.profile===selected.profile))||null;
}

function showPending(){
 const item=pendingRecord();
 const proposal=$("objectiveProposal"),actions=$("objectiveActions");
 proposal.hidden=!item;actions.hidden=!item;
 if(item)proposal.textContent="Код "+item.code+" · "+item.summary+". Источник: "+item.sourceUrl+". Статус: "+item.status+". Сверьте действующую редакцию и КТП перед подтверждением; автоматически код не сохраняется.";

}

let activity=null;
const format=n=>Number.isFinite(n)?Number(n.toFixed(3)).toLocaleString("ru-RU"):"—";
function status(t){$("status").textContent=t}
function save(){
 try{records[key()]={values:{...values},hypothesis:$("hypothesis").value.slice(0,1200),conclusion:$("conclusion").value.slice(0,1800),learningObjective:$("learningObjective").value.slice(0,500),objectiveMeta:records[key()]?.objectiveMeta?.code===$("learningObjective").value.trim()?records[key()].objectiveMeta:null,inquiryProgress:records[key()]?.inquiryProgress||{a:false,b:false,c:false},observations:(records[key()]?.observations||[]).slice(-25)};localStorage.setItem(STORE,JSON.stringify(records))}
 catch{status("Не удалось сохранить данные. Экспортируйте отчёт TXT.")}
}
function load(){
 const d=advanced.parameters(selected),saved=records[key()]||{};
 values={a:Number.isFinite(Number(saved.values?.a))?Number(saved.values.a):d[3],b:Number.isFinite(Number(saved.values?.b))?Number(saved.values.b):d[8]};
 values.a=Math.min(d[2],Math.max(d[1],values.a));
 values.b=Math.min(d[7],Math.max(d[6],values.b));
 $("hypothesis").value=String(saved.hypothesis||"").slice(0,1200);
 $("conclusion").value=String(saved.conclusion||"").slice(0,1800);
 $("learningObjective").value=String(saved.learningObjective||"").slice(0,500);
 const p=$("params");p.replaceChildren();
 for(const [index,k] of [[0,"a"],[5,"b"]]){
  const block=document.createElement("div");block.className="slider";const label=document.createElement("label"),name=document.createElement("span"),val=document.createElement("strong");
  name.textContent=d[index];val.textContent=format(values[k]);label.append(name,val);
  const slider=document.createElement("input");slider.type="range";slider.min=d[index+1];slider.max=d[index+2];slider.step=d[index+4];slider.value=values[k];slider.setAttribute("aria-label",d[index]);
  slider.addEventListener("input",()=>{values[k]=Number(slider.value);val.textContent=format(values[k]);const old=records[key()];if(old?.inquiryProgress)old.inquiryProgress.c=false;draw();save()});
  block.append(label,slider);p.append(block)
 }
 $("badge").textContent=selected.grade+" класс · "+selected.subjectLabel;
 $("topicTitle").textContent=selected.topic;
 $("modelTitle").textContent="Раздел модели: "+selected.focus+(selected.profile?" · "+selected.profile.toUpperCase():"");
 const scope=$("scopeNote");scope.classList.toggle("limited",!!selected.limited);
 scope.textContent=selected.limited?"Иллюстрация частного случая. "+selected.reviewNote:"Интерактивная тематическая модель. Проверяйте отдельные выводы на разных параметрах и отличайте наблюдение от математического доказательства.";
 $("question").textContent=selected.question+" "+selected.challenge;
 $("taskLink").href="./tasks.html?"+new URLSearchParams({topic:selected.topic,grade:String(selected.grade),subject:selected.subject});
 $("researchLink").href="./research-builder.html?"+new URLSearchParams({topic:selected.topic,grade:String(selected.grade),subject:selected.subject});
 $("printWorksheet").href="./math-lab-print.html?"+new URLSearchParams({course:String(selected.course),topic:String(selected.row)});
 $("objectiveLookup").href="./learning-objectives.html?"+new URLSearchParams({grade:String(selected.grade),subject:selected.subject,...(selected.profile?{profile:selected.profile}:{}),course:String(selected.course),row:String(selected.row)});
 showPending();
 history.replaceState(null,"","?"+new URLSearchParams({grade:String(selected.grade),course:String(selected.course),topic:String(selected.row),...(pendingRecord()?{objective:pendingCode}:{})}));
 renderObservations();draw()
}
function questionFor(t){
 const n=t.topic.toLowerCase();
 if(/производн|интеграл/.test(n))return "Измените границы или точку и объясните, что показывает вычисленная величина.";
 if(/тригонометр/.test(n))return "Как изменяются координаты на единичной окружности при повороте?";
 if(/прогресси|последовательност/.test(n))return "Как изменяются члены и сумма при изменении первого члена и разности?";
 if(/дроб|процент/.test(n))return "Как изменяется доля целого при изменении числителя и знаменателя?";
 if(/вероятност|статист/.test(n))return "Как доля успехов связана с количеством опытов?";
 if(/геометр|угл|треугольн|фигур|окружност/.test(n))return "Какие свойства фигуры сохраняются при изменении угла и масштаба?";
 return "Измените оба параметра. Какие закономерности вы наблюдаете? Сформулируйте гипотезу и проверьте её на трёх наборах.";
}
function sequenceExperiment(){
 const panel=$("sequenceStudy"),kind=selected.mode;
 const active=kind==="arithSeq"||kind==="geomSeq";
 panel.hidden=!active;
 if(!active)return null;
 const a=values.a,b=values.b,geometric=kind==="geomSeq",rows=$("sequenceRows");
 rows.replaceChildren();
 let sum=0;
 for(let n=1;n<=8;n++){
  const term=geometric?a*b**(n-1):a+(n-1)*b;sum+=term;
  const tr=document.createElement("tr");
  for(const value of [String(n),format(term),format(sum)]){const td=document.createElement("td");td.textContent=value;tr.append(td)}
  rows.append(tr);
 }
 $("sequenceStudyHint").textContent=geometric?
  "Геометрическая прогрессия: bₙ=b₁·qⁿ⁻¹. Если q=1, то Sₙ=n·b₁; в остальных случаях Sₙ=b₁(1−qⁿ)/(1−q).":
  "Арифметическая прогрессия: aₙ=a₁+(n−1)d; Sₙ=n(2a₁+(n−1)d)/2.";
 const n=9; // test a term not displayed in the 1–8 table
 return {n,answer:geometric?a*b**(n-1):a+(n-1)*b,kind};
}
function renderInquiry(){
 activity=inquiry.build(selected,values,advanced);
 $("inquiryA").textContent=activity.stageA;
 $("inquiryB").textContent=activity.stageB;
 $("inquiryC").textContent=activity.stageC;
 $("inquiryNote").textContent=activity.note;
 $("inquiryAnswerRow").hidden=!activity.auto;
 $("inquiryMarkCWritten").hidden=activity.auto;
 $("inquiryAnswer").value="";
 $("inquiryFeedback").textContent=activity.auto?"Ответ вычисляется для нового набора параметров, не показанного на графике.":"Запишите прогноз и обоснование в поле «Вывод».";
 const p=records[key()]?.inquiryProgress||{};
 $("inquiryProgress").textContent=["a","b","c"].filter(k=>p[k]).length+" из 3 этапов отмечено. Оценивание не является школьной отметкой.";
 $("inquiryMarkA").textContent=p.a?"✓ A выполнено":"A выполнено";
 $("inquiryMarkB").textContent=p.b?"✓ B выполнено":"B выполнено";
}
function draw(){
 const result=advanced.render(selected,values);
 const sequence=sequenceExperiment();
 renderInquiry();
 const numeric=sequence?null:result.metrics.find(([name,value])=>Number.isFinite(Number(String(value).replace(",", "."))));
 window.__mathLabQuickAnswer=sequence?sequence.answer:numeric?Number(String(numeric[1]).replace(",", ".")):null;
 $("quickQuestion").textContent=sequence?"Вычислите "+(sequence.kind==="geomSeq"?"b":"a")+"₉ по общей формуле, используя текущие параметры. В таблице показаны только первые восемь членов.":numeric?"По теме «"+selected.topic+"» вычислите показатель «"+numeric[0]+"» при текущих параметрах. Ответ можно округлить до тысячных.": "По теме «"+selected.topic+"» объясните полученный результат через гипотезу и наблюдения.";
 $("quickAnswer").value="";$("quickFeedback").textContent=sequence?"Вычислите девятый член самостоятельно и введите число. Допускается округление до тысячных.":numeric?"Введите число и проверьте себя."+(selected.limited?" Это проверка частного примера, а не всей темы.":""):"Для этого вопроса требуется письменное объяснение.";
 $("model").innerHTML=result.svg;
 $("formula").textContent=result.formula;
 $("metrics").replaceChildren();
 for(const [label,value] of result.metrics){
  const box=document.createElement("div");box.className="metric";const small=document.createElement("small"),strong=document.createElement("strong");
  small.textContent=label;strong.textContent=value;box.append(small,strong);$("metrics").append(box)
 }
 $("modelNote").textContent=result.note||"Изменяйте параметры, чтобы увидеть, как меняется математическая модель.";
}
function renderObservations(){
 const el=$("observations"),list=Array.isArray(records[key()]?.observations)?records[key()].observations:[];
 el.replaceChildren();
 if(!list.length){const p=document.createElement("p");p.className="hint";p.textContent="Пока нет наблюдений. Измените параметры и добавьте первый опыт.";el.append(p);return}
 list.forEach((v,i)=>{const row=document.createElement("div");row.className="observation";row.textContent=(i+1)+". "+String(v).slice(0,450);el.append(row)})
}
function renderCatalog(){
 const q=$("search").value.trim().toLowerCase(),family=$("family").value,subject=$("subject").value;
 const list=all.filter(t=>(!grade||String(t.grade)===grade)&&(!subject||t.subject===subject)&&(!family||t.mode===family)&&(!q||t.topic.toLowerCase().includes(q)));
 $("topics").replaceChildren();
 $("count").textContent="Показано "+list.length+" из "+all.length+" тем каталога";
 for(const item of list){
  const b=document.createElement("button");b.type="button";b.className="topic"+(item.course===selected.course&&item.row===selected.row?" selected":"");
  const strong=document.createElement("strong"),meta=document.createElement("small");strong.textContent=item.topic;
  meta.textContent=item.grade+" кл. · "+item.subjectLabel+" · "+item.focus+(item.limited?" · Частный пример":"");b.append(strong,meta);
  b.addEventListener("click",()=>{selected=item;load();renderCatalog();window.scrollTo({top:0,behavior:"smooth"})});
  $("topics").append(b)
 }
}
function markGrades(){
 $("grades").replaceChildren();
 for(const v of ["","5","6","7","8","9","10","11"]){
  const b=document.createElement("button");b.type="button";b.className="grade"+(grade===v?" active":"");b.textContent=v||"Все";b.setAttribute("aria-pressed",String(grade===v));
  b.addEventListener("click",()=>{grade=v;markGrades();renderCatalog()});$("grades").append(b)
 }
}
for(const mode of [...new Set(all.map(t=>t.mode))].sort()){const sample=all.find(t=>t.mode===mode),op=document.createElement("option");op.value=mode;op.textContent=sample.focus;$("family").append(op)}
$("statTopics").textContent=all.length+" тем каталога";
 $("modelTypes").textContent=new Set(all.map(t=>t.mode)).size+" типов экспериментов";
for(const id of ["search","subject","family"])$(id).addEventListener("input",renderCatalog);
for(const id of ["hypothesis","conclusion","learningObjective"])$(id).addEventListener("input",()=>{
 if(id==="hypothesis"&&!$("hypothesis").value.trim()&&records[key()]?.inquiryProgress){records[key()].inquiryProgress={a:false,b:false,c:false}}
 if(id==="conclusion"&&records[key()]?.inquiryProgress){records[key()].inquiryProgress.c=false}
 save();renderInquiry();
});
for(const [id,k] of [["inquiryMarkA","a"],["inquiryMarkB","b"]])$(id).addEventListener("click",()=>{
 const state=records[key()]?.inquiryProgress||{a:false,b:false,c:false};
 if(k==="a"&&!$("hypothesis").value.trim()){status("Для этапа A сначала сформулируйте гипотезу.");return}
 if(k==="b"){
  if(!state.a){status("Сначала завершите этап A.");return}
  const sample=records[key()]?.observations||[];
  const unique=new Set(sample.map(x=>String(x).split(";").slice(0,2).join(";")));
  if(unique.size<2){status("Для этапа B сохраните минимум два опыта с разными параметрами.");return}
 }
 state[k]=!state[k];
 if(!state[k]){state.b=false;state.c=false}
 records[key()]={...(records[key()]||{}),inquiryProgress:state};
 save();renderInquiry();
});
$("inquiryCheck").addEventListener("click",()=>{
 const prior=records[key()]?.inquiryProgress||{};
 if(!prior.a||!prior.b){$("inquiryFeedback").textContent="Завершите этапы A и B перед проверкой C.";return}
 const result=inquiry.check(activity,$("inquiryAnswer").value);
 $("inquiryFeedback").textContent=result.message;
 if(result.ok){
  const state=records[key()]?.inquiryProgress||{a:false,b:false,c:false};
  state.c=true;records[key()]={...(records[key()]||{}),inquiryProgress:state};save();
  $("inquiryProgress").textContent=["a","b","c"].filter(k=>state[k]).length+" из 3 этапов отмечено. Оценивание не является школьной отметкой.";
 }
});
$("inquiryMarkCWritten").addEventListener("click",()=>{
 if(activity?.auto)return;
 const p=records[key()]?.inquiryProgress||{};
 if(!p.a||!p.b){status("Сначала завершите этапы A и B.");return}
 if($("conclusion").value.trim().length<30){status("Для этапа C запишите обоснованный вывод не короче 30 символов.");return}
 const state={...p,c:true};records[key()]={...(records[key()]||{}),inquiryProgress:state};
 save();renderInquiry();status("Письменный вывод сохранён. Учитель проверяет математическое обоснование отдельно.");
});
function clearPendingUrl(){
 const params=new URLSearchParams(location.search);params.delete("objective");
 history.replaceState(null,"","?"+params.toString());
 $("objectiveProposal").hidden=true;$("objectiveActions").hidden=true;
}
$("acceptObjective").addEventListener("click",()=>{
 const item=pendingRecord();if(!item)return;
 $("learningObjective").value=item.code;save();
 records[key()].objectiveMeta={code:item.code,summary:item.summary,sourceUrl:item.sourceUrl,status:item.status,profile:item.profile||""};
 try{localStorage.setItem(STORE,JSON.stringify(records))}catch{status("Не удалось сохранить источник цели; скачайте отчёт.")}
 clearPendingUrl();status("Цель выбрана и источник записан. Сверьте код и полную формулировку по действующей учебной программе.");
});
$("dismissObjective").addEventListener("click",()=>{clearPendingUrl();status("Выбор цели отменён.")});
$("quickCheck").addEventListener("click",()=>{
 const answer=window.__mathLabQuickAnswer;
 if(answer===null||!Number.isFinite(answer)){ $("quickFeedback").textContent="Сформулируйте математическое объяснение в поле «Вывод».";return }
 const raw=$("quickAnswer").value.trim().replace(/\s+/g,"").replace(",",".");
 if(!raw||!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)){ $("quickFeedback").textContent="Введите числовой ответ, например 3,5.";return }
 const v=Number(raw),correct=Math.abs(v-answer)<=Math.max(.005,Math.abs(answer)*.0001);
 $("quickFeedback").textContent=correct?"✓ Верно. Сравните результат с другим набором параметров.":"Пока неверно. Проверьте формулу и попробуйте ещё раз.";
});
$("capture").addEventListener("click",()=>{
 const model=advanced.render(selected,values),item="a="+format(values.a)+"; b="+format(values.b)+"; "+model.formula+"; "+model.metrics.map(x=>x.join(": ")).join("; ");
 const entry=records[key()]||{};entry.observations=[...(entry.observations||[]),item].slice(-25);records[key()]=entry;save();renderObservations();status("Наблюдение добавлено.")
});
$("clear").addEventListener("click",()=>{if(!confirm("Очистить наблюдения этой темы?"))return;const entry=records[key()]||{};entry.observations=[];if(entry.inquiryProgress){entry.inquiryProgress.b=false;entry.inquiryProgress.c=false}records[key()]=entry;save();renderObservations();renderInquiry()});
$("reset").addEventListener("click",()=>{const d=advanced.parameters(selected);values={a:d[3],b:d[8]};if(records[key()]?.inquiryProgress)records[key()].inquiryProgress.c=false;save();load()});
$("download").addEventListener("click",()=>{
 const data=records[key()]||{},report=["M-ACADEMY · MATHEMATICS LAB",selected.grade+" класс · "+selected.subjectLabel,"Тема: "+selected.topic,"Тематическая модель: "+selected.focus,"Статус: "+selected.kind,"Цель обучения из КТП: "+(data.learningObjective||"Не указана учителем"),"Источник выбранной цели: "+(data.objectiveMeta?.sourceUrl||"Не зафиксирован"),"Статус проверки: "+(data.objectiveMeta?.status||"Учитель вводил цель вручную / не указана"),"Формулировка из справочника: "+(data.objectiveMeta?.summary||"Не указана"),"","Гипотеза:",data.hypothesis||"Не записана","","Задание A — Наблюдение:",activity?.stageA||"Не сформировано","Задание B — Сравнение:",activity?.stageB||"Не сформировано","Задание C — Прогноз:",activity?.stageC||"Не сформировано","","Наблюдения ("+(data.observations||[]).length+"):",...(data.observations||[]).map((v,i)=>(i+1)+". "+v),"","Вывод:",data.conclusion||"Не записан","Этапы A/B/C: "+JSON.stringify(data.inquiryProgress||{}),"Тип проверки C: "+(activity?.auto?"Числовая модель":"Письменное обоснование"),"","Исследовательский вопрос: "+selected.question,"Методическое ограничение: "+(selected.reviewNote||"Модель иллюстрирует свойства, но не заменяет доказательство."),"Эксперимент: "+selected.challenge,"","Математическая иллюстрация не заменяет строгое доказательство."].join("\r\n");
 const blob=new Blob(["\uFEFF"+report],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="M-academy-Math-Lab-"+selected.grade+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
});
markGrades();load();renderCatalog();
})();