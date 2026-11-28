/* Client-side search of publicly available curricular topics. No personal data transmitted. */
(function(){
const input=document.getElementById("search"), container=input&&input.closest(".search");
if(!input||!container)return;
const panel=document.createElement("div");panel.className="search-results";panel.id="search-results";panel.setAttribute("role","listbox");panel.hidden=true;container.appendChild(panel);input.setAttribute("aria-controls",panel.id);input.setAttribute("aria-expanded","false");input.setAttribute("autocomplete","off");
const programs=Array.isArray(window.MAcademyCurriculum)?window.MAcademyCurriculum:[];
const clean=s=>String(s||"").toLocaleLowerCase("ru").replace(/ё/g,"е").trim();
const entries=[];programs.forEach((program,p)=>{(program.topics||[]).forEach((topic,t)=>entries.push({topic,grade:program.grade,subject:program.subjectRu||"Математика",p,t}))});
const toUrl=item=>"./lesson.html?course="+encodeURIComponent(item.p)+"&topic="+encodeURIComponent(item.t);
function hide(){panel.hidden=true;input.setAttribute("aria-expanded","false")}
function render(){
const query=clean(input.value);panel.replaceChildren();if(query.length<2){hide();return}
const words=query.split(/\s+/).filter(Boolean);
const matched=entries.filter(x=>words.every(w=>clean(x.topic+" "+x.grade+" "+x.subject).includes(w))).slice(0,7);
if(!matched.length){const n=document.createElement("div");n.className="search-empty";n.textContent="По вашему запросу пока нет совпадений";panel.append(n)}
else matched.forEach(x=>{const a=document.createElement("a");a.href=toUrl(x);a.setAttribute("role","option");const g=document.createElement("span");g.className="result-grade";g.textContent=x.grade+" кл.";const wrap=document.createElement("span");const main=document.createElement("span");main.className="result-main";main.textContent=x.topic;const sub=document.createElement("span");sub.className="result-sub";sub.textContent=x.subject;wrap.append(main,sub);a.append(g,wrap);panel.append(a)});
const all=document.createElement("a");all.href="./catalog.html?search="+encodeURIComponent(input.value.trim());all.className="search-all";all.textContent="Открыть полный каталог →";panel.append(all);panel.hidden=false;input.setAttribute("aria-expanded","true");
}
input.addEventListener("input",render);input.addEventListener("focus",render);input.addEventListener("keydown",e=>{if(e.key==="Escape"){hide();return}if(e.key==="ArrowDown"&&!panel.hidden){e.preventDefault();panel.querySelector("a")?.focus()}if(e.key==="Enter"){const q=clean(input.value);if(q.length<2)return;e.preventDefault();const first=panel.querySelector("a[role=option]");location.href=first?first.href:"./catalog.html?search="+encodeURIComponent(input.value.trim())}});
panel.addEventListener("keydown",e=>{if(e.key==="Escape"){hide();input.focus()}});
document.addEventListener("click",e=>{if(!container.contains(e.target))hide()});
const gradeStrip=document.createElement("div");gradeStrip.className="grade-strip";const lbl=document.createElement("span");lbl.textContent="Выбери класс:";gradeStrip.append(lbl);for(let grade=5;grade<=11;grade++){const a=document.createElement("a");a.href="./catalog.html?grade="+grade;a.textContent=grade;gradeStrip.append(a)}document.querySelector(".hero-copy .actions")?.insertAdjacentElement("afterend",gradeStrip);
})();
