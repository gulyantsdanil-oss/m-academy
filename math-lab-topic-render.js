/* Topic-specific numeric experiments. Shared SVG drawing primitives, individual mathematical properties. */
(function(){
"use strict";
const B=window.MAcademyLabEngines,pi=Math.PI,fmt=n=>Number.isFinite(n)?String(Number(n.toFixed(3))):"—";
const P={
natural:["Число a",-10,10,2,1,"Число b",-10,10,5,1],numberOrder:["Число a",-10,10,2,1,"Число b",-10,10,5,1],integerOps:["Число a",-10,10,2,1,"Число b",-10,10,5,1],numberAbs:["Число a",-10,10,-4,1,"Число b",-10,10,5,1],
interval:["Левая граница",-9,8,-2,1,"Правая граница",-8,9,5,1],periodic:["Период, число",1,99,27,1,"Сдвиг",0,6,0,1],fractionOps:["Числитель",1,12,3,1,"Знаменатель",2,12,8,1],percent:["Процент",0,100,25,5,"Число",1,100,80,1],
mean:["Число a",0,20,6,1,"Число b",0,20,10,1],set:["Размер A",1,10,5,1,"Начало B",1,10,3,1],motion:["Скорость",1,20,6,1,"Время",1,10,4,1],
power:["Основание",-4,4,2,1,"Показатель",1,7,3,1],polynomial:["Коэффициент a",-5,5,2,1,"Число b",-5,5,3,1],root:["Подкоренное число",0,100,16,1,"Индекс n",2,5,2,1],
quadraticEq:["Коэффициент p",-6,6,-5,1,"Свободный член q",-9,9,6,1],complex:["Действительная часть",-8,8,3,1,"Мнимая часть",-8,8,4,1],
limit:["Точка x₀",0,3,1,.05,"Сдвиг b",-4,4,0,.5],
rounding:["Число",0,99,12.56,.01,"Разряд (0=целые; 1=десятые)",0,1,1,1],
triangleAngles:["Первый угол A",20,100,55,5,"Второй угол B",20,65,65,5],
logEquation:["Основание логарифма",1.5,5,2,.5,"Правая часть",0,4,3,.5],
expEquation:["Основание",1.5,5,2,.5,"Правая часть",1,32,8,1],
radicalEquation:["Правая часть",0,12,3,.5,"Сдвиг под корнем",-8,8,4,1],
circlePolygon:["Число сторон n",3,12,6,1,"Радиус",1,7,4,.5],
inequality:["Граница a",-8,8,-2,1,"Граница b",-8,8,4,1],equation:["Коэффициент a",-5,5,2,1,"Слагаемое b",-10,10,4,1],system:["b₁",-8,8,2,1,"b₂",-8,8,6,1],
rationalFunction:["Числитель k",-5,5,2,1,"Вертикальный сдвиг",-4,4,0,1],graphPower:["Коэффициент a",-3,3,1,.5,"Смещение b",-7,7,-3,.5],
graphTransforms:["Сдвиг по x",-5,5,2,.5,"Сдвиг по y",-6,6,1,.5],log:["Множитель a",.5,3,1,.25,"Вертикальный сдвиг",-5,5,0,.5],
exp:["Основание",.5,4,2,.25,"Сдвиг",-4,4,0,.5],
anglePair:["Угол α",10,170,60,5,"Угол β",10,170,120,5],angle:["Угол, °",10,170,60,5,"Длина луча",1,5,3,.5],parallel:["Угол, °",15,165,60,5,"Сдвиг",-.5,.5,0,.1],
triangleCongruence:["Сторона a",1,8,4,.5,"Сторона b / угол B",1,8,3,.5],triangleSimilarity:["Сторона",1,7,3,.5,"Коэффициент k",.5,2.5,1.5,.25],
pythagorean:["Катет a",1,9,3,.5,"Катет b",1,9,4,.5],vector:["x-компонента",-8,8,3,1,"y-компонента",-8,8,4,1],
transform:["Угол поворота, °",-180,180,90,15,"Масштаб / сдвиг",.5,3,1.5,.25],
symmetry:["Координата x",-6,6,3,1,"Координата y",-6,6,4,1],
translation:["Сдвиг Δx",-6,6,2,1,"Сдвиг Δy",-6,6,1,1],
rotation:["Угол поворота, °",-180,180,90,15,"Центр Cx",-3,3,0,.5],
homothety:["Коэффициент k",.25,3,1.5,.25,"Центр Cx",-3,3,0,.5],
circleAngles:["Центральный угол",20,320,100,10,"Радиус",1,7,4,.5],circle:["Радиус",1,9,4,.5,"Угол сектора",30,360,90,15],circleMeasure:["Первый радиус r₁",1,9,3,.5,"Второй радиус r₂",1,9,6,.5],
areaTriangle:["Основание",1,9,6,.5,"Высота",1,9,4,.5],triangle:["Сторона a",1,9,5,.5,"Сторона b",1,9,4,.5],
polygon:["Основание",1,8,5,.5,"Высота",1,8,3,.5],construction:["Координата x",-5,5,2,.5,"Координата y",-5,5,3,.5],
spaceAngles:["Угол между прямыми",10,170,60,5,"Длина ребра",1,8,4,.5],spatialCoord:["Δx",-6,6,3,1,"Δy",-6,6,4,1],
solid:["Радиус / ребро",1,7,3,.5,"Высота",1,9,5,.5],
permutations:["Число объектов n",2,9,5,1,"Выбор k",1,8,3,1],probability:["Благоприятных случаев",0,12,3,1,"Всего случаев",1,12,10,1],
statistics:["Первое наблюдение",0,20,6,1,"Второе наблюдение",0,20,10,1],
geomSeq:["Первый член",-6,9,2,1,"Знаменатель q",.25,3,1.5,.25],arithSeq:["Первый член",-10,10,2,1,"Разность d",-6,6,3,1],
trigEquation:["Значение синуса",-1,1,.5,.1,"Угол, °",0,360,60,5],trig:["Угол, °",0,360,60,5,"Амплитуда",.5,3,1,.25],
derivative:["Точка x₀",-4,4,1,.25,"Коэффициент",.5,2,1,.25],integral:["Нижняя граница",-3,2,0,.25,"Верхняя граница",.5,5,3,.25],
applied:["Величина a",1,12,4,1,"Величина b",1,12,6,1]
};
function parameters(topic){
 const d=(P[topic.mode]||B.families[B.pick(topic.topic,topic.subject)].slice(1)).slice();
 if(topic.grade===5&&["natural","numberOrder","integerOps"].includes(topic.mode)){d[1]=0;d[2]=10;d[3]=2;d[6]=0;d[7]=10;d[8]=5;}
 if(topic.grade===8&&topic.subject==="algebra"&&topic.mode==="root"){d[5]="Показатель корня (n=2)";d[6]=2;d[7]=2;d[8]=2;d[9]=1;}
 if(topic.mode==="triangleCongruence"&&/второй признак/.test(topic.topic.toLowerCase())){d[5]="Второй угол B, °";d[6]=25;d[7]=95;d[8]=65;d[9]=5;}
 if(topic.mode==="triangleCongruence"&&!/второй признак/.test(topic.topic.toLowerCase()))d[5]="Сторона b";
 if(topic.mode==="function"&&/прямая пропорциональность/.test(topic.topic.toLowerCase())){d[1]=0;d[2]=5;d[3]=2;d[5]="Аргумент x";d[6]=0;d[7]=10;d[8]=3;d[9]=.5;}
 if(topic.mode==="rationalFunction"&&/обратная пропорциональность|y=k\/x/.test(topic.topic.toLowerCase())){d[5]="Аргумент x (x≠0)";d[6]=-8;d[7]=8;d[8]=2;d[9]=.5;}
 return d;
}
function metric(k,v){return [k,String(v)]}
const line=(x,y,X,Y,c="#536ba5",width=2)=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+width+'"/>';
const label=(x,y,v,c="#273b59")=>'<text x="'+x+'" y="'+y+'" font-size="16" fill="'+c+'">'+v+'</text>';
const dot=(x,y,c="#2563eb")=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+c+'"/>';
const poly=(p,fill="#dce6ff")=>'<polygon points="'+p.map(v=>v.join(",")).join(" ")+'" fill="'+fill+'" stroke="#315dd1" stroke-width="3"/>';
function picture(mode,a,b,t,base){
 let svg=null;
 if(mode==="rounding"){
 svg='<rect x="140" y="135" width="480" height="120" rx="12" fill="#edf2ff" stroke="#b5caef" stroke-width="3"/>'+label(185,208,"x = "+fmt(a), "#2455bd")+label(390,208,b===0?"До единиц":"До десятых", "#d67a38");
 }else if(mode==="triangleAngles"){
 const A=a,B=b,C=180-A-B,rad=pi/180,ax=230,ay=315;
 const L=Math.min(200,255*Math.sin(C*rad)/Math.sin(B*rad)),AC=L*Math.sin(B*rad)/Math.sin(C*rad);
 const cx=ax+AC*Math.cos(A*rad),cy=ay-AC*Math.sin(A*rad);
 svg=poly([[ax,ay],[ax+L,ay],[cx,cy]])+label(ax+12,ay-10,"A")+label(ax+L-30,ay-10,"B")+label(cx+7,cy-10,"C");
 }else if(mode==="logEquation"||mode==="expEquation"||mode==="radicalEquation"){
 const fun=mode==="logEquation"?x=>x>0?Math.log(x)/Math.log(a):NaN:mode==="expEquation"?x=>a**x:x=>x+b>=0?Math.sqrt(x+b):NaN;
 svg=coordinatePlot(fun,()=>mode==="expEquation"?b:mode==="logEquation"?b:a);
 }else if(mode==="circlePolygon"){
 const n=Math.max(3,Math.round(a)),r=35+25*b;
 const pts=Array.from({length:n},(_,i)=>[370+r*Math.cos(2*pi*i/n-pi/2),205+r*Math.sin(2*pi*i/n-pi/2)]);
 svg='<circle cx="370" cy="205" r="'+r+'" stroke="#8e9fbd" fill="none" stroke-width="2"/>'+poly(pts,"#d6e8ff");
 }else if(mode==="limit"){
 const x0=a,f=x=>(x*x-1)/(x-1)+b;
 svg=coordinatePlot(x=>Math.abs(x-1)<.001?NaN:f(x));
 svg+='<circle cx="'+(380+39)+'" cy="'+(210-(2+b)*21)+'" r="7" fill="white" stroke="#df783a" stroke-width="3"/>';
 if(Math.abs(x0-1)>1e-9)svg+=dot(380+x0*39,210-(x0+1+b)*21);
 }else if(["interval","inequality"].includes(mode)){
 const l=Math.min(a,b),r=Math.max(a,b),X=v=>380+v*31;
 svg=line(65,200,695,200,"#788cad",2)+line(X(l),200,X(r),200,"#7656e2",7);
 for(let n=-9;n<=9;n+=3)svg+=label(X(n)-9,233,n);
 svg+=dot(X(l),200,"#7656e2")+dot(X(r),200,"#7656e2");
 }else if(["quadraticEq","graphPower","graphTransforms"].includes(mode)){
 const fn=mode==="graphTransforms"?x=>(x-a)**2+b:mode==="quadraticEq"?x=>x*x+a*x+b:x=>a*x*x+b;
 svg=coordinatePlot(fn);
 }else if(mode==="system"){svg=coordinatePlot(x=>x+a,x=>-x+b)}
 else if(mode==="rationalFunction"){
 const inv=/обратная пропорциональность|y=k\/x/.test(t.toLowerCase());
 svg=coordinatePlot(x=>Math.abs(x)<.01?NaN:a/x+(inv?0:b));
 }
 else if(mode==="log"){svg=coordinatePlot(x=>x<=0?NaN:a*Math.log(x)+b)}
 else if(mode==="exp"){svg=coordinatePlot(x=>Math.pow(a,x/2)+b)}
 else if(mode==="function"&&/прямая пропорциональность/.test(t.toLowerCase())){
 svg=coordinatePlot(x=>a*x)+dot(380+b*39,210-a*b*21,"#e77842");
 }else if(mode==="pythagorean"){
 const k=32,A=[230,310],B=[230+a*k,310],C=[230,310-b*k];
 svg=poly([A,B,C])+line(A[0]+17,A[1],A[0]+17,A[1]-17)+line(A[0]+17,A[1]-17,A[0],A[1]-17);
 svg+=label(240+a*k/2,336,fmt(a))+label(193,310-b*k/2,fmt(b))+label(272+a*k/2,307-b*k/2,"c");
 }else if(mode==="polygon"||mode==="areaTriangle"){
 const trap=/трапеци/.test(t.toLowerCase()),rhombus=/ромб/.test(t.toLowerCase()),triangle=mode==="areaTriangle"&&!/параллелограмм|прямоугольник|трапеци/.test(t.toLowerCase());
 const w=Math.min(340,60*a),h=Math.min(260,32*b),x=360,y=310;
 svg=trap?poly([[x-w/2,y],[x+w/2,y],[x+w/4,y-h],[x-w/4,y-h]]):rhombus?poly([[x,y-h/2],[x+w/2,y],[x,y+h/2],[x-w/2,y]]):triangle?poly([[x-w/2,y],[x+w/2,y],[x,y-h]]):poly([[x-w/2,y],[x+w/2,y],[x+w/2-35,y-h],[x-w/2-35,y-h]]);
 }else if(mode==="triangleCongruence"||mode==="triangleSimilarity"){
 const low=t.toLowerCase(),second=mode==="triangleCongruence"&&/второй признак/.test(low),third=mode==="triangleCongruence"&&/третий признак/.test(low),k=mode==="triangleSimilarity"?b:1;
 let sx=a*31,xx=0,yy=0;
 if(second){const A=45*pi/180,B=b*pi/180,C=pi-A-B;const dist=sx*Math.sin(B)/Math.sin(C);xx=dist*Math.cos(A);yy=dist*Math.sin(A);}
 else if(third){xx=0;yy=b*31;}
 else{xx=(mode==="triangleSimilarity"?a*21:b*31)*Math.cos(pi/3);yy=(mode==="triangleSimilarity"?a*21:b*31)*Math.sin(pi/3);}
 const A=[[100,320],[100+sx,320],[100+xx,320-yy]];
 const B=[[420,320],[420+sx*k,320],[420+xx*k,320-yy*k]];
 svg=poly(A)+poly(B,"#ffe8dd")+label(115,370,"ABC")+label(455,370,"A′B′C′");
 }else if(mode==="vector"||mode==="spatialCoord"){
 svg=line(70,310,700,310)+line(310,35,310,385);svg+=line(310,310,310+a*34,310-b*34,"#e17a47",4)+dot(310+a*34,310-b*34);
 }else if(["symmetry","translation","rotation","homothety"].includes(mode)){
 const x=350,y=210,scale=23;
 if(mode==="symmetry"){
  const X=x+a*scale,Y=y-b*scale;
  svg=line(80,y,690,y)+line(x,25,x,380)+dot(X,Y)+dot(2*x-X,Y,"#e57a43")+dot(X,2*y-Y,"#7d5bd1")+dot(2*x-X,2*y-Y,"#168c80");
  svg+=label(X+10,Y-10,"P")+label(2*x-X+10,Y-10,"Oy")+label(X+10,2*y-Y-10,"Ox")+label(2*x-X+10,2*y-Y-10,"O");
 }else{
  const center=[x+(mode==="translation"?0:b*scale),y],t=[[65,10],[120,10],[82,-55]],original=t.map(([X,Y])=>[center[0]+X,center[1]+Y]);
  let image;
  if(mode==="translation")image=original.map(([X,Y])=>[X+a*scale,Y-b*scale]);
  else if(mode==="rotation"){
   const c=Math.cos(a*pi/180),si=Math.sin(a*pi/180);
   image=original.map(([X,Y])=>[center[0]+(X-center[0])*c+(Y-center[1])*si,center[1]-(X-center[0])*si+(Y-center[1])*c]);
  }else image=original.map(([X,Y])=>[center[0]+a*(X-center[0]),center[1]+a*(Y-center[1])]);
  svg=poly(original)+poly(image,"#ffe3d4")+dot(center[0],center[1],"#157f88")+label(center[0]+7,center[1]-7,"O");
 }
 }else if(mode==="transform"){
 const ang=a*Math.PI/180,c=Math.cos(ang),s=Math.sin(ang),scale=b,p=[[90,0],[0,-70],[-60,0]],center=[370,205];
 const old=p.map(([x,y])=>[center[0]+x,center[1]+y]);
 const fresh=p.map(([x,y])=>[center[0]+scale*(x*c+y*s),center[1]+scale*(-x*s+y*c)]);
 svg=poly(old)+poly(fresh,"#f9dece");
 }else if(mode==="circleMeasure"){
 const r1=a*14,r2=b*14;
 svg='<circle cx="235" cy="205" r="'+r1+'" stroke="#315fd1" fill="#dfebff" stroke-width="3"/><circle cx="515" cy="205" r="'+r2+'" stroke="#d97843" fill="#ffeadc" stroke-width="3"/>'+label(225,365,"r₁="+fmt(a))+label(505,365,"r₂="+fmt(b));
 }else if(mode==="circleAngles"||mode==="circle"){
 const r=120,A=[360,205],ang=a*Math.PI/180;
 svg='<circle cx="360" cy="205" r="'+r+'" fill="#e6efff" stroke="#3666c4" stroke-width="3"/>'+line(360,205,480,205)+line(360,205,360+r*Math.cos(ang),205-r*Math.sin(ang));
 svg+=dot(360,205)+dot(360+r*Math.cos(ang),205-r*Math.sin(ang),"#e77e42");
 }else if(mode==="angle"||mode==="anglePair"||mode==="parallel"){
 const rad=a*Math.PI/180;
 if(mode==="parallel")svg=line(60,130,700,130)+line(60,300,700,300)+line(260,370,260+190*Math.cos(rad),370-360*Math.sin(rad),"#e77e42",3);
 else svg=line(260,280,540,280)+line(260,280,260+250*Math.cos(rad),280-250*Math.sin(rad),"#e77e42",3)+dot(260,280);
 }else if(mode==="numberAbs"||mode==="numberOrder"||mode==="natural"||mode==="integerOps"){
 svg=line(60,210,700,210);for(let n=-10;n<=10;n+=2)svg+=line(370+n*29,205,370+n*29,215)+label(365+n*29,241,n);
 svg+=dot(370+a*29,210)+dot(370+b*29,210,"#e77942");
 }else if(mode==="solid"||mode==="spaceAngles"){
 const sphere=/сфер|шар/.test(t.toLowerCase()),cone=/конус/.test(t.toLowerCase()),cylinder=/цилиндр|тел вращения|тела вращения/.test(t.toLowerCase()),pyramid=/пирамид/.test(t.toLowerCase());
 const r=55+a*11,h=60+b*19,x=365,y=315;
 if(sphere){
  svg='<circle cx="'+x+'" cy="210" r="'+r+'" fill="#deecff" stroke="#315fd1" stroke-width="3"/><ellipse cx="'+x+'" cy="210" rx="'+r+'" ry="'+(r*.25)+'" fill="none" stroke="#7c9ed0" stroke-width="2"/>'+line(x,210,x+r,210,"#e5814a",3);
 }else if(cone){
  svg='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+(r*.27)+'" fill="#bed5fa" stroke="#315fd1" stroke-width="2"/>'+poly([[x,y-h],[x-r,y],[x+r,y]],"#dce9ff");
 }else if(cylinder){
  svg='<rect x="'+(x-r)+'" y="'+(y-h)+'" width="'+(2*r)+'" height="'+h+'" fill="#dce9ff" stroke="#315fd1" stroke-width="2"/><ellipse cx="'+x+'" cy="'+(y-h)+'" rx="'+r+'" ry="'+r*.27+'" fill="#a6cafa" stroke="#315fd1" stroke-width="2"/><ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+r*.27+'" fill="none" stroke="#315fd1" stroke-width="2"/>';
 }else if(pyramid){
  svg=poly([[x-r,y],[x,y+35],[x+r,y],[x,y-35]],"#c7ddff")+poly([[x,y-h],[x-r,y],[x,y+35]],"#deeaff")+poly([[x,y-h],[x,y+35],[x+r,y]],"#afcdf6");
 }else{
  svg=poly([[x-r,y],[x,y+35],[x+r,y],[x,y-35]],"#c7ddff")+poly([[x-r,y-h],[x+r,y-h],[x+r,y],[x-r,y]],"#deeaff")+poly([[x,y+35-h],[x+r,y-h],[x+r,y],[x,y+35]],"#b4d2f8");
 }
 }else if(mode==="geomSeq"||mode==="arithSeq"){
 const values=Array.from({length:7},(_,i)=>mode==="geomSeq"?a*b**i:a+i*b);const max=Math.max(...values),min=Math.min(...values),range=Math.max(1,max-min);
 svg=line(60,350,710,350);
 values.forEach((n,i)=>{const x=95+i*88,y=325-250*(n-min)/range;svg+=line(x,350,x,y,"#bdc7e6")+dot(x,y)+label(x-10,y-13,fmt(n))});
 }else if(mode==="probability"&&/геометрическая вероятность/.test(t.toLowerCase())){
 const r=110;
 svg='<rect x="255" y="90" width="'+(2*r)+'" height="'+(2*r)+'" fill="#edf2ff" stroke="#315fd1" stroke-width="2"/><circle cx="365" cy="200" r="'+r+'" fill="#b3d0ff" stroke="#2861cc" stroke-width="3"/>'+label(500,180,"P=π/4","#3152a3");
 }else if(mode==="periodic"){
 svg='<rect x="150" y="145" width="460" height="115" rx="14" stroke="#b3c5ef" stroke-width="2" fill="#eaf0ff"/>'+label(180,217,"Период = "+Math.abs(Math.round(a))+"; 0,("+Math.abs(Math.round(a))+")", "#244baf");
 }else if(mode==="trigEquation"){
 const threshold=Math.max(-1,Math.min(1,a)),angle=Math.asin(threshold),x=365+125*Math.sqrt(Math.max(0,1-threshold*threshold)),y=200-125*threshold;
 svg='<circle cx="365" cy="200" r="125" stroke="#7196c9" stroke-width="3" fill="#e5f0ff"/>'+line(230,y,505,y,"#e78043",3)+line(240,200,490,200)+line(365,62,365,338)+dot(x,y,"#e78043");
 svg+=label(530,160,(/неравен/.test(t.toLowerCase())?"sin x > ":"sin x = ")+fmt(threshold));
 }else if(mode==="complex"){
 svg=line(60,210,700,210)+line(365,20,365,380)+line(365,210,365+a*35,210-b*32,"#e77e42",4)+dot(365+a*35,210-b*32);
 }else if(mode==="statistics"||mode==="mean"||mode==="probability"||mode==="permutations"){
 svg='<rect x="100" y="'+(310-a*8)+'" width="150" height="'+(a*8)+'" fill="#745cda"/><rect x="360" y="'+(310-b*8)+'" width="150" height="'+(b*8)+'" fill="#93aff2"/>'+line(70,310,690,310);
 svg+=label(130,343,"A = "+fmt(a))+label(400,343,"B = "+fmt(b));
 }else if(mode==="motion"||mode==="applied"||mode==="percent"){
 svg='<rect x="90" y="155" width="580" height="80" rx="10" fill="#e6ecff"/><rect x="90" y="155" width="'+(580*Math.min(1,Math.max(0,mode==="percent"?a/100:a*b/200)))+'" height="80" rx="10" fill="#7d6bd9"/>';
 }else if(mode==="polynomial"||mode==="power"||mode==="root"){
 const f=mode==="power"?x=>a**Math.max(1,Math.round(b)):mode==="root"?x=>Math.sqrt(Math.max(0,x)):x=>(x+a)*(x+b);
 svg=coordinatePlot(f,undefined,mode==="power"?true:false);
 }
 if(svg===null)return base.svg;
 return '<svg viewBox="0 0 760 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Тематический математический эксперимент">'+svg+'</svg>';
}
function coordinatePlot(f,g,constant=false){
 let svg=line(380,20,380,385)+line(20,210,740,210);
 for(let x=60;x<740;x+=60)svg+=line(x,20,x,385,"#eaf0f7",1);
 function path(fn,color){
  let d="",started=false;
  for(let i=0;i<=280;i++){const x=-8+i*16/280,y=fn(x);if(!Number.isFinite(y)||Math.abs(y)>23){started=false;continue}d+=(started?"L":"M")+(380+x*39).toFixed(1)+","+(210-y*21).toFixed(1);started=true}
  return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="3.5"/>';
 }
 svg+=path(f,"#2563eb");if(g)svg+=path(g,"#f1834b");return svg;
}
function compute(topic,v){
 const {mode}=topic,a=v.a,b=v.b,t=topic.topic.toLowerCase();let f="",m=[],note="";
 const set=(formula,entries,n="")=>{f=formula;m=entries;note=n};
 switch(mode){
 case "rounding":{
 const digits=Math.round(b),scale=10**digits;
 const rounded=Math.round((a+Number.EPSILON)*scale)/scale;
 set("Округление числа "+fmt(a)+" до "+(digits===0?"единиц":"десятых"),[metric("Результат",fmt(rounded)),metric("Погрешность",fmt(rounded-a))],"Используется обычное школьное округление положительных чисел.");
 break}
 case "triangleAngles":{
 const B=b,C=180-a-b;
 set("∠A + ∠B + ∠C = 180°",[metric("Угол A",fmt(a)+"°"),metric("Угол B",fmt(B)+"°"),metric("Угол C",fmt(C)+"°")],"Внешний угол при C равен A+B = "+fmt(a+B)+"°.");
 break}
 case "logEquation":{
 const x=a**b;set("logₐ(x) = c  ⇔  x = aᶜ",[metric("Основание a",fmt(a)),metric("c",fmt(b)),metric("Единственный корень x",fmt(x))],"Для действительного логарифма обязательно a>0, a≠1, x>0.");
 break}
 case "expEquation":{
 const x=Math.log(b)/Math.log(a);set("aˣ = b  ⇔  x=logₐ(b)",[metric("Основание",fmt(a)),metric("b",fmt(b)),metric("Корень x",fmt(x))],"В модели a>1 и b>0: найденное значение проверяется подстановкой.");
 break}
 case "radicalEquation":{
 const x=a*a-b;set("√(x+b)=a  ⇔  x=a²−b",[metric("Предполагаемый корень",fmt(x)),metric("Подкоренное x+b",fmt(x+b)),metric("Проверка",fmt(Math.sqrt(x+b)))],"Возведение в квадрат может дать посторонние корни; обязательно проверяйте найденное решение в исходном уравнении.");
 break}
 case "numberOrder":set("a "+(a===b?"=":a>b?">":"<")+" b",[metric("a",a),metric("b",b)]);break;
 case "integerOps":{const op=/вычитан/.test(t)?"−":/умножен/.test(t)?"×":/делен/.test(t)?"÷":"+";set("a "+op+" b = "+fmt(op==="−"?a-b:op==="×"?a*b:op==="÷"?b?a/b:NaN:a+b),[metric("Сумма",fmt(a+b)),metric("Разность",fmt(a-b)),metric("Произведение",fmt(a*b))],op==="÷"&&b===0?"Деление на ноль не определено.":"");break}
 case "natural":set("a = "+fmt(a)+"; b = "+fmt(b),[metric("Расстояние",fmt(Math.abs(b-a))),metric("Сумма",fmt(a+b))]);break;
 case "numberAbs":set("|a| = "+fmt(Math.abs(a)),[metric("Противоположное −a",fmt(-a)),metric("|a − b|",fmt(Math.abs(a-b)))]);break;
 case "interval":case "inequality":set(fmt(Math.min(a,b))+" ≤ x ≤ "+fmt(Math.max(a,b)),[metric("Левая граница",fmt(Math.min(a,b))),metric("Правая граница",fmt(Math.max(a,b)))],"Границы включены в модель; для строгих неравенств используются пустые точки.");break;
 case "periodic":{const n=Math.abs(Math.round(a))%100,d=n>=10?99:9;set("0,("+n+") = "+n+"/"+d,[metric("Период",n),metric("Значение",fmt(n/d))],"Периодически повторяется весь указанный блок цифр.");break}
 case "fractionOps":{
 const den=Math.max(1,Math.round(b)),num=Math.round(a),sum=(num+1)/den,diff=(num-1)/den,mult=num/(2*den),div=2*num/den;
 const op=/сложени/.test(t)?"sum":/вычитани/.test(t)?"difference":/умножени/.test(t)?"product":/делени/.test(t)?"quotient":"fraction";
 const result=op==="sum"?sum:op==="difference"?diff:op==="product"?mult:op==="quotient"?div:num/den;
 set(op==="sum"?"a/b + 1/b = (a+1)/b":op==="difference"?"a/b − 1/b = (a−1)/b":op==="product"?"a/b × 1/2 = a/(2b)":op==="quotient"?"a/b ÷ 1/2 = 2a/b":"a/b = "+num+"/"+den,
 [metric("Значение",fmt(result)),metric("Проценты",fmt(100*result)+"%")],"Для операции используется фиксированная вторая дробь 1/b или 1/2.");
 break}
 case "percent":{
 const inverse=/нахождение числа по проценту/.test(t);
 set(inverse?"Целое = часть / (p/100)":fmt(a)+"% от "+fmt(b)+" = "+fmt(a*b/100),
 [metric(inverse?"Исходное целое":"Часть",inverse?(a===0?"Не определено":fmt(100*b/a)):fmt(a*b/100)),metric("Процент",fmt(a)+"%")],
 inverse&&a===0?"По нулевому проценту восстановить целое нельзя.":"");
 break}
 case "mean":case "statistics":set("x̄ = (a + b)/2",[metric("Среднее",fmt((a+b)/2)),metric("Разброс",fmt(Math.abs(a-b)))]);break;
 case "set":{const A=Array.from({length:Math.round(a)},(_,i)=>i+1),B=[Math.round(b),Math.round(b)+1,Math.round(b)+2],common=A.filter(x=>B.includes(x));set("A ∩ B = {"+common.join(", ")+"}",[metric("|A|",A.length),metric("|B|",B.length),metric("|A ∩ B|",common.length)]);break}
 case "motion":case "applied":set("s = v·t",[metric("Расстояние s",fmt(a*b)),metric("Скорость v",fmt(a)),metric("Время t",fmt(b))]);break;
 case "power":set(fmt(a)+"^"+Math.round(b)+" = "+fmt(a**Math.round(b)),[metric("Основание",fmt(a)),metric("Показатель",Math.round(b))]);break;
 case "polynomial":{
 if(/горнера|безу/.test(t)){
  const rem=1+a+b;set("P(x)=x²+ax+b; P(1)="+fmt(rem),[metric("Остаток при делении на x−1",fmt(rem)),metric("Коэффициент x",fmt(a)),metric("b",fmt(b))],"По теореме Безу остаток от деления P(x) на x−1 равен P(1).");
 }else{const val=(a+b)**2;set("(a+b)² = a²+2ab+b²",[metric("Левая часть",fmt(val)),metric("Правая часть",fmt(a*a+2*a*b+b*b))]);}
 break}
 case "root":set("ⁿ√a = a^(1/n)",[metric("Корень",fmt(a**(1/Math.round(b)))),metric("Проверка",fmt((a**(1/Math.round(b)))**Math.round(b)))]);break;
 case "quadraticEq":{
 const D=a*a-4*b,k=D>=0?Math.sqrt(D):NaN,vieta=/виета/.test(t);
 set("x² + px + q = 0",vieta?[metric("x₁+x₂",D<0?"Нет действительных корней":fmt(-a)),metric("x₁·x₂",D<0?"Нет действительных корней":fmt(b)),metric("Дискриминант",fmt(D))]:[metric("D = p²−4q",fmt(D)),metric("x₁",D<0?"Нет действит.":fmt((-a+k)/2)),metric("x₂",D<0?"Нет действит.":fmt((-a-k)/2))],
 vieta?"При D≥0 действительные корни удовлетворяют формулам Виета: x₁+x₂=−p, x₁x₂=q.":"");
 break}
 case "limit":{const fx=x=>x+1+b;set("lim x→1 (x²−1)/(x−1) + b = 2+b",[metric("x₀",fmt(a)),metric("f(x₀)",Math.abs(a-1)<1e-9?"Не определено":fmt(fx(a))),metric("Предел при x→1",fmt(2+b))],"В x=1 исходное дробное выражение не определено, хотя предел существует.");break}
 case "circlePolygon":{const n=Math.round(a),r=b;set("P = 2nr sin(π/n)",[metric("Число сторон",n),metric("Периметр",fmt(2*n*r*Math.sin(pi/n))),metric("Площадь",fmt(n*r*r*Math.sin(2*pi/n)/2))]);break}
 case "complex":set("z = a + bi",[metric("|z|",fmt(Math.hypot(a,b))),metric("Аргумент",fmt(Math.atan2(b,a)*180/pi)+"°")]);break;
 case "equation":set("ax + b = 0",[metric("Решение",a===0?(b===0?"Все x":"Нет"):fmt(-b/a)),metric("Проверка",a===0?"—":fmt(a*(-b/a)+b))]);break;
 case "system":{const x=(b-a)/2,y=x+a;set("y=x+a; y=−x+b",[metric("x",fmt(x)),metric("y",fmt(y))]);break}
 case "rationalFunction":{
 const inv=/обратная пропорциональность|y=k\/x/.test(t);
 set(inv?"y=k/x":"y=k/x+b",inv?[metric("k",fmt(a)),metric("x",fmt(b)),metric("y(x)",Math.abs(b)<1e-9?"Не определено":fmt(a/b))]:[metric("Вертикальная асимптота","x=0"),metric("Горизонтальная асимптота","y="+fmt(b))],
 inv?"Область определения: x≠0.":"Указана специальная форма дробно-линейной функции.");
 break}
 case "graphPower":set("y = ax² + b",[metric("Вершина","(0; "+fmt(b)+")"),metric("Ветви",a>0?"Вверх":a<0?"Вниз":"Прямая")]);break;
 case "graphTransforms":set("y = (x−a)² + b",[metric("Вершина","("+fmt(a)+"; "+fmt(b)+")"),metric("Ось симметрии","x="+fmt(a))]);break;
 case "exp":set("y = aˣ + b",[metric("y(0)",fmt(1+b)),metric("Основание",fmt(a))],a===1?"При a=1 график постоянный.":"");break;
 case "log":set("y = a ln(x) + b",[metric("y(1)",fmt(b)),metric("Область определения","x > 0")]);break;
 case "function":{
 if(/прямая пропорциональность/.test(t))set("y=kx",[metric("k",fmt(a)),metric("x",fmt(b)),metric("y",fmt(a*b))],"График проходит через начало координат.");
 else set("y=ax+b",[metric("f(0)",fmt(b)),metric("f(1)",fmt(a+b))]);
 break}
 case "anglePair":case "angle":set("α + (180°−α) = 180°",[metric("Угол α",fmt(a)+"°"),metric("Смежный",fmt(180-a)+"°")]);break;
 case "parallel":set("Соответствующие углы равны",[metric("α",fmt(a)+"°"),metric("Смежный",fmt(180-a)+"°")]);break;
 case "triangleCongruence":{
 if(/второй признак/.test(t)){
  const C=135-b;
  set("ASA: сторона a и два прилежащих угла 45° и B",[metric("Угол A","45°"),metric("Угол B",fmt(b)+"°"),metric("Угол C",fmt(C)+"°")],"Две пары равных углов и сторона между ними определяют равные треугольники.");
 }else if(/третий признак/.test(t)){
  set("SSS: три попарно равные стороны",[metric("Сторона a",fmt(a)),metric("Сторона b",fmt(b)),metric("Сторона c",fmt(Math.hypot(a,b)))],"В демонстрации третий размер c выбран по теореме Пифагора для прямоугольного треугольника.");
 }else set("SAS: две стороны и угол 60° между ними",[metric("Сторона a",fmt(a)),metric("Сторона b",fmt(b)),metric("Площадь",fmt(a*b*Math.sin(pi/3)/2))]);
 break}
 case "triangleSimilarity":set("Соответствующие длины × k",[metric("Коэффициент",fmt(b)),metric("Площадь ×",fmt(b*b)),metric("Новая сторона",fmt(a*b))]);break;
 case "pythagorean":set("a² + b² = c²",[metric("a²+b²",fmt(a*a+b*b)),metric("c",fmt(Math.hypot(a,b)))]);break;
 case "vector":set("v = (a; b)",[metric("Длина",fmt(Math.hypot(a,b))),metric("Квадрат длины",fmt(a*a+b*b))]);break;
 case "symmetry":set("P=(x;y); Ox=(x;−y); Oy=(−x;y); O=(−x;−y)",
 [metric("Ox, y′",fmt(-b)),metric("Oy, x′",fmt(-a)),metric("Длина OP",fmt(Math.hypot(a,b)))],"Все три вида отражений сохраняют расстояние от начала координат.");
 break;
 case "translation":set("(x′;y′)=(x+Δx;y+Δy)",
 [metric("Δx",fmt(a)),metric("Δy",fmt(b)),metric("Масштаб длин","1")],"Параллельный перенос сохраняет длины, углы и площадь.");
 break;
 case "rotation":set("Поворот на θ="+fmt(a)+"° около O=("+fmt(b)+";0)",
 [metric("Угол θ",fmt(a)+"°"),metric("Масштаб длин","1"),metric("Масштаб площадей","1")],"Поворот сохраняет длины, углы и ориентацию.");
 break;
 case "homothety":set("P′=O+k(P−O)",
 [metric("Коэффициент k",fmt(a)),metric("Масштаб длин",fmt(Math.abs(a))),metric("Масштаб площадей",fmt(a*a))],"Центр O имеет абсциссу "+fmt(b)+". Углы сохраняются, длины умножаются на |k|, площади — на k².");
 break;
 case "transform":set("Поворот на "+fmt(a)+"°, k="+fmt(b),[metric("Угол",fmt(a)+"°"),metric("Масштаб длин",fmt(Math.abs(b))),metric("Масштаб площадей",fmt(b*b))]);break;
 case "circleAngles":set("Вписанный угол = центральный / 2",[metric("Центральный",fmt(a)+"°"),metric("Вписанный",fmt(a/2)+"°")]);break;
 case "circle":set("L=2πr; S=πr²",[metric("Длина",fmt(2*pi*a)),metric("Площадь",fmt(pi*a*a)),metric("Сектор",fmt(pi*a*a*b/360))]);break;
 case "circleMeasure":set("L₁=2πr₁; L₂=2πr₂",[metric("Длина L₁",fmt(2*pi*a)),metric("Длина L₂",fmt(2*pi*b)),metric("L₂/L₁",fmt(b/a))],"Отношение длин окружностей равно отношению их радиусов.");break;
 case "areaTriangle":{const trap=/трапеци/.test(t),par=/параллелограмм|прямоугольник/.test(t);set(trap?"S=(a+a/2)h/2":par?"S=ah":"S=ah/2",[metric("Площадь",fmt(trap?3*a*b/4:par?a*b:a*b/2)),metric("Основание",fmt(a))],"Для трапеции верхнее основание принято равным a/2, h=b.");break}
 case "triangle":{
 const c=Math.sqrt(a*a+b*b-a*b),sin60=Math.sin(pi/3),A=Math.asin(Math.min(1,a*sin60/c)),B=Math.asin(Math.min(1,b*sin60/c));
 const cosines=/косинусов/.test(t),sines=/синусов/.test(t),triangleIneq=/неравенство треугольника/.test(t);
 set(cosines?"c²=a²+b²−2ab cos60°":sines?"a/sinA=b/sinB=c/sin60°":triangleIneq?"|a−b| < c < a+b":"S=ab sin60°/2",
 [metric("Третья сторона c",fmt(c)),metric(sines?"a/sinA":triangleIneq?"|a−b|":"Площадь",fmt(sines?a/Math.sin(A):triangleIneq?Math.abs(a-b):a*b*sin60/2))],
 "Угол между исходными сторонами a и b равен 60°.");
 break}
 case "polygon":{
 const mixed=/прямоугольник ромб квадрат/.test(t),trapezoid=/трапеци/.test(t),rhombus=/ромб/.test(t),square=/квадрат/.test(t)&&!/прямоугольник/.test(t);
 if(mixed){set("Сравнение площадей трёх фигур",[metric("Прямоугольник",fmt(a*b)),metric("Ромб (диагонали a,b)",fmt(a*b/2)),metric("Квадрат (сторона a)",fmt(a*a))]);break}
 const area=trapezoid?3*a*b/4:rhombus?a*b/2:square?a*a:a*b;
 set(trapezoid?"S = (a + a/2)h/2":rhombus?"S = d₁d₂/2":square?"S=a²":"S=a·b",
 [metric("Площадь",fmt(area)),metric("Параметр a",fmt(a)),metric("Параметр b",fmt(b))],
 trapezoid?"Верхнее основание модели принято равным a/2.":rhombus?"a и b — диагонали ромба.":square?"В модели квадрат имеет сторону a.":"Модель параллелограмма или прямоугольника с основанием a и высотой b.");
 break}
 case "construction":set("A = (a; b)",[metric("OA",fmt(Math.hypot(a,b))),metric("x",fmt(a)),metric("y",fmt(b))]);break;
 case "spaceAngles":set("Угол между прямыми",[metric("Угол",fmt(a)+"°"),metric("Длина ребра",fmt(b))],"Объёмная иллюстрация схематична: размеры и углы пространственных объектов зависят от проекции.");break;
 case "spatialCoord":set("d = √(Δx²+Δy²+Δz²)",[metric("Δz (фиксировано)",3),metric("Расстояние",fmt(Math.hypot(a,b,3)))]);break;
 case "solid":{
 const sphere=/сфер|шар/.test(t),cone=/конус/.test(t),cylinder=/цилиндр|тел вращения|тела вращения/.test(t),pyramid=/пирамид/.test(t),frustum=/усеч[её]н/.test(t);
 const V=sphere?4*pi*a**3/3:cone?frustum?7*pi*a*a*b/12:pi*a*a*b/3:pyramid?frustum?7*a*a*b/12:a*a*b/3:cylinder?pi*a*a*b:a*a*b;
 const surface=sphere?4*pi*a*a:cone?pi*a*(a+Math.hypot(a,b)):cylinder?2*pi*a*(a+b):pyramid?a*a+2*a*Math.hypot(a/2,b):2*a*a+4*a*b;
 const surfaceTopic=/площад|поверхност/.test(t);
 set(sphere?"Сфера r: V=4πr³/3":cone?frustum?"Усечённый конус: V=πh(R²+Rr+r²)/3": "Конус: V=πr²h/3":pyramid?frustum?"Усечённая пирамида: V=h(S₁+√(S₁S₂)+S₂)/3":"Пирамида: V=Sh/3":cylinder?"Цилиндр: V=πr²h":"Призма: V=Sh",[metric("Объём",fmt(V)),metric("Полная поверхность",frustum?"Зависит от образующей":fmt(surface)),metric("Высота",sphere?"—":fmt(b))],
 frustum?"Для модели усечённого тела верхний радиус или сторона основания равны половине нижних.":surfaceTopic?"При вычислении площади поверхности учитываются все основания и боковые грани.":"Схематический рисунок: для разных тел используются соответствующие геометрические формулы.");
 break}
 case "permutations":{
 const n=Math.round(a),k=Math.min(n,Math.round(b)),fact=n=>n<=1?1:n*fact(n-1);
 const p=fact(n),arr=p/fact(n-k),comb=arr/fact(k);
 set("Pₙ=n!; Aₙᵏ=n!/(n−k)!; Cₙᵏ=Aₙᵏ/k!",[metric("Перестановки Pₙ",fmt(p)),metric("Размещения Aₙᵏ",fmt(arr)),metric("Сочетания Cₙᵏ",fmt(comb))],
 "Все количества вычисляются без повторений; k≤n.");
 break}
 case "probability":{
 const geometric=/геометрическая вероятность/.test(t),n=Math.max(1,Math.round(b)),k=Math.min(n,Math.round(a));
 if(geometric){set("P = S_круга / S_квадрата = π/4",[metric("Радиус модели",fmt(a)),metric("Вероятность",fmt(pi/4))],"Точка равномерно выбирается в квадрате со стороной 2r; событие — попадание в вписанный круг.");}
 else set("P(A) = m/n",[metric("Благоприятных",k),metric("Всего",n),metric("Вероятность",fmt(k/n))]);
 break}
 case "statistics":case "mean":set("Среднее = (a+b)/2",[metric("Среднее",fmt((a+b)/2)),metric("Размах",fmt(Math.abs(a-b)))]);break;
 case "geomSeq":{const n=6,sum=Math.abs(b-1)<1e-9?a*n:a*(1-b**n)/(1-b);set("bₙ = b₁qⁿ⁻¹",[metric("b₆",fmt(a*b**5)),metric("S₆",fmt(sum))]);break}
 case "arithSeq":case "sequence":{const n=6;set("aₙ=a₁+(n−1)d",[metric("a₆",fmt(a+5*b)),metric("S₆",fmt(n*(2*a+5*b)/2))]);break}
 case "trigEquation":{
 const theta=Math.asin(a)*180/pi;
 if(/неравен/.test(t)){
  const segments=[];
  for(let k=-1;k<=1;k++){
   const L=theta+360*k,R=180-theta+360*k,start=Math.max(0,L),end=Math.min(360,R);
   if(end-start>1e-8)segments.push({start,end,left:start===0?"[":"(",right:")"});
  }
  const measure=segments.reduce((sum,v)=>sum+v.end-v.start,0);
  const rows=segments.map((v,i)=>metric("Интервал "+(i+1),v.left+fmt(v.start)+"°; "+fmt(v.end)+"°"+v.right));
  set("sin x > "+fmt(a)+" на 0° ≤ x < 360°",
   [metric("Длина множества решений",fmt(measure)+"°"),...rows],
   "Найдены открытые относительно корней интервалы. Граница 0° входит в решение, если sin 0° > "+fmt(a)+". Полный ответ периодичен с периодом 360°.");
 }else{
  set("sin x = "+fmt(a),[metric("Решение x₁",fmt((theta+360)%360)+"°"),metric("Решение x₂",fmt((180-theta+360)%360)+"°")],
  "Решения показаны на периоде 0° ≤ x < 360°. К каждому углу можно прибавить 360°·k, k∈Z.");
 }
 break}
 case "trig":set("sin²α + cos²α = 1",[metric("sin",fmt(Math.sin(a*pi/180))),metric("cos",fmt(Math.cos(a*pi/180))),metric("tg",Math.abs(Math.cos(a*pi/180))<1e-9?"Не опред.":fmt(Math.tan(a*pi/180)))]);break;
 case "derivative":set("f(x)=bx²; f′(x)=2bx",[metric("f(x₀)",fmt(b*a*a)),metric("Наклон",fmt(2*b*a))]);break;
 case "integral":{const l=Math.min(a,b),r=Math.max(a,b);set("∫ₐᵇ (1+0.2x²)dx",[metric("a",fmt(l)),metric("b",fmt(r)),metric("Значение",fmt(r-l+(r**3-l**3)/15))]);break}
 case "overview":default:break;
 }
 return {formula:f,metrics:m,note};
}
function render(topic,values){
 const family=B.pick(topic.topic,topic.subject),base=B.render(family,values,topic.topic),calc=compute(topic,values);
 return {...base,...calc,svg:picture(topic.mode,values.a,values.b,topic.topic,base),question:topic.question,challenge:topic.challenge};
}
window.MAcademyLabSpecial={parameters,render};
})();