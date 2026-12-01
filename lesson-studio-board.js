/* M-academy Lesson Studio 2.0: offline mathematics board, no remote scripts. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const canvas=$("mathCanvas"),ctx=canvas?.getContext("2d");
if(!canvas||!ctx)return;
const STORE="m-academy-math-board-v1";
const q=new URLSearchParams(location.search),ref=q.get("plan")&&/^\d{1,3}$/.test(q.get("row")||"")?"ktp-row::"+encodeURIComponent(q.get("plan"))+"::"+Number(q.get("row")):"standalone";
const presets={linear:"y = ax + b",quadratic:"y = ax² + b",inverse:"y = a/x + b",sin:"y = a·sin(x) + b"};
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
const number=(id,fallback)=>{const n=Number($(id).value);return Number.isFinite(n)?limit(n,-100,100):fallback};
let mode="graph",tool="pen",drawing=false,origin=null,stroke=null;
let geoTool="move",geoSelection=[],dragPoint=-1,geoHistory=[];
let board={mode:"graph",type:"quadratic",a:1,b:0,zoom:28,drawings:[],shapes:[],showGrid:true,points:[],constructions:[]};
try{const all=JSON.parse(localStorage.getItem(STORE)||"{}");const v=all?.[ref];if(v&&typeof v==="object"&&["graph","geometry","draw","construct"].includes(v.mode))board={...board,...v,drawings:Array.isArray(v.drawings)?v.drawings.slice(0,100):[],shapes:Array.isArray(v.shapes)?v.shapes.slice(0,100):[],points:Array.isArray(v.points)?v.points.slice(0,80):[],constructions:Array.isArray(v.constructions)?v.constructions.slice(0,80):[]}}catch{}
mode=board.mode;
function persist(){
 try{const all=JSON.parse(localStorage.getItem(STORE)||"{}");all[ref]={...board,drawings:board.drawings.slice(-70),shapes:board.shapes.slice(-70),points:board.points.slice(-80),constructions:board.constructions.slice(-80)};localStorage.setItem(STORE,JSON.stringify(all))}catch{message("Не удалось сохранить доску на этом устройстве")}
}
function message(text){$("mathBoardStatus").textContent=text}
function setup(){
 const w=canvas.clientWidth||760,h=canvas.clientHeight||430,ratio=window.devicePixelRatio||1;
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);
 return {w,h};
}
function xy(x,y,w,h){return [w/2+x*board.zoom,h/2-y*board.zoom]}
function coordinates(px,py,w,h){return [(px-w/2)/board.zoom,(h/2-py)/board.zoom]}
function line(a,b,color="#a7b6ca",width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
function grid(w,h){
 ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);
 if(!board.showGrid)return;
 const unit=board.zoom;
 for(let k=Math.ceil(-w/(2*unit));k<=Math.floor(w/(2*unit));k++){
  const x=w/2+k*unit;line([x,0],[x,h],k===0?"#415a82":"#e5ebf3",k===0?1.8:1);
  if(k!==0&&k%2===0){ctx.fillStyle="#71819a";ctx.font="11px system-ui";ctx.fillText(String(k),x+3,h/2+14)}
 }
 for(let k=Math.ceil(-h/(2*unit));k<=Math.floor(h/(2*unit));k++){
  const y=h/2-k*unit;line([0,y],[w,y],k===0?"#415a82":"#e5ebf3",k===0?1.8:1);
  if(k!==0&&k%2===0){ctx.fillStyle="#71819a";ctx.font="11px system-ui";ctx.fillText(String(k),w/2+6,y-4)}
 }
 ctx.font="bold 13px system-ui";ctx.fillStyle="#345b8c";ctx.fillText("x",w-16,h/2-7);ctx.fillText("y",w/2+8,17);
}
function f(x){
 const a=board.a,b=board.b;
 if(board.type==="linear")return a*x+b;
 if(board.type==="quadratic")return a*x*x+b;
 if(board.type==="inverse")return Math.abs(x)<1e-9?NaN:a/x+b;
 return a*Math.sin(x)+b;
}
function graph(w,h){
 ctx.lineWidth=3;ctx.strokeStyle="#2563eb";ctx.beginPath();
 let active=false;
 for(let px=0;px<=w;px+=1.5){
  const x=(px-w/2)/board.zoom,y=f(x),py=h/2-y*board.zoom;
  if(!Number.isFinite(py)||py< -h*2||py>h*3){active=false;continue}
  if(!active){ctx.moveTo(px,py);active=true}else ctx.lineTo(px,py)
 }
 ctx.stroke();
 const formula={linear:"y = ax + b",quadratic:"y = ax² + b",inverse:"y = a/x + b",sin:"y = a·sin(x) + b"}[board.type];
 $("boardFormula").textContent=formula.replace("a",String(board.a)).replace("b",String(board.b));
}
function polygon(points,color="#6d55c4",label=""){
 if(points.length<2)return;
 ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();
 ctx.fillStyle="rgba(108,85,196,.10)";ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke();
 points.forEach((p,i)=>{ctx.beginPath();ctx.fillStyle=color;ctx.arc(...p,4,0,Math.PI*2);ctx.fill();ctx.font="bold 14px system-ui";ctx.fillText("ABCDEF"[i],p[0]+8,p[1]-8)});
 if(label){ctx.fillStyle="#304f7c";ctx.font="bold 14px system-ui";ctx.fillText(label,15,26)}
}
function shapeDrawing(w,h){
 const a=board.a,b=board.b,base=limit(Math.abs(a)||4,2,8)*board.zoom/1.7,height=limit(Math.abs(b)||3,2,7)*board.zoom/1.7;
 const cx=w/2,cy=h/2;
 const kind=$("shapeType").value;
 if(kind==="triangle"){
  polygon([[cx-base/2,cy+height/2],[cx+base/2,cy+height/2],[cx-base/2,cy-height/2]],"#6d55c4","Прямоугольный треугольник");
  $("boardFormula").textContent="c = √(a² + b²)";
 }else if(kind==="rectangle"){
  polygon([[cx-base/2,cy-height/2],[cx+base/2,cy-height/2],[cx+base/2,cy+height/2],[cx-base/2,cy+height/2]],"#0c8d9a","Прямоугольник");
  $("boardFormula").textContent="S = ab";
 }else{
  const r=limit(Math.abs(a)||4,2,8)*board.zoom/2;
  ctx.fillStyle="rgba(108,85,196,.10)";ctx.strokeStyle="#6d55c4";ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+r,cy);ctx.stroke();
  ctx.fillStyle="#304f7c";ctx.font="bold 15px system-ui";ctx.fillText("r",cx+r/2,cy-9);
  $("boardFormula").textContent="S = πr²";
 }
}

function geoMetric(a,b){return Math.hypot(b.x-a.x,b.y-a.y)}
function geoArea(a,b,c){return Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))/2}
function geoAngleValue(a,v,c){
 const ux=a.x-v.x,uy=a.y-v.y,vx=c.x-v.x,vy=c.y-v.y;
 const lengths=Math.hypot(ux,uy)*Math.hypot(vx,vy);
 if(lengths<1e-10)return NaN;
 return Math.acos(limit((ux*vx+uy*vy)/lengths,-1,1))*180/Math.PI;
}
function geoPointName(i){return i<26?String.fromCharCode(65+i):"P"+(i+1)}
function geoSnapshot(){
 geoHistory.push(JSON.stringify({points:board.points,constructions:board.constructions}));
 if(geoHistory.length>40)geoHistory.shift();
}
function geoNearest(pos,w,h){
 let found=-1,dist=18;
 board.points.forEach((p,i)=>{
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
  const [x,y]=xy(p.x,p.y,w,h),d=Math.hypot(x-pos[0],y-pos[1]);
  if(d<dist){found=i;dist=d}
 });
 return found;
}
function geoDraw(w,h){
 const report=[];
 for(const item of board.constructions){
  const ps=Array.isArray(item?.indices)?item.indices.map(i=>board.points[i]):[];
  if(!ps.length||ps.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)))continue;
  const pixels=ps.map(p=>xy(p.x,p.y,w,h)),names=item.indices.map(geoPointName);
  if(item.kind==="segment"&&ps.length===2){
   line(pixels[0],pixels[1],"#0f81a3",3);
   report.push(names.join("")+": "+geoMetric(ps[0],ps[1]).toFixed(2)+" ед.");
  }else if(item.kind==="triangle"&&ps.length===3){
   polygon(pixels,"#7659bf");
   const perimeter=geoMetric(ps[0],ps[1])+geoMetric(ps[1],ps[2])+geoMetric(ps[2],ps[0]);
   report.push("△"+names.join("")+": P = "+perimeter.toFixed(2)+", S = "+geoArea(...ps).toFixed(2));
  }else if(item.kind==="angle"&&ps.length===3){
   line(pixels[1],pixels[0],"#d07a23",3);line(pixels[1],pixels[2],"#d07a23",3);
   const value=geoAngleValue(...ps);
   report.push("∠"+names.join("")+" = "+(Number.isFinite(value)?value.toFixed(1)+"°":"не определён"));
  }
 }
 board.points.forEach((p,i)=>{
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
  const [x,y]=xy(p.x,p.y,w,h);
  ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fillStyle=geoSelection.includes(i)?"#ec922b":"#2563eb";ctx.fill();
  ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle="#173657";ctx.font="bold 15px system-ui";ctx.fillText(geoPointName(i),x+9,y-9);
 });
 $("geoMeasurements").textContent=report.join(" · ")||"Добавьте точки, затем постройте отрезок, угол или треугольник.";
 $("boardFormula").textContent="Точек: "+board.points.length+" · построений: "+board.constructions.length;
}

function transformParameters(){
 const val=(id,fallback)=>{const n=Number($(id).value);return Number.isFinite(n)?limit(n,-1000,1000):fallback};
 return {kind:$("geoTransformType").value,dx:val("geoDx",2),dy:val("geoDy",1),
 cx:val("geoCenterX",0),cy:val("geoCenterY",0),angle:val("geoRotation",90),k:val("geoScale",2)};
}
function transformPoint(p,options){
 const {kind,dx,dy,cx,cy,angle,k}=options;
 const x=p.x,y=p.y,rad=angle*Math.PI/180,cs=Math.cos(rad),sn=Math.sin(rad);
 if(kind==="translate")return {x:x+dx,y:y+dy};
 if(kind==="rotate")return {x:cx+(x-cx)*cs-(y-cy)*sn,y:cy+(x-cx)*sn+(y-cy)*cs};
 if(kind==="reflect-x")return {x,y:-y};
 if(kind==="reflect-y")return {x:-x,y};
 if(kind==="central")return {x:2*cx-x,y:2*cy-y};
 if(kind==="homothety")return {x:cx+k*(x-cx),y:cy+k*(y-cy)};
 return {x,y};
}
function activeTriangle(){
 const tri=board.constructions.find(x=>x?.kind==="triangle"&&Array.isArray(x.indices)&&x.indices.length===3&&x.indices.every(i=>Number.isInteger(i)&&board.points[i]&&Number.isFinite(board.points[i].x)&&Number.isFinite(board.points[i].y)));
 const indices=tri?.indices||board.points.slice(0,3).map((p,i)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?i:-1);
 return indices.length===3&&indices.every(i=>i>=0)?indices:null;
}
function transformedTriangle(){
 const indices=activeTriangle();if(!indices)return null;
 const points=indices.map(i=>board.points[i]),options=transformParameters();
 const image=points.map(p=>transformPoint(p,options));
 if(image.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))return null;
 const pairs=[[0,1],[1,2],[2,0]],sourceLength=pairs.map(([a,b])=>geoMetric(points[a],points[b])),
 targetLength=pairs.map(([a,b])=>geoMetric(image[a],image[b]));
 const scale=options.kind==="homothety"?Math.abs(options.k):1;
 return {indices,points,image,options,sourceLength,targetLength,scale,sourceArea:geoArea(...points),imageArea:geoArea(...image)};
}
function geoTransformedOverlay(w,h){
 const data=transformedTriangle(),result=$("geoTransformResult");
 if(!data){result.textContent="Добавьте три точки или постройте треугольник для предпросмотра преобразований.";return}
 const coords=pts=>pts.map((p,i)=>String.fromCharCode(65+i)+"("+p.x.toFixed(2)+"; "+p.y.toFixed(2)+")").join(", ");
 const formatted=data.image.map((p,i)=>String.fromCharCode(65+i)+"′("+p.x.toFixed(2)+"; "+p.y.toFixed(2)+")").join(", ");
 const invariant=data.options.kind==="homothety"?"Подобие: длины × "+data.scale.toFixed(2)+", площади × "+(data.scale*data.scale).toFixed(2):"Равенство: расстояния и площадь сохраняются";
 result.textContent="Образ: "+formatted+"\n"+invariant+"\nS исходной = "+data.sourceArea.toFixed(2)+"; S образа = "+data.imageArea.toFixed(2);
 if(!$("geoShowImage").checked)return;
 const original=data.points.map(p=>xy(p.x,p.y,w,h)),image=data.image.map(p=>xy(p.x,p.y,w,h));
 ctx.save();ctx.setLineDash([6,4]);ctx.strokeStyle="#3b80ac";ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(...original[0]);original.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.stroke();ctx.restore();
 ctx.save();ctx.lineWidth=3;ctx.fillStyle="rgba(244,115,44,.10)";ctx.strokeStyle="#e66c2b";ctx.beginPath();ctx.moveTo(...image[0]);image.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fill();ctx.stroke();
 image.forEach((p,i)=>{ctx.beginPath();ctx.arc(p[0],p[1],5,0,2*Math.PI);ctx.fillStyle="#e66c2b";ctx.fill();ctx.font="bold 14px system-ui";ctx.fillText(String.fromCharCode(65+i)+"′",p[0]+8,p[1]-8)});
 ctx.restore();
}
function applyGeometryTransform(){
 const data=transformedTriangle();if(!data){message("Сначала создайте треугольник или три точки.");return}
 if(data.options.kind==="homothety"&&data.options.k===0&&!confirm("При k = 0 все вершины совпадут в центре. Продолжить?"))return;
 geoSnapshot();
 for(let i=0;i<data.indices.length;i++)board.points[data.indices[i]]={x:Math.round(data.image[i].x*1e6)/1e6,y:Math.round(data.image[i].y*1e6)/1e6};
 geoSelection=[];persist();render();message("Преобразование применено. Отменить можно кнопкой «Отменить».");
}
function geoSetTool(value){
 geoTool=value;geoSelection=[];dragPoint=-1;
 for(const [id,toolName] of [["geoPoint","point"],["geoMove","move"],["geoSegment","segment"],["geoAngle","angle"],["geoTriangle","triangle"]])
  $(id).classList.toggle("geo-active",geoTool===toolName);
 message({point:"Нажмите на плоскость, чтобы поставить точку",move:"Перетаскивайте точку мышью или пальцем",segment:"Выберите две разные точки",angle:"Выберите три точки: луч — вершина — луч",triangle:"Выберите три точки"}[value]);
}
function geoPick(e){
 if(mode!=="construct")return;
 e.preventDefault();
 const r=canvas.getBoundingClientRect(),pos=position(e),i=geoNearest(pos,r.width,r.height);
 if(geoTool==="move"){
  if(i<0)return;
  geoSnapshot();dragPoint=i;canvas.setPointerCapture(e.pointerId);return;
 }
 if(geoTool==="point"){
  if(board.points.length>=80){message("Лимит: 80 точек");return}
  geoSnapshot();const [x,y]=coordinates(...pos,r.width,r.height);
  board.points.push({x:Math.round(x*100)/100,y:Math.round(y*100)/100});persist();render();return;
 }
 if(i<0){message("Сначала добавьте точки, затем выберите их.");return}
 if(geoSelection.includes(i)){message("Для этого построения выберите разные точки.");return}
 geoSelection.push(i);
 const need=geoTool==="segment"?2:3;
 if(geoSelection.length===need){
  geoSnapshot();board.constructions.push({kind:geoTool,indices:[...geoSelection]});
  board.constructions=board.constructions.slice(-80);geoSelection=[];
  persist();
 }
 render();
}
function geoDrag(e){
 if(mode!=="construct"||dragPoint<0)return false;
 e.preventDefault();
 const r=canvas.getBoundingClientRect(),pos=position(e);
 const [x,y]=coordinates(...pos,r.width,r.height);
 board.points[dragPoint]={x:Math.round(x*100)/100,y:Math.round(y*100)/100};
 render();return true;
}
function geoFinish(){if(dragPoint<0)return;dragPoint=-1;persist();render()}
function paintStroke(points,color,width=3){
 if(!Array.isArray(points)||!points.length)return;
 ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=color;ctx.beginPath();
 ctx.moveTo(points[0][0],points[0][1]);if(points.length===1)ctx.lineTo(points[0][0]+0.1,points[0][1]+0.1);
 for(const p of points.slice(1))ctx.lineTo(p[0],p[1]);
 ctx.stroke();
}
function render(){
 board.mode=mode;
 $("boardGraphTools").hidden=mode!=="graph";$("boardShapeTools").hidden=mode!=="geometry";
 $("boardDrawTools").hidden=mode!=="draw";
 $("boardConstructTools").hidden=mode!=="construct";$("geoHelp").hidden=mode!=="construct";$("geoMeasurements").hidden=mode!=="construct";$("geoTransformPanel").hidden=mode!=="construct";
 $("mathMode").value=mode;
 $("mathFunc").value=board.type;
 $("mathA").value=board.a;$("mathB").value=board.b;
 $("mathZoom").value=board.zoom;
 const {w,h}=setup();grid(w,h);
 if(mode==="graph")graph(w,h);
 if(mode==="geometry")shapeDrawing(w,h);
 if(mode==="construct"){geoDraw(w,h);geoTransformedOverlay(w,h)}
 if(mode==="draw"){$("boardFormula").textContent="Свободное рисование";for(const st of board.drawings)paintStroke(st.points,st.color,st.width);if(stroke)paintStroke(stroke.points,stroke.color,stroke.width)}
 message("Режим: "+({graph:"график функции",geometry:"геометрия",draw:"рисование",construct:"геометрические построения"}[mode])+" · изменения сохраняются локально");
}
function position(e){const r=canvas.getBoundingClientRect();return [limit(e.clientX-r.left,0,r.width),limit(e.clientY-r.top,0,r.height)]}
canvas.addEventListener("pointerdown",e=>{if(mode==="construct"){geoPick(e);return}if(mode!=="draw")return;e.preventDefault();canvas.setPointerCapture(e.pointerId);drawing=true;stroke={color:tool==="eraser"?"#fff":"#2563eb",width:tool==="eraser"?24:3,points:[position(e)]};render()});
canvas.addEventListener("pointermove",e=>{if(mode==="construct"){geoDrag(e);return}if(!drawing||mode!=="draw"||!stroke)return;stroke.points.push(position(e));const p=stroke.points;if(p.length>2&&Math.hypot(p[p.length-1][0]-p[p.length-2][0],p[p.length-1][1]-p[p.length-2][1])<1)return;render()});
function finish(){if(!drawing||!stroke)return;drawing=false;board.drawings.push(stroke);board.drawings=board.drawings.slice(-70);stroke=null;persist();render()}
canvas.addEventListener("pointerup",()=>{geoFinish();finish()});canvas.addEventListener("pointercancel",()=>{geoFinish();finish()});
$("mathMode").addEventListener("change",e=>{mode=e.target.value;geoSelection=[];persist();render()});
$("mathFunc").addEventListener("change",e=>{board.type=e.target.value;persist();render()});
for(const [id,key] of [["mathA","a"],["mathB","b"],["mathZoom","zoom"]]){
 $(id).addEventListener("input",()=>{board[key]=key==="zoom"?limit(Number($(id).value)||28,12,65):number(id,0);persist();render()})
}
for(const [id,value] of [["geoPoint","point"],["geoMove","move"],["geoSegment","segment"],["geoAngle","angle"],["geoTriangle","triangle"]])
 $(id).addEventListener("click",()=>{geoSetTool(value);render()});
$("geoUndo").addEventListener("click",()=>{const prior=geoHistory.pop();if(!prior)return;const restored=JSON.parse(prior);board.points=restored.points;board.constructions=restored.constructions;geoSelection=[];persist();render()});
$("geoClear").addEventListener("click",()=>{if(!confirm("Очистить геометрические точки и построения?"))return;geoSnapshot();board.points=[];board.constructions=[];geoSelection=[];persist();render()});
for(const id of ["geoTransformType","geoDx","geoDy","geoCenterX","geoCenterY","geoRotation","geoScale","geoShowImage"])
 $(id).addEventListener("input",render);
$("geoApplyTransform").addEventListener("click",applyGeometryTransform);
$("shapeType").addEventListener("change",render);
$("boardPen").addEventListener("click",()=>{tool="pen";message("Инструмент: карандаш")});
$("boardEraser").addEventListener("click",()=>{tool="eraser";message("Инструмент: ластик")});
$("boardUndo").addEventListener("click",()=>{board.drawings.pop();persist();render()});
$("boardClear").addEventListener("click",()=>{if(!confirm("Очистить рисунки на доске?"))return;board.drawings=[];persist();render()});
$("boardGrid").addEventListener("change",e=>{board.showGrid=e.target.checked;persist();render()});
$("boardGrid").checked=board.showGrid;
$("boardExport").addEventListener("click",()=>{
 try{const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download="M-academy-math-board.png";document.body.append(a);a.click();a.remove()}catch{message("Не удалось экспортировать изображение")}
});
let resizeTimer;window.addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(render,100)});
window.addEventListener("storage",e=>{if(e.key===STORE){const value=JSON.parse(e.newValue||"{}")?.[ref];if(value&&typeof value==="object"){board={...board,...value};mode=board.mode||"graph";render()}}});
geoSetTool("move");render();
})();