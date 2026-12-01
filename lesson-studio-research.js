/* Inquiry worksheet for M-academy Lesson Studio, local-only. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const STORE="m-academy-lesson-research-v1";
const names={pythagoras:"Теорема Пифагора",congruence:"Равенство треугольников по двум сторонам и углу между ними",similarity:"Подобие по двум пропорциональным сторонам и углу между ними",parallel:"Углы при параллельных прямых"};
const config={
 pythagoras:{question:"Как изменяется квадрат гипотенузы при изменении катетов прямоугольного треугольника?",hint:"Сравните a²+b² и c² при разных катетах. Сформулируйте гипотезу."},
 congruence:{question:"Можно ли изменить третий угол или третью сторону, сохранив две стороны и угол между ними?",hint:"Наблюдайте два треугольника при одинаковых параметрах. Объясните, почему они равны."},
 similarity:{question:"Как связаны коэффициент подобия, длины соответствующих сторон и площади?",hint:"Измените коэффициент k не менее трёх раз. Сравните отношения соответствующих сторон и площадей."},
 parallel:{question:"Что происходит с соответствующими углами при изменении наклона секущей?",hint:"Сравните два соответствующих угла при трёх разных наклонах секущей."}
};
const params=new URLSearchParams(location.search),plan=params.get("plan")||"",row=/^\d{1,3}$/.test(params.get("row")||"")?params.get("row"):"";
const lessonKey=plan&&row?"ktp-row::"+encodeURIComponent(plan)+"::"+row:"standalone";
const read=()=>{try{const v=JSON.parse(localStorage.getItem(STORE)||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}catch{return {}}};
const empty=()=>({hypothesis:"",conclusion:"",observations:[],savedAt:null});
let kind=$("theoremType").value;
let all=read(),work=load(kind);
function key(type){return lessonKey+"::"+type}
function load(type){
 const v=all[key(type)];if(!v||typeof v!=="object"||Array.isArray(v))return empty();
 return {hypothesis:String(v.hypothesis||"").slice(0,1500),conclusion:String(v.conclusion||"").slice(0,2200),observations:Array.isArray(v.observations)?v.observations.slice(0,30):[],savedAt:v.savedAt||null};
}
function captureFields(){work.hypothesis=$("researchHypothesis").value.slice(0,1500);work.conclusion=$("researchConclusion").value.slice(0,2200)}
function persist(){
 captureFields();
 try{all[key(kind)]={...work,savedAt:new Date().toISOString()};localStorage.setItem(STORE,JSON.stringify(all));status("✓ Исследование сохранено на этом устройстве");return true}
 catch{status("Не удалось сохранить в браузере. Скачайте рабочий лист TXT.");return false}
}
function status(message){$("researchStatus").textContent=message}
function number(n){return Number(n.toFixed(3)).toLocaleString("ru-RU",{maximumFractionDigits:3})}
function sample(){
 const a=Number($("theoremA").value),b=Number($("theoremB").value);
 if(!Number.isFinite(a)||!Number.isFinite(b))return null;
 if(kind==="pythagoras"){
  const c=Math.hypot(a,b);return {a,b,summary:"a = "+number(a)+"; b = "+number(b)+"; c = "+number(c)+"; a² + b² = "+number(a*a+b*b)+"; c² = "+number(c*c)};
 }
 if(kind==="congruence")return {a,b,summary:"Стороны двух треугольников: "+number(a)+" и "+number(b)+"; угол между ними 60°. Данные обоих треугольников совпадают."};
 if(kind==="similarity")return {a,b,summary:"Исходная сторона = "+number(a)+"; k = "+number(b)+"; образ стороны = "+number(a*b)+"; отношение площадей = "+number(b*b)};
 return {a,b,summary:"Угол секущей α = "+number(a)+"°; соответствующий β = "+number(a)+"°; смежный = "+number(180-a)+"°; сдвиг = "+number(b)};
}
function observationToken(s){return kind==="similarity"?String(s.b):String(s.a)+"|"+String(s.b)}
function distinctCount(){
 return new Set(work.observations.filter(v=>v&&Number.isFinite(v.a)&&Number.isFinite(v.b)).map(observationToken)).size;
}
function drawObservations(){
 const holder=$("researchObservations");holder.replaceChildren();
 for(const [i,item] of work.observations.entries()){
  const el=document.createElement("div");el.className="research-row";
  const label=document.createElement("strong");label.textContent="Наблюдение "+(i+1);
  const txt=document.createElement("span");txt.textContent=String(item.summary||"");
  el.append(label,txt);holder.append(el);
 }
 const count=distinctCount();
 status("Наблюдений: "+work.observations.length+"; различных наборов параметров: "+count+". "+(count<3?"Для исследования нужны как минимум три разных набора.":"Теперь сформулируйте обоснованный вывод."));
}
function show(){
 const text=config[kind];$("researchPrompt").textContent=text.question+" "+text.hint;
 $("researchHypothesis").value=work.hypothesis;$("researchConclusion").value=work.conclusion;
 $("researchRubricText").textContent="1 балл — проверяемая гипотеза; 1 балл — не менее трёх наблюдений с разными параметрами; 1 балл — сравнение вычислений; 1 балл — математически обоснованный вывод. Баллы выставляет учитель, автоматически оценка не ставится.";
 drawObservations();
}
function changeKind(){
 captureFields();all[key(kind)]=work;
 kind=$("theoremType").value;work=load(kind);show();
}
function record(){
 captureFields();const row=sample();if(!row)return status("Задайте корректные параметры эксперимента.");
 if(work.observations.some(v=>observationToken(v)===observationToken(row)))return status("Такой набор параметров уже записан. Измените значения и повторите.");
 if(work.observations.length>=30)return status("Достигнут предел 30 наблюдений.");
 work.observations.push(row);drawObservations();persist();
}
function saveTxt(){
 captureFields();
 const data=[ "M-ACADEMY · ИССЛЕДОВАТЕЛЬСКИЙ РАБОЧИЙ ЛИСТ",
 "Тема: "+names[kind],"Вопрос: "+config[kind].question,
 "","Гипотеза:",work.hypothesis||"Не заполнено",
 "","Результаты наблюдений:",...work.observations.map((v,i)=>(i+1)+". "+v.summary),
 "","Количество разных опытов: "+distinctCount(),"","Вывод:",work.conclusion||"Не заполнено",
 "","КРИТЕРИИ (4 балла)","1. Гипотеза — 1 балл","2. Три различных наблюдения — 1 балл","3. Сопоставление вычислений — 1 балл","4. Математический вывод — 1 балл",
 "","Примечание: вычислительные наблюдения не заменяют строгое доказательство."
 ].join("\r\n");
 const blob=new Blob(["\uFEFF"+data],{type:"text/plain;charset=utf-8"});
 const uri=URL.createObjectURL(blob),a=document.createElement("a");a.href=uri;a.download="M-academy-investigation-"+kind+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),1500);
}
$("theoremType").addEventListener("change",changeKind);
$("researchCapture").addEventListener("click",record);
$("researchRemoveLast").addEventListener("click",()=>{if(work.observations.length){work.observations.pop();drawObservations();persist()}});
$("researchSave").addEventListener("click",persist);
$("researchExport").addEventListener("click",saveTxt);
$("researchReset").addEventListener("click",()=>{
 if(!confirm("Начать новое исследование? Текущие записи для этой теоремы будут удалены."))return;
 work=empty();all[key(kind)]=work;show();persist();
});
show();
})();