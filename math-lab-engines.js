(function(){
"use strict";
const families={
number:["Числовая прямая","Число A",-10,10,2,1,"Число B",-10,10,5,1],
fractions:["Доли и проценты","Числитель",0,12,3,1,"Знаменатель",2,12,8,1],
equations:["Уравнения","Коэффициент", -5,5,2,1,"Слагаемое",-10,10,4,1],
functions:["Графики функций","Коэффициент a",-3,3,1,.5,"Смещение b",-6,6,0,.5],
geometry:["Планиметрия","Угол, °",20,150,60,5,"Масштаб",.5,3,1,.25],
area:["Площадь","Длина",1,9,4,.5,"Ширина",1,9,3,.5],
sequence:["Последовательности","Первый член",-6,12,2,1,"Разность",-5,7,3,1],
stats:["Статистика","Успехов",0,12,4,1,"Испытаний",1,12,10,1],
trig:["Тригонометрия","Угол, °",0,360,60,5,"Амплитуда",.5,3,1,.25],
spatial:["Стереометрия","Ребро",1,8,4,.5,"Высота",1,8,3,.5],
derivative:["Производная","Точка",-4,4,1,.25,"Коэффициент",.5,2,1,.25],
integral:["Интеграл","Левая граница",-3,2,0,.25,"Правая граница",.5,5,3,.25]
};
function pick(topic,subject){
const t=String(topic).toLowerCase();
if(/производн|дифференцир|экстремум/.test(t))return "derivative";
if(/интеграл|первообразн|криволинейн/.test(t))return "integral";
if(/тригонометр|синус|косинус|тангенс/.test(t))return "trig";
if(/стереометр|пространств|многогран|призм|пирамид|цилиндр|конус|шар|сфер|плоскост|сечени|поверхност|объ[её]м/.test(t))return "spatial";
if(/вероятност|статист|комбинатор|перестанов|сочетани|медиан|диаграмм|частот/.test(t))return "stats";
if(/прогресси|последовательност|индукци/.test(t))return "sequence";
if(/дроб|процент|пропорц|отношени|масштаб|десятичн/.test(t))return "fractions";
if(/функц|график|парабол|показательн|логарифм|степенн/.test(t))return "functions";
if(/уравнен|неравен|систем|дискриминант/.test(t))return "equations";
if(/площад|периметр/.test(t))return "area";
if(subject==="geometry"||/геометр|угл|треугольн|окружност|вектор|симметр|поворот|гомотет|параллельн|перпендикулярн|фигур|подоби/.test(t))return "geometry";
return "number";
}
const fmt=n=>Number.isFinite(n)?String(Number(n.toFixed(2))):"—";
const line=(x,y,X,Y,c="#7286a9")=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="2"/>';
const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" font-size="16" fill="#283b59">'+t+'</text>';
const dot=(x,y,c="#2563eb")=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+c+'"/>';
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="#bdcee6"/>';
function axes(){let s=line(380,18,380,382)+line(20,200,740,200);for(let i=40;i<740;i+=40)s+=line(i,20,i,380,"#e7edf6");for(let j=40;j<380;j+=40)s+=line(20,j,740,j,"#e7edf6");return s}
function plot(f,start=-8,end=8,color="#2563eb"){let d="",on=false;for(let i=0;i<=220;i++){const x=start+(end-start)*i/220,y=f(x);if(!Number.isFinite(y)||Math.abs(y)>25){on=false;continue}d+=(on?"L":"M")+(380+x*38).toFixed(1)+","+(200-y*23).toFixed(1);on=true}return '<path d="'+d+'" stroke="'+color+'" fill="none" stroke-width="3.5"/>'}
function polygon(pts,color="#dce9ff"){return '<polygon points="'+pts.map(p=>p.join(",")).join(" ")+'" stroke="#315fd1" stroke-width="3" fill="'+color+'"/>'}
function render(kind,v,topic){
const a=v.a,b=v.b;let s="",formula="",metrics=[],note="";
if(kind==="number"){s=line(70,200,690,200);for(let i=-10;i<=10;i++){s+=line(380+i*29,193,380+i*29,208);if(i%2===0)s+=label(373+i*29,234,i)}s+=dot(380+a*29,200)+dot(380+b*29,200,"#e87845");formula="|a − b| = "+fmt(Math.abs(a-b));metrics=[["Расстояние",fmt(Math.abs(a-b))],["Сумма",fmt(a+b)]]}
else if(kind==="fractions"){const d=Math.max(2,Math.round(b)),n=Math.min(d,Math.round(a));for(let i=0;i<d;i++)s+=rect(65+i*620/d,150,620/d-3,90,i<n?"#7564d8":"#edf2fa");formula=n+"/"+d+" = "+fmt(100*n/d)+"%";metrics=[["Доля",fmt(n/d)],["Процент",fmt(100*n/d)+"%"]]}
else if(kind==="equations"){s=axes()+plot(x=>a*x+b);const root=a===0?NaN:-b/a;if(Number.isFinite(root)&&Math.abs(root)<9)s+=dot(380+root*38,200,"#e87845");formula="ax + b = 0";metrics=[["a",fmt(a)],["Корень",a===0?(b===0?"Все x":"Нет"):fmt(root)]]}
else if(kind==="functions"){const t=String(topic).toLowerCase();let f=x=>a*x+b;formula="y = ax + b";if(/квадрат|парабол/.test(t)){f=x=>a*x*x+b;formula="y = ax² + b"}else if(/синус|косинус/.test(t)){f=x=>a*Math.sin(x)+b;formula="y = a sin(x)+b"}else if(/логарифм/.test(t)){f=x=>x>0?a*Math.log(x)+b:NaN;formula="y = a ln(x)+b"}else if(/показательн/.test(t)){f=x=>Math.pow(1.5+Math.abs(a),x/2)+b;formula="y = q^(x/2)+b"}s=axes()+plot(f);metrics=[["f(0)",fmt(f(0))],["f(1)",fmt(f(1))]]}
else if(kind==="geometry"){const rad=a*Math.PI/180,k=b*100,pts=[[225,300],[225+k,300],[225+k*Math.cos(rad),300-k*Math.sin(rad)]];s=polygon(pts)+pts.map((p,i)=>dot(p[0],p[1])+label(p[0]+10,p[1]-9,"ABC"[i])).join("");formula="∠A = "+fmt(a)+"°";metrics=[["k",fmt(b)],["Площадь",fmt(b*b*Math.sin(rad)/2)]]}
else if(kind==="area"){s=rect(380-a*20,250-b*20,a*40,b*40,"#d6e7ff");formula="S = a×b";metrics=[["Площадь",fmt(a*b)],["Периметр",fmt(2*(a+b))]]}
else if(kind==="sequence"){const z=Array.from({length:8},(_,i)=>a+i*b),lo=Math.min(...z),hi=Math.max(...z),delta=Math.max(1,hi-lo);s=line(50,325,710,325);z.forEach((n,i)=>{const x=85+i*85,y=290-(n-lo)/delta*200;s+=line(x,325,x,y)+dot(x,y)+label(x-12,y-12,fmt(n))});formula="aₙ = a₁+(n−1)d";metrics=[["a₈",fmt(z[7])],["S₈",fmt(z.reduce((x,y)=>x+y,0))]]}
else if(kind==="stats"){const d=Math.max(1,Math.round(b)),n=Math.min(d,Math.round(a));for(let i=0;i<d;i++)s+=rect(65+i*52,145,44,75,i<n?"#7564d8":"#e8edf6");formula="p = k/n";metrics=[["Частота",fmt(n/d)],["Процент",fmt(n/d*100)+"%"]]}
else if(kind==="trig"){const r=a*Math.PI/180,x=300+135*Math.cos(r),y=210-135*Math.sin(r);s='<circle cx="300" cy="210" r="135" fill="none" stroke="#7992bb" stroke-width="2"/>'+line(130,210,480,210)+line(300,35,300,385)+line(300,210,x,y,"#2563eb")+dot(x,y)+label(490,140,"sin = "+fmt(Math.sin(r)))+label(490,180,"cos = "+fmt(Math.cos(r)));formula="sin²α+cos²α=1";metrics=[["Угол",fmt(a)+"°"],["Амплитуда·sin",fmt(b*Math.sin(r))]]}
else if(kind==="spatial"){const x=280,y=280,w=a*36,h=b*36;const A=[x-w/2,y],B=[x+w/2,y],C=[x+w/2,y-h],D=[x-w/2,y-h],F=[B[0]+76,B[1]-48],G=[C[0]+76,C[1]-48],H=[D[0]+76,D[1]-48];s=polygon([D,C,G,H],"#c6e5ff")+polygon([A,B,C,D])+polygon([B,F,G,C],"#acd1f6");formula="V = a²h";metrics=[["Объём",fmt(a*a*b)],["Площадь поверхности",fmt(2*a*a+4*a*b)]]}
else if(kind==="derivative"){const f=x=>b*x*x,k=2*b*a;s=axes()+plot(f,-4,4)+plot(x=>f(a)+k*(x-a),-8,8,"#e87845")+dot(380+a*38,200-f(a)*23,"#e87845");formula="f′(x₀)=2ax₀";metrics=[["Наклон касательной",fmt(k)],["f(x₀)",fmt(f(a))]]}
else if(kind==="integral"){const l=Math.min(a,b),r=Math.max(a,b),f=x=>1+.2*x*x;s=axes();let d="M"+(380+l*38)+",200";for(let i=0;i<=80;i++){const x=l+(r-l)*i/80;d+=" L"+(380+x*38).toFixed(1)+","+(200-f(x)*23).toFixed(1)}d+=" L"+(380+r*38)+",200 Z";s+='<path d="'+d+'" fill="#a6b9f8" opacity=".7"/>'+plot(f);formula="∫ (1+0.2x²) dx";metrics=[["От",fmt(l)],["До",fmt(r)],["Интеграл",fmt(r-l+(r*r*r-l*l*l)/15)]]}
return{svg:'<svg viewBox="0 0 760 400" role="img" aria-label="Интерактивная математическая модель">'+s+'</svg>',formula,metrics,note};
}
window.MAcademyLabEngines={families,pick,render};
})();