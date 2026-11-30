/* KSP inline template chooser: explicit navigation, no modification of stored plans. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const catalog=window.MAcademyKspContent,select=$("kspQuickTopic"),button=$("kspQuickOpen"),message=$("kspQuickNote");
if(!catalog||typeof catalog.list!=="function"||!select||!button)return;
const data=catalog.list();
const labels={ru:{title:"Быстрый выбор темы",default:"Выберите шаблон КСП",button:"Открыть выбранную тему",notice:"После открытия нажмите «Наполнить КСП по теме». Цели обучения и дату следует сверить с КТП.",confirm:"Перейти к другой теме? Несохранённые изменения текущего КСП могут быть потеряны.",empty:"Выберите тему из списка."},kk:{title:"Тақырыпты жылдам таңдау",default:"ҚМЖ үлгісін таңдаңыз",button:"Таңдалған тақырыпты ашу",notice:"Ашылған соң «Тақырып бойынша ҚМЖ толтыру» батырмасын басыңыз. Оқу мақсаттары мен күнді КТЖ бойынша тексеріңіз. Үлгілер орыс тілінде.",confirm:"Басқа тақырыпқа өтесіз бе? Сақталмаған өзгерістер жоғалуы мүмкін.",empty:"Тақырыпты таңдаңыз."}};
function language(){return document.documentElement.lang==="kk"?"kk":"ru"}
function render(){
 const l=language(),t=labels[l],current=select.value;
 $("kspQuickTitle").textContent=t.title;button.textContent=t.button;message.textContent=t.notice;
 select.replaceChildren();const opt=document.createElement("option");opt.value="";opt.textContent=t.default;select.append(opt);
 for(const item of data){const o=document.createElement("option");o.value=item.id;o.textContent=item.grade+" · "+item.title;select.append(o)}
 if(data.some(x=>x.id===current))select.value=current;
}
button.addEventListener("click",()=>{
 const item=data.find(x=>x.id===select.value),l=language();
 if(!item){message.textContent=labels[l].empty;select.focus();return}
 if(!confirm(labels[l].confirm))return;
 const params=new URLSearchParams({grade:String(item.grade),subject:item.subject,topic:item.title,from:"ksp-template-picker"});
 location.href="./ksp.html?"+params.toString();
});
const q=new URLSearchParams(location.search),topic=q.get("topic");const chosen=data.find(x=>x.title===topic);
render();if(chosen)select.value=chosen.id;
$("langBtn")?.addEventListener("click",()=>queueMicrotask(render));
})();
