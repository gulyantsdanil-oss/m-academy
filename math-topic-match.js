/* Shared classifier for supported algorithmic mathematics exercises. */
(function(){
"use strict";
function match(topic,ids){
 const s=String(topic??"").toLowerCase().trim(),available=new Set(ids||[]);
 // Do not replace a targeted operation with the generic rational-numbers generator.
 if(/(?:умножени|делени|қосу|азайту|көбейту|бөлу).*(?:рациональн|рационал)|(?:рациональн|рационал).*(?:умножени|делени|көбейту|бөлу)/.test(s))return null;
 // Distinct trigonometrical inequalities need their own solver, not the equations generator.
 if(/тригонометрич.*неравен|тригонометриялық теңсіздік/.test(s))return null;

 if(available.has(s))return s;
 const patterns=[
  [/арифметическ.*прогресс|арифметикалық прогресс/,"progression"],
  [/квадратные корни|квадрат түбір/,"roots"],
  [/квадратные уравнения|квадрат теңдеу/,"quadratic"],
  [/рациональн.*числ|рационал сандар|рационал.*сан/,"rational"],
  [/процент|пайыз/,"percent"],
  [/линейн.*функц|сызықтық функция/,"linear"],
  [/тригонометрич.*уравнен|тригонометриялық теңдеу/,"trig"],
  [/обыкновенные дроби|жай бөлшек/,"fractions"],
  [/пропорци|пропорция/,"proportion"],
  [/свойства степеней|дәрежелердің қасиеттері/,"powers"],
  [/теорема пифагора|пифагор теоремасы/,"pythagoras"],
  [/геометрическая прогрессия|геометриялық прогрессия/,"geometric"],
  [/производная функции|туынды/,"derivative"],
  [/логарифм числа|логарифм/,"logarithm"]
 ];
 const found=patterns.find(([re])=>re.test(s));
 return found&&available.has(found[1])?found[1]:null;
}
window.MAcademyTopicMatch={match};
})();