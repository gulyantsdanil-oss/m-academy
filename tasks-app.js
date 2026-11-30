const $=id=>document.getElementById(id);
let lang="ru";try{lang=localStorage.getItem("m-academy-lang")==="kk"?"kk":"ru"}catch{}
const txt={ru:{heading:"Генератор математических заданий",intro:"Создание проверяемых вариантов с разными числовыми параметрами. Ответы ученика проверяются локально. Для учителя — ключи и решения.",notice:"Демонстрационная версия. Задания вычисляются в браузере и не собирают персональные данные. Учитель должен проверить соответствие задач учебным целям. Режимы ученика и учителя не являются защищёнными кабинетами.",subjectLabel:"Тема",levelLabel:"Уровень",quantityLabel:"Количество заданий",variantLabel:"Вариант",generate:"Создать вариант",showStudent:"Ученик · без ответов",showTeacher:"Учитель · с решениями",print:"Печать / PDF",export:"Скачать TXT",sendKsp:"Добавить в КСП →",worksheetTitle:"Рабочий лист",footerHelp:"Числовой ответ можно ввести через точку или запятую. Результаты не отправляются на сервер.",catalogLink:"Каталог 5–11",kspLink:"КСП №130",level:["Все уровни","A · Базовый","B · Средний","C · Повышенный"],topics:["9 класс · Арифметическая прогрессия","8 класс · Квадратные уравнения","6 класс · Рациональные числа","5 класс · Проценты","7 класс · Линейная функция","8 класс · Квадратные корни","10 класс · Тригонометрические уравнения","5 класс · Обыкновенные дроби","6 класс · Пропорция","7 класс · Свойства степеней","8 класс · Теорема Пифагора","9 класс · Геометрическая прогрессия","10 класс · Производная функции","11 класс · Логарифм числа"],answer:"Ответ",check:"Проверить",correct:"Верно!",incorrect:"Неверно. Попробуйте ещё раз.",invalid:"Введите число.",solution:"Решение для учителя",score:"Правильно решено",of:"из",variantWord:"вариант",teacher:"Ключи к заданиям",student:"Задания для учащихся",task:"Задание"},kk:{heading:"Математика тапсырмаларының генераторы",intro:"Сандық параметрлері өзгеретін тапсырмалар. Оқушы жауабы браузерде тексеріледі, мұғалімге жауап пен шешім беріледі.",notice:"Демонстрациялық нұсқа. Тапсырмалар браузерде есептеледі және жеке деректер жиналмайды. Мұғалім тапсырмалардың оқу мақсаттарына сәйкестігін тексеруі керек. Оқушы/мұғалім режимдері қорғалған кабинет емес.",subjectLabel:"Тақырып",levelLabel:"Деңгей",quantityLabel:"Тапсырма саны",variantLabel:"Нұсқа",generate:"Нұсқа құру",showStudent:"Оқушы · жауапсыз",showTeacher:"Мұғалім · шешіммен",print:"Басып шығару / PDF",export:"TXT жүктеу",sendKsp:"ҚМЖ-ға қосу →",worksheetTitle:"Жұмыс парағы",footerHelp:"Жауапты нүкте немесе үтірмен енгізуге болады. Нәтижелер серверге жіберілмейді.",catalogLink:"5–11 каталогы",kspLink:"№130 ҚМЖ",level:["Барлық деңгей","A · Базалық","B · Орта","C · Жоғары"],topics:["9-сынып · Арифметикалық прогрессия","8-сынып · Квадрат теңдеулер","6-сынып · Рационал сандар","5-сынып · Пайыздар","7-сынып · Сызықтық функция","8-сынып · Квадрат түбірлер","10-сынып · Тригонометриялық теңдеулер","5-сынып · Жай бөлшектер","6-сынып · Пропорция","7-сынып · Дәрежелердің қасиеттері","8-сынып · Пифагор теоремасы","9-сынып · Геометриялық прогрессия","10-сынып · Туынды","11-сынып · Логарифм"],answer:"Жауап",check:"Тексеру",correct:"Дұрыс!",incorrect:"Қате. Қайта көріңіз.",invalid:"Сан енгізіңіз.",solution:"Мұғалімге арналған шешімі",score:"Дұрыс жауап",of:"ішінен",variantWord:"нұсқа",teacher:"Тапсырмалар жауабы",student:"Оқушы тапсырмалары",task:"Тапсырма"}};
const T=k=>txt[lang][k]||k;
const params=new URLSearchParams(location.search),initialTopic=params.get("topic")||"";
if(window.MAcademyMath?.topicIds.includes(initialTopic))$("subject").value=initialTopic;
else if(/арифметическ.*прогресс|арифметикалық прогресс/i.test(initialTopic))$("subject").value="progression";
else if(/квадратные корни|квадрат түбір/i.test(initialTopic))$("subject").value="roots";
else if(/квадратные уравнения|квадрат теңдеу/i.test(initialTopic))$("subject").value="quadratic";
else if(/рационал/i.test(initialTopic))$("subject").value="rational";
else if(/процент|пайыз/i.test(initialTopic))$("subject").value="percent";
else if(/линейн.*функц|сызықтық функция/i.test(initialTopic))$("subject").value="linear";

else if(/тригонометрич.*уравнен|тригонометриялық теңдеу/i.test(initialTopic))$("subject").value="trig";
else if(/обыкновенные дроби|жай бөлшек/i.test(initialTopic))$("subject").value="fractions";
else if(/пропорция|пропорция/i.test(initialTopic))$("subject").value="proportion";
else if(/свойства степеней|дәрежелердің қасиеттері/i.test(initialTopic))$("subject").value="powers";
else if(/теорема пифагора|пифагор теоремасы/i.test(initialTopic))$("subject").value="pythagoras";
else if(/геометрическая прогрессия|геометриялық прогрессия/i.test(initialTopic))$("subject").value="geometric";
else if(/производная функции|туынды/i.test(initialTopic))$("subject").value="derivative";
else if(/логарифм числа|логарифм/i.test(initialTopic))$("subject").value="logarithm";
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const {fmt,rngFor,generators}=window.MAcademyMath;let mode="student",items=[],correct=new Set();
let generatedSettings="";
function currentSettings(){
 return [$("subject").value,$("level").value,$("quantity").value,String(clamp(Number($("variant").value)||1,1,99999))].join("|");
}
function ensureGenerated(){
 if(generatedSettings!==currentSettings())generate();
}
function generate(){
 const count=Number($("quantity").value),topic=$("subject").value,lvl=$("level").value,v=clamp(Number($("variant").value)||1,1,99999);
 $("variant").value=String(v);
 items=window.MAcademyMath.generate(topic,lvl,count,v);correct=new Set();
 generatedSettings=currentSettings();
 render();if(document.getElementById("bundleStatus"))bundleStatus();
}
function answerNumber(raw){const s=String(raw).trim().replace(",",".").replace(/\s/g,"");if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return null;const n=Number(s);return Number.isFinite(n)?n:null}
function check(i,input,feedback){
 const n=answerNumber(input.value),d=items[i];
 if(n===null){feedback.textContent=T("invalid");feedback.style.color="#B45309";return}
 if(Math.abs(n-d.ans)<=1e-7){correct.add(i);feedback.textContent=T("correct");feedback.style.color="#047857"}else{correct.delete(i);feedback.textContent=T("incorrect");feedback.style.color="#B45309"}
 updateStatus()
}
function updateStatus(){$("status").textContent=T("score")+": "+correct.size+" "+T("of")+" "+items.length}
function render(){
 const holder=$("tasks");holder.replaceChildren();
 $("worksheetTitle").textContent=mode==="student"?T("student"):T("teacher");
 $("worksheetMeta").textContent=T("topics")[["progression","quadratic","rational","percent","linear","roots","trig","fractions","proportion","powers","pythagoras","geometric","derivative","logarithm"].indexOf($("subject").value)]+" · "+T("variantWord")+" "+$("variant").value;
 items.forEach((item,i)=>{
  const card=document.createElement("article");card.className="task";
  const head=document.createElement("div");head.className="taskhead";
  const label=document.createElement("strong");label.textContent=T("task")+" "+(i+1);
  const badge=document.createElement("span");badge.className="level";badge.textContent=item.level;head.append(label,badge);
  const q=document.createElement("div");q.className="question";q.textContent=item.q[lang];
  card.append(head,q);
  const row=document.createElement("div");row.className="response";row.hidden=mode==="teacher";
  const input=document.createElement("input");input.type="text";input.inputMode="decimal";input.placeholder=T("answer");input.setAttribute("aria-label",T("task")+" "+(i+1)+" — "+T("answer"));
  const btn=document.createElement("button");btn.className="btn";btn.type="button";btn.textContent=T("check");
  const feed=document.createElement("span");feed.className="feedback";btn.addEventListener("click",()=>check(i,input,feed));input.addEventListener("keydown",e=>{if(e.key==="Enter")check(i,input,feed)});
  row.append(input,btn,feed);card.append(row);
  const solution=document.createElement("div");solution.className="answer";solution.hidden=mode!=="teacher";solution.textContent=T("solution")+": "+item.solution+"; "+T("answer")+": "+fmt(item.ans);
  card.append(solution);holder.append(card);
 });
 $("showStudent").classList.toggle("active",mode==="student");$("showTeacher").classList.toggle("active",mode==="teacher");updateStatus();
}
function translate(){
 document.documentElement.lang=lang;
 for(const id of ["heading","intro","notice","subjectLabel","levelLabel","quantityLabel","variantLabel","generate","showStudent","showTeacher","print","export","sendKsp","footerHelp","catalogLink","kspLink"])$(id).textContent=T(id);
 $("language").textContent=lang==="ru"?"ҚАЗ":"РУС";$("liveJump").textContent=lang==="ru"?"Показ на уроке →":"Сабақта көрсету →";$("studentLink").textContent=lang==="ru"?"Ссылка ученику":"Оқушыға сілтеме";$("multiLink").textContent=lang==="ru"?"Варианты для класса":"Сыныпқа нұсқалар";$("hubLink").textContent=lang==="ru"?"Центр учителя":"Мұғалім орталығы";
 [...$("subject").options].forEach((x,i)=>x.textContent=T("topics")[i]);
 [...$("level").options].forEach((x,i)=>x.textContent=T("level")[i]);
 render();
}
$("generate").addEventListener("click",generate);
$("showStudent").addEventListener("click",()=>{mode="student";render()});
$("showTeacher").addEventListener("click",()=>{mode="teacher";render()});
$("language").addEventListener("click",()=>{lang=lang==="ru"?"kk":"ru";try{localStorage.setItem("m-academy-lang",lang)}catch{}translate()});
$("multiLink").addEventListener("click",()=>{location.href="./multivariant.html?topic="+encodeURIComponent($("subject").value)});
$("studentLink").addEventListener("click",async()=>{
 ensureGenerated();
 const url=new URL("./student.html",location.href);
 url.searchParams.set("topic",$("subject").value);
 url.searchParams.set("level",$("level").value);
 url.searchParams.set("count",$("quantity").value);
 url.searchParams.set("variant",$("variant").value);
 try{await navigator.clipboard.writeText(url.toString());$("status").textContent=lang==="ru"?"Ссылка на самостоятельную работу скопирована. Не передавайте её как защищённый тест.":"Өзіндік жұмыс сілтемесі көшірілді. Бұл қорғалған тест емес."}
 catch{window.prompt(lang==="ru"?"Скопируйте ссылку":"Сілтемені көшіріңіз",url.toString())}
});
$("liveJump").addEventListener("click",()=>{
 ensureGenerated();
 const idx=["progression","quadratic","rational","percent","linear","roots","trig","fractions","proportion","powers","pythagoras","geometric","derivative","logarithm"].indexOf($("subject").value);
 const payload={topic:txt[lang].topics[idx],variant:$("variant").value,items:items.map(x=>({level:x.level,q:x.q,ans:x.ans,solution:x.solution}))};
 try{sessionStorage.setItem("m-academy-live-variant",JSON.stringify(payload))}catch{}
 location.href="./classroom.html";
});
$("sendKsp").addEventListener("click",()=>{
 ensureGenerated();
 const key=$("subject").value;
 const grade={progression:"9",quadratic:"8",rational:"6",percent:"5",linear:"7",roots:"8",trig:"10",fractions:"5",proportion:"6",powers:"7",pythagoras:"8",geometric:"9",derivative:"10",logarithm:"11"}[key];
 const subject={progression:"algebra",quadratic:"algebra",rational:"math",percent:"math",linear:"algebra",roots:"algebra",trig:"analysis",fractions:"math",proportion:"math",powers:"algebra",pythagoras:"geometry",geometric:"algebra",derivative:"analysis",logarithm:"analysis"}[key];
 const topic=txt[lang].topics[["progression","quadratic","rational","percent","linear","roots","trig","fractions","proportion","powers","pythagoras","geometric","derivative","logarithm"].indexOf(key)].replace(/^\d+[- ]?(?:класс|сынып)\s*[·.]\s*/i,"");
 const payload={topic,grade,subject,variant:$("variant").value,items:items.map((item,i)=>({index:i+1,level:item.level,q:item.q,ans:item.ans,solution:item.solution})),language:lang};
 try{sessionStorage.setItem("m-academy-task-selection",JSON.stringify(payload))}catch{}
 const url=new URLSearchParams({topic,grade,subject,from:"tasks"});
 location.href="./ksp.html?"+url.toString();
});
$("print").addEventListener("click",()=>window.print());
$("export").addEventListener("click",()=>{
 const lines=["M-academy",T("topics")[["progression","quadratic","rational","percent","linear","roots","trig","fractions","proportion","powers","pythagoras","geometric","derivative","logarithm"].indexOf($("subject").value)],T("variantWord")+": "+$("variant").value,""];
 items.forEach((q,i)=>lines.push((i+1)+". ["+q.level+"] "+q.q[lang],...(mode==="teacher"?[T("answer")+": "+fmt(q.ans),T("solution")+": "+q.solution]:[]),""));
 const blob=new Blob(["\uFEFF"+lines.join("\n")],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="m-academy-tasks-"+$("subject").value+"-"+$("variant").value+"-"+mode+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});

const bundleIds=["progression","quadratic","rational","percent","linear","roots","trig","fractions","proportion","powers","pythagoras","geometric","derivative","logarithm"];
const bundleGrades=["9","8","6","5","7","8","10","5","6","7","8","9","10","11"];
const bundleSubjects=["algebra","algebra","math","math","algebra","algebra","analysis","math","math","algebra","geometry","algebra","analysis","analysis"];
const bundleTitles=["Арифметическая прогрессия","Квадратные уравнения","Рациональные числа","Проценты","Линейная функция","Квадратные корни","Тригонометрические уравнения","Обыкновенные дроби","Пропорция","Свойства степеней","Теорема Пифагора","Геометрическая прогрессия","Производная функции","Логарифм числа"];
const bundleIndex=()=>bundleIds.indexOf($("subject").value);
const bundleUrl=page=>{const idx=bundleIndex(),topic=bundleTitles[idx],grade=bundleGrades[idx],subject=bundleSubjects[idx];const p=new URLSearchParams({topic,grade,subject});return "./"+page+".html?"+p.toString()+(page==="workspace"?"#studio":"")};
function bundleEscape(x){return String(x??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
function bundleHtml(title,body,landscape=false){
 return '<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><title>'+bundleEscape(title)+'</title><style>body{font:12pt "Times New Roman",serif;margin:18mm;color:#111}h1{text-align:center;font-size:18pt}li{padding:10px 0;break-inside:avoid}table{width:100%;border-collapse:collapse}th,td{padding:7px;border:1px solid #444;vertical-align:top;white-space:pre-wrap;overflow-wrap:anywhere}@page{size:A4 '+(landscape?"landscape":"portrait")+';margin:13mm}</style>'+body+'</html>';
}
function bundleSheet(withKey){
 const heading=withKey?(lang==="ru"?"Ключи и решения педагога":"Мұғалімнің жауаптары"):(lang==="ru"?"Рабочий лист ученика":"Оқушы жұмыс парағы");
 const topic=txt[lang].topics[bundleIndex()];
 const rows=items.map((q,i)=>'<li><b>'+bundleEscape(T("task"))+' '+(i+1)+' · '+q.level+'</b><p>'+bundleEscape(q.q[lang])+'</p>'+(withKey?'<p><b>'+bundleEscape(T("answer"))+':</b> '+bundleEscape(fmt(q.ans))+'</p><p>'+bundleEscape(q.solution)+'</p>':'<p>______________________________________</p><p>______________________________________</p>')+'</li>').join('');
 return bundleHtml(heading,'<body><h1>'+bundleEscape(heading)+'</h1><p>'+bundleEscape(topic)+' · '+bundleEscape(T("variantWord"))+' '+bundleEscape($("variant").value)+'</p><ol>'+rows+'</ol></body>');
}
function bundleSavedKsp(){
 try{const all=JSON.parse(localStorage.getItem("m-academy-ksp-v1")||"{}"),idx=bundleIndex(),topic=bundleTitles[idx].toLowerCase(),grade=bundleGrades[idx],subject=bundleSubjects[idx];
  return Object.entries(all).filter(([key,obj])=>obj?.fields&&Array.isArray(obj.phases)&&String(obj.fields.topic||"").trim().toLowerCase()===topic&&String(obj.fields.grade||"").startsWith(grade)&&key.endsWith("::"+subject)).sort((a,b)=>(b[1].modified||"").localeCompare(a[1].modified||""))[0]?.[1]||null;
 }catch{return null}
}
function bundlePlan(saved){
 const labels=lang==="ru"?["Этап / время","Действия педагога","Действия ученика","Оценивание","Ресурсы"]:["Кезең / уақыт","Педагог әрекеті","Оқушы әрекеті","Бағалау","Ресурстар"];
 const f=saved?.fields||{},stages=saved?.phases||[];
 const mandatory=["teacher","section","date","topic","learning","objectives"];
 const incomplete=!saved||mandatory.some(key=>!String(f[key]||"").trim());
 const info=["school","teacher","section","date","grade","present","absent","topic","learning","objectives"].map(id=>'<tr><th>'+bundleEscape(id)+'</th><td>'+bundleEscape(f[id]||((id==="topic")?bundleTitles[bundleIndex()]:"—"))+'</td></tr>').join("");
 const trs=stages.map(s=>'<tr>'+[s.title+" / "+s.minutes+" мин",s.teacher,s.student,s.evaluation,s.resources].map(v=>'<td>'+bundleEscape(v)+'</td>').join("")+'</tr>').join("");
 const warning=incomplete?'<p style="color:#9a3412"><strong>'+(lang==="ru"?"Черновик КСП: заполните обязательные поля на сайте перед использованием.":"ҚМЖ жобасы: қолданар алдында міндетті жолдарды толтырыңыз.")+'</strong></p>':"";
 return bundleHtml(lang==="ru"?"КСП №130":"№130 ҚМЖ",'<body><h1>'+(lang==="ru"?"Краткосрочный план":"Қысқа мерзімді жоспар")+'</h1>'+warning+'<table>'+info+'</table><h2>'+(lang==="ru"?"Ход урока":"Сабақ барысы")+'</h2><table><tr>'+labels.map(x=>'<th>'+bundleEscape(x)+'</th>').join("")+'</tr>'+(trs||'<tr><td colspan="5">—</td></tr>')+'</table></body>',true);
}
function bundleZip(parts){
 const encoder=new TextEncoder(),crcTable=Uint32Array.from({length:256},(_,i)=>{let v=i;for(let n=0;n<8;n++)v=(v&1)?0xEDB88320^(v>>>1):v>>>1;return v>>>0});
 const crc32=bytes=>{let c=0xFFFFFFFF;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
 const chunks=[],dirs=[];let offset=0;
 const header=(length,write)=>{const buf=new Uint8Array(length);write(new DataView(buf.buffer));return buf};
 for(const [filename,contents] of parts){
  const name=encoder.encode(filename),data=encoder.encode(contents),crc=crc32(data);
  const local=header(30+name.length,v=>{v.setUint32(0,0x04034B50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,name.length,true)});local.set(name,30);chunks.push(local,data);
  const dir=header(46+name.length,v=>{v.setUint32(0,0x02014B50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x0800,true);v.setUint32(16,crc,true);v.setUint32(20,data.length,true);v.setUint32(24,data.length,true);v.setUint16(28,name.length,true);v.setUint32(42,offset,true)});dir.set(name,46);dirs.push(dir);offset+=local.length+data.length;
 }
 const size=dirs.reduce((n,x)=>n+x.length,0),end=header(22,v=>{v.setUint32(0,0x06054B50,true);v.setUint16(8,dirs.length,true);v.setUint16(10,dirs.length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true)});
 return new Blob([...chunks,...dirs,end],{type:"application/zip"});
}
function bundleStatus(){
 const saved=bundleSavedKsp(),l=lang==="ru";
 $("bundleTitle").textContent=l?"Комплект материалов к уроку":"Сабақ материалдарының жинағы";
 $("bundleText").textContent=l?"Архив содержит три редактируемых DOCX: рабочий лист ученика, ключи педагога и КСП, а также инструкцию.":"Архивте үш өңделетін DOCX файлы (оқушы парағы, жауаптар, ҚМЖ) және нұсқаулық бар.";
 $("bundleDownload").textContent=l?"↓ Скачать комплект ZIP":"↓ ZIP жинағын жүктеу";
 $("bundleKsp").textContent=l?"Открыть КСП":"ҚМЖ ашу";
 $("bundleStudio").textContent=l?"Открыть Lesson Studio":"Lesson Studio ашу";
 $("bundleJump").textContent=l?"Комплект урока":"Сабақ жинағы";
 $("bundleStatus").textContent=saved?(l?"По теме найден сохранённый КСП. Он будет включён в архив.":"Тақырып бойынша сақталған ҚМЖ табылды."):(l?"Сохранённый КСП по теме не найден — архив будет содержать незаполненный шаблон.":"Сақталған ҚМЖ табылмады — архивте бос үлгі болады.");
}
$("bundleJump").addEventListener("click",()=>{$("bundle").scrollIntoView({behavior:"smooth",block:"center"});bundleStatus()});
$("bundleKsp").addEventListener("click",()=>{location.href=bundleUrl("ksp")});
$("bundleStudio").addEventListener("click",()=>{const u=new URLSearchParams({source:"catalog",view:"studio",topic:bundleTitles[bundleIndex()],grade:bundleGrades[bundleIndex()],subject:bundleSubjects[bundleIndex()]});location.href="./workspace.html?"+u.toString()+"#studio"});
function bundleWordBlocks(withKey){
 const title=withKey?(lang==="ru"?"Ответы и решения для педагога":"Мұғалімге арналған жауаптар"):(lang==="ru"?"Рабочий лист ученика":"Оқушының жұмыс парағы");
 const topic=txt[lang].topics[bundleIndex()],blocks=[
  {type:"title",text:title},
  {type:"paragraph",text:"M-academy · "+topic+" · "+T("variantWord")+" "+$("variant").value},
  {type:"paragraph",text:lang==="ru"?"ФИО: ______________________________   Дата: __________":"Аты-жөні: _______________________   Күні: __________"}
 ];
 items.forEach((q,i)=>{
  blocks.push({type:"heading",text:(i+1)+". ["+q.level+"] "+q.q[lang]});
  if(withKey){
   blocks.push({type:"paragraph",text:T("answer")+": "+fmt(q.ans)});
   blocks.push({type:"paragraph",text:q.solution});
  }else{
   blocks.push({type:"paragraph",text:"________________________________________________________________"});
   blocks.push({type:"paragraph",text:"________________________________________________________________"});
  }
 });
 if(!withKey)blocks.push({type:"paragraph",text:lang==="ru"?"Самооценка: решил самостоятельно ___ из "+items.length+" заданий.":"Өзін-өзі бағалау: өзім орындадым ___ / "+items.length});
 return blocks;
}
function bundleKspBlocks(saved){
 const f=saved?.fields||{},stages=saved?.phases||[],ru=lang==="ru";
 const labels=ru?["Этап / время","Действия педагога","Действия ученика","Оценивание","Ресурсы"]:["Кезең / уақыт","Педагог әрекеті","Оқушы әрекеті","Бағалау","Ресурстар"];
 const blocks=[{type:"title",text:ru?"Краткосрочный (поурочный) план":"Қысқа мерзімді сабақ жоспары"}];
 const mandatory=["teacher","section","date","grade","present","absent","topic","learning","objectives"];
 if(!saved||mandatory.some(id=>!String(f[id]??"").trim()))blocks.push({type:"paragraph",text:ru?"ЧЕРНОВИК: обязательные поля не заполнены. Для готового КСП используйте редактор № 130.":"ЖОБА: міндетті жолдар толық толтырылмаған. Редакторда толықтырыңыз."});
 const headerNames=ru?["Организация образования","Педагог","Раздел","Дата","Класс","Присутствующих","Отсутствующих","Тема урока","Цели обучения по учебной программе","Цели урока"]:["Білім беру ұйымы","Педагог","Бөлім","Күні","Сынып","Қатысқандар","Қатыспағандар","Сабақ тақырыбы","Оқу мақсаттары","Сабақ мақсаттары"];
 const keys=["school","teacher","section","date","grade","present","absent","topic","learning","objectives"];
 const table=keys.map((key,i)=>[headerNames[i],String(f[key]??(key==="topic"?bundleTitles[bundleIndex()]:""))]);
 blocks.push({type:"table",rows:table,widths:[4300,10900],headerRow:false});
 blocks.push({type:"heading",text:ru?"Ход урока":"Сабақ барысы"});
 blocks.push({type:"table",rows:[labels,...(stages.length?stages.map(s=>[(s.title||"")+" / "+(s.minutes||0)+" мин",s.teacher||"",s.student||"",s.evaluation||"",s.resources||""]):[["","","","",""]])],widths:[2700,4100,3500,2500,2400],headerRow:true});
 return blocks;
}
$("bundleDownload").addEventListener("click",async()=>{
 ensureGenerated();
 const button=$("bundleDownload");button.disabled=true;
 $("bundleStatus").textContent=lang==="ru"?"Подготовка документов Word…":"Word құжаттары дайындалуда…";
 try{
  if(!window.MAcademyDocs)throw new Error("Модуль создания DOCX не загрузился. Обновите страницу.");
  const saved=bundleSavedKsp(),docs=window.MAcademyDocs;
  const [student,teacher,ksp]=await Promise.all([
   docs.docx(bundleWordBlocks(false)),
   docs.docx(bundleWordBlocks(true)),
   docs.docx(bundleKspBlocks(saved),{landscape:true})
  ]);
  const readme=[
   "M-academy | "+bundleTitles[bundleIndex()]+" | Variant "+$("variant").value,
   "01_student.docx — рабочий лист без ответов",
   "02_teacher.docx — ответы и решения, не передавать ученикам",
   "03_ksp.docx — "+(saved?"сохранённый КСП":"черновик КСП (заполнить в редакторе)"),
   "04_readme.txt — инструкция",
   "",
   "Все документы редактируются в Microsoft Word.",
   "Тема: "+bundleTitles[bundleIndex()],
   "Класс: "+bundleGrades[bundleIndex()],
   "Проверьте цели обучения, ответы и требования школы перед использованием.",
   "Данные обрабатываются локально в браузере."
  ].join("\r\n");
  const zip=docs.zip([["01_student.docx",student],["02_teacher.docx",teacher],["03_ksp.docx",ksp],["04_readme.txt","\uFEFF"+readme]]);
  docs.download(zip,"M-academy-"+$("subject").value+"-variant-"+$("variant").value+".zip");
  $("bundleStatus").textContent=lang==="ru"?"ZIP создан: три документа Word и инструкция. Ключи отделены от листа ученика.":"ZIP құрылды: үш Word құжаты мен нұсқаулық.";
 }catch(error){$("bundleStatus").textContent=(lang==="ru"?"Ошибка экспорта: ":"Экспорт қатесі: ")+String(error.message||error)}
 finally{button.disabled=false}
});
for(const id of ["subject","level","quantity"]){$(id).addEventListener("change",generate)}
$("variant").addEventListener("change",generate);
document.querySelectorAll("[data-preset-topic]").forEach(b=>b.addEventListener("click",()=>{ $("subject").value=b.dataset.presetTopic; $("level").value=b.dataset.presetLevel; $("quantity").value=b.dataset.presetCount; $("variant").value="1";generate();document.getElementById("worksheetTitle").scrollIntoView({behavior:"smooth",block:"center"});}));
const translatePresets=()=>{const kk=lang==="kk"; for(const [id,ru,kz] of [["heroVariants","Варианты для класса","Сыныпқа нұсқалар"],["heroKsp","Конструктор КСП","ҚМЖ құрастыру"],["heroHub","Центр учителя","Мұғалім орталығы"],["presetTitle","Быстрый старт:","Жылдам бастау:"],["preset9","9 класс · Прогрессия","9-сынып · Прогрессия"],["preset6","6 класс · Рациональные числа","6-сынып · Рационал сандар"],["preset10","10 класс · Тригонометрия","10-сынып · Тригонометрия"]])document.getElementById(id).textContent=kk?kz:ru;};
const originalTranslate=translate;translate=function(){originalTranslate();translatePresets()};
generate();translate();bundleStatus();if(params.get("bundle")==="1")requestAnimationFrame(()=>document.getElementById("bundle").scrollIntoView({block:"start"}));
