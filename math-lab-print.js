(function(){"use strict";
const $=id=>document.getElementById(id),qs=new URLSearchParams(location.search);
const catalog=window.MAcademyCurriculum||[],courseRaw=qs.get("course"),topicRaw=qs.get("topic");
const isIndex=x=>/^(0|[1-9]\d{0,3})$/.test(x||"");
const course=isIndex(courseRaw)?Number(courseRaw):-1,row=isIndex(topicRaw)?Number(topicRaw):-1;
const program=catalog[course],title=program?.topics?.[row];
if(!title){
 $("topicTitle").textContent="Тема не найдена";
 $("classMeta").textContent="Проверьте ссылку на рабочий лист";
 for(const id of ["taskA","taskB","taskC"])$(id).textContent="Откройте Math Lab и выберите тему.";
 $("print").disabled=true;return;
}
const topic=window.MAcademyLabTopics.create(program,title,course,row),parameters=window.MAcademyLabSpecial.parameters(topic);
let saved={};
try{const raw=JSON.parse(localStorage.getItem("m-academy-math-lab-explorer-v1")||"{}");saved=raw?.[course+":"+row]||{}}catch{}
const a=Number(saved.values?.a),b=Number(saved.values?.b);
const values={a:Number.isFinite(a)?Math.min(parameters[2],Math.max(parameters[1],a)):parameters[3],b:Number.isFinite(b)?Math.min(parameters[7],Math.max(parameters[6],b)):parameters[8]};
const activity=window.MAcademyInquiry.build(topic,values,window.MAcademyLabSpecial);
$("topicTitle").textContent=topic.topic;
$("classMeta").textContent=topic.grade+" класс · "+program.subjectRu+(program.profile?" · "+String(program.profile).toUpperCase():"");
$("objective").textContent=String(saved.learningObjective||"Не указана. Учитель заполняет по действующему КТП.").slice(0,500);
$("objectiveStatus").textContent=saved.objectiveMeta?.status?"Статус источника: "+saved.objectiveMeta.status:"Актуальность цели обучения не подтверждена автоматически.";
$("scope").textContent=activity.note;
$("taskA").textContent=activity.stageA;
$("taskB").textContent=activity.stageB;
$("taskC").textContent=activity.stageC;
$("hypothesis").textContent=String(saved.hypothesis||"").slice(0,1200);
$("conclusion").textContent=String(saved.conclusion||"").slice(0,1800);
const lines=Array.isArray(saved.observations)?saved.observations.slice(0,8):[];
const body=$("observations");
for(let i=0;i<Math.max(3,lines.length);i++){
 const tr=document.createElement("tr"),raw=String(lines[i]||"");
 const fields=raw.split(";"),aValue=fields[0]?.trim().replace(/^a=/,"")||"",bValue=fields[1]?.trim().replace(/^b=/,"")||"",details=fields.slice(2).join(";").trim();
 for(const value of [String(i+1),aValue,bValue,details]){
  const td=document.createElement("td");td.textContent=value.slice(0,380);tr.append(td)
 }
 body.append(tr);
}
const state=saved.inquiryProgress||{};
for(const [key,id] of [["a","progressA"],["b","progressB"],["c","progressC"]])$(id).textContent=state[key]?"Отмечен":"Не отмечен";
const back=new URLSearchParams({grade:String(topic.grade),course:String(course),topic:String(row)});
$("back").href="./math-lab.html?"+back;
$("print").addEventListener("click",()=>window.print());
})();