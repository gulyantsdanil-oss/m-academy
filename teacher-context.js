/* M-academy teacher context bridge: descriptive selection only; no personal data, server, or automatic document saves. */
(function(){
"use strict";
const KEY="m-academy-teacher-selection-v1";
const allowed=["math","algebra","geometry","analysis"];
const trim=(v,n)=>String(v??"").trim().slice(0,n);
function clean(value){
 if(!value||typeof value!=="object")return null;
 const grade=trim(value.grade,3),subject=trim(value.subject,25),topic=trim(value.topic,250),profile=trim(value.profile,20);
 const ci=Number(value.courseIndex),ti=Number(value.topicIndex);
 if(!/^(?:[5-9]|10|11)$/.test(grade)||!allowed.includes(subject)||!topic)return null;
 const id=Number.isInteger(ci)&&ci>=0&&ci<100&&Number.isInteger(ti)&&ti>=0&&ti<300?ci+":"+ti:null;
 return {id,courseIndex:id===null?null:ci,topicIndex:id===null?null:ti,grade,subject,profile,topic,updatedAt:trim(value.updatedAt,35)||new Date().toISOString()};
}
function read(){try{return clean(JSON.parse(localStorage.getItem(KEY)||"null"))}catch{return null}}
function write(value){const normalized=clean(value);if(!normalized)return false;try{localStorage.setItem(KEY,JSON.stringify(normalized));return true}catch{return false}}
function fromQuery(){
 const params=new URLSearchParams(location.search);
 const ci=params.get("maCourse"),ti=params.get("maTopic");
 if(ci!==null&&ti!==null&&/^\d{1,2}$/.test(ci)&&/^\d{1,3}$/.test(ti)){
  const course=window.MAcademyCurriculum?.[Number(ci)],topic=course?.topics?.[Number(ti)];
  if(course&&topic){
   const expected=params.get("topic");
   if(expected&&expected!==topic)return null;
   return clean({grade:course.grade,subject:course.subject,profile:course.profile||"",topic,courseIndex:Number(ci),topicIndex:Number(ti)});
  }
 }
 const grade=params.get("grade"),subject=params.get("subject"),topic=params.get("topic");
 if(grade&&subject&&topic)return clean({grade,subject,topic,profile:params.get("profile")||""});
 return null;
}
const from=fromQuery();
if(from)write(from);
function toQuery(context){const p=new URLSearchParams();p.set("grade",context.grade);p.set("subject",context.subject);p.set("topic",context.topic);if(context.profile)p.set("profile",context.profile);if(context.id!==null){p.set("maCourse",context.courseIndex);p.set("maTopic",context.topicIndex)}return p}
function prefillKtp(){
 if(!/\/ktp-import\.html$/.test(location.pathname))return;
 const c=fromQuery();if(!c)return;
 const grade=document.getElementById("grade"),subject=document.getElementById("subject");
 if(grade){const found=[...grade.options].find(op=>op.value===c.grade||op.textContent.trim()===c.grade);if(found)grade.value=found.value}
 if(subject){const found=[...subject.options].find(op=>op.value===c.subject);if(found)subject.value=found.value}
}
function display(){
 if(!document.body||document.querySelector("[data-ma-teacher-context]"))return;
 const ctx=read();if(!ctx)return;
 const block=document.createElement("aside");block.setAttribute("data-ma-teacher-context","");block.setAttribute("aria-label","Выбранная тема");
 const title=document.createElement("strong");title.textContent="Выбранная тема";
 const description=document.createElement("span");description.textContent=ctx.grade+" класс · "+ctx.topic;
 const link=document.createElement("a");link.textContent="Маршрут учителя →";
 link.href="./teacher-route.html"+(ctx.id===null?"":"?maCourse="+ctx.courseIndex+"&maTopic="+ctx.topicIndex);
 block.append(title,description,link);
 Object.assign(block.style,{display:"flex",alignItems:"center",gap:"12px",flexWrap:"wrap",padding:"11px 16px",background:"#eeeafd",borderBottom:"1px solid #d9d0f7",color:"#312653",fontFamily:"Inter,system-ui,Arial,sans-serif",fontSize:"13px"});
 description.style.flex="1";description.style.minWidth="180px";description.style.overflowWrap="anywhere";
 link.style.color="#543aa9";link.style.fontWeight="750";
 const header=document.querySelector("header");if(header)header.insertAdjacentElement("afterend",block);else document.body.prepend(block);
}
window.MAcademyTeacherContext={KEY,read,write,clean,fromQuery,toQuery};
function initialize(){prefillKtp();display()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initialize,{once:true});else initialize();
})();