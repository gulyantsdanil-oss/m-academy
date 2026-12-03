/* Math Lab inquiry activities: one three-stage research workflow for each catalog topic.
 * Shared activity templates do not imply independent mathematical engines or official curricula. */
(function(){
"use strict";
const number=x=>{
 const v=Number(String(x).replace(/\s/g,"").replace(",","."));
 return String(x).trim()!==""&&Number.isFinite(v)?v:null;
};
const fmt=n=>Number.isFinite(n)?Number(n.toFixed(3)).toLocaleString("ru-RU"):"—";
function build(topic,values,special){
 const config=special.parameters(topic);
 const current=special.render(topic,values);
 const changed={...values};
 const step=Number(config[5])||1,min=Number(config[2]),max=Number(config[3]);
 let candidate=values.a+step;
 if(candidate>max+1e-9)candidate=values.a-step;
 if(candidate>=min-1e-9&&candidate<=max+1e-9&&Math.abs(candidate-values.a)>1e-9)changed.a=Number(candidate.toFixed(7));
 else {
  const secondStep=Number(config[10])||1;
  const lower=Number(config[7]),upper=Number(config[8]);
  candidate=values.b+secondStep;
  if(candidate>upper+1e-9)candidate=values.b-secondStep;
  if(candidate>=lower-1e-9&&candidate<=upper+1e-9&&Math.abs(candidate-values.b)>1e-9)changed.b=Number(candidate.toFixed(7));
 }
 const future=special.render(topic,changed);
 const currentMap=new Map((current.metrics||[]).map(([label,value])=>[String(label),number(value)]));
 const candidates=(future.metrics||[]).map(([label,value])=>({
  label:String(label),target:number(value),baseline:currentMap.get(String(label))
 })).filter(x=>x.target!==null&&Number.isFinite(x.target)&&Math.abs(x.target)<1e8&&x.baseline!==null&&Number.isFinite(x.baseline)
 && !/^(a|b|n|q|x₀|от|до|основание|сдвиг|радиус|угол|число объектов|первый)/i.test(x.label));
 const chosen=candidates.find(x=>Math.abs(x.target-x.baseline)>1e-7)||candidates[0]||null;
 const independent=changed.a!==values.a||changed.b!==values.b;
 const auto=independent&&!!chosen;
 return {
  id:String(topic.id),
  stageA:"Изучите модель «"+topic.focus+"» по теме «"+topic.topic+"». Запишите, что обозначают параметры и какая закономерность наблюдается.",
  stageB:"Измените один параметр, добавьте не менее двух наблюдений и сравните результаты. Объясните, почему они отличаются. "+topic.question,
  stageC:auto?"Не изменяя ползунки, рассчитайте «"+chosen.label+"» для нового набора: a = "+fmt(changed.a)+", b = "+fmt(changed.b)+". Укажите числовой ответ (до тысячных).":
   "Предложите новый набор допустимых параметров, предскажите результат и обоснуйте его. Автоматическая проверка для этой модели недоступна.",
  auto,answer:auto?chosen.target:null,
  note:topic.limited?"Модель иллюстрирует частный случай; выводы нельзя переносить на всю тему без доказательства.":"Проверьте гипотезу минимум на трёх опытах и отделяйте наблюдение от доказательства.",
  changed
 };
}
function check(activity,raw){
 if(!activity?.auto)return {ok:false,message:"Для этой задачи требуется письменное обоснование; автоматическая оценка не предусмотрена."};
 const n=number(raw);
 if(n===null)return {ok:false,message:"Введите конечное число, используя точку или запятую."};
 const tolerance=Math.max(.005,Math.abs(activity.answer)*.0001);
 const ok=Math.abs(n-activity.answer)<=tolerance;
 return {ok,message:ok?"Верно: расчёт совпадает с моделью. Сравните с наблюдениями.":"Результат не совпадает. Перепроверьте вычисления и единицы измерения."};
}
window.MAcademyInquiry={build,check};
})();
