/* Interactive geometry demonstrations: exact numerical invariants, explanatory not proof. */
(function(){
"use strict";
const $=id=>document.getElementById(id),canvas=$("theoremCanvas"),ctx=canvas?.getContext("2d");if(!ctx)return;
const definitions={
 pythagoras:{a:"Катет a",b:"Катет b",minA:2,maxA:9,minB:2,maxB:9,initA:3,initB:4},
 congruence:{a:"Сторона a",b:"Сторона b",minA:2,maxA:9,minB:2,maxB:9,initA:5,initB:4},
 similarity:{a:"Сторона a",b:"Коэфф. k",minA:2,maxA:9,minB:.5,maxB:3,initA:4,initB:1.5},
 parallel:{a:"Угол α, °",b:"Сдвиг",minA:25,maxA:155,minB:-3,maxB:3,initA:60,initB:1}
};
const limit=(x,min,max)=>Math.max(min,Math.min(x,max));let width=750,height=335;
function format(x){return Number(x.toFixed(2)).toLocaleString("ru-RU",{maximumFractionDigits:2})}
function p(x,y){return [x,y]}
function stroke(points,color="#3862ba",close=false,fill=false){
 ctx.beginPath();ctx.moveTo(...points[0]);for(const point of points.slice(1))ctx.lineTo(...point);if(close)ctx.closePath();
 if(fill){ctx.fillStyle=color==="orange"?"#ffeddf":"#eaf1ff";ctx.fill()}ctx.strokeStyle=color==="orange"?"#ef782b":color;ctx.lineWidth=3;ctx.stroke()
}
function dot(point,name){ctx.beginPath();ctx.arc(...point,4,0,Math.PI*2);ctx.fillStyle="#193d66";ctx.fill();ctx.fillStyle="#173451";ctx.font="bold 14px system-ui";ctx.fillText(name,point[0]+8,point[1]-7)}
function label(text,x,y){ctx.fillStyle="#253c5b";ctx.font="14px system-ui";ctx.fillText(text,x,y)}
function line(a,b,c="#3862ba"){stroke([a,b],c)}
function triangle(points,color,names){stroke(points,color,true,true);points.forEach((v,i)=>dot(v,names[i]))}
function render(){
 const kind=$("theoremType").value,d=definitions[kind],a=Number($("theoremA").value),b=Number($("theoremB").value);
 $("theoremAValue").textContent=format(a);$("theoremBValue").textContent=format(b);
 width=canvas.clientWidth||750;height=canvas.clientHeight||335;
 const ratio=window.devicePixelRatio||1;canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
 ctx.clearRect(0,0,width,height);ctx.fillStyle="#fff";ctx.fillRect(0,0,width,height);
 const scale=Math.min(width/800,height/355),cx=width/2,cy=height/2;
 const map=(x,y)=>p(cx+x*scale,cy-y*scale);
 let explanation="";
 if(kind==="pythagoras"){
  const k=limit(23*scale,12,28),A=map(-a*k/scale*.5,-b*k/scale*.46),B=map(a*k/scale*.5,-b*k/scale*.46),C=map(-a*k/scale*.5,b*k/scale*.54);
  triangle([A,B,C],"#3862ba",["A","B","C"]);
  line(p(A[0]+12,A[1]),p(A[0]+12,A[1]-12));line(p(A[0]+12,A[1]-12),p(A[0],A[1]-12));
  const c=Math.hypot(a,b);
  explanation="a² + b² = c²\n"+format(a)+"² + "+format(b)+"² = "+format(c*c)+"; c = "+format(c)+".\nПрямой угол задан при A. Измерение иллюстрирует теорему Пифагора.";
 }else if(kind==="congruence"){
  const ang=Math.PI/3,k=limit(26*scale,12,28);
  const point=(originX,offset)=>{const A=map(originX,-95/scale),B=map(originX+a*k/scale,-95/scale),C=map(originX+b*k*Math.cos(ang)/scale,-95/scale+b*k*Math.sin(ang)/scale);return [A,B,C]};
  const left=point(-290/scale),right=point(70/scale);
  triangle(left,"#3862ba",["A","B","C"]);triangle(right,"orange",["A′","B′","C′"]);
  explanation="AB = A′B′ = "+format(a)+"; AC = A′C′ = "+format(b)+"; ∠BAC = ∠B′A′C′ = 60°.\nДве стороны и угол между ними равны. По первому признаку треугольники равны.";
 }else if(kind==="similarity"){
  const angle=Math.PI/3.4,k=limit(24*scale,10,26),A=map(-280/scale,-100/scale),B=map((-280+a*k)/scale,-100/scale),C=map((-280+a*k*.65*Math.cos(angle))/scale,(-100+a*k*.65*Math.sin(angle))/scale);
  const O=map(105/scale,-105/scale),X=map((105+a*b*k)/scale,-105/scale),Y=map((105+a*b*k*.65*Math.cos(angle))/scale,(-105+a*b*k*.65*Math.sin(angle))/scale);
  triangle([A,B,C],"#3862ba",["A","B","C"]);triangle([O,X,Y],"orange",["A′","B′","C′"]);
  const area=(x,y,z)=>Math.abs((y[0]-x[0])*(z[1]-x[1])-(y[1]-x[1])*(z[0]-x[0]))/2;
  explanation="Коэффициент подобия k = "+format(b)+". Соответствующие стороны относятся как "+format(b)+", угол между ними совпадает.\nПлощади относятся как k² = "+format(b*b)+". Изображённые треугольники подобны по двум пропорциональным сторонам и углу между ними.";
 }else{
  const ang=a*Math.PI/180,dx=110*Math.cos(ang),dy=110*Math.sin(ang),offset=b*28*scale;
  const topY=cy-65*scale,bottomY=cy+65*scale;
  line(p(35,topY),p(width-35,topY));line(p(35,bottomY),p(width-35,bottomY));
  const x0=cx+offset;const t=290*scale;
  line(p(x0-t*Math.cos(ang),cy+t*Math.sin(ang)),p(x0+t*Math.cos(ang),cy-t*Math.sin(ang)),"orange");
  const delta=130*scale/Math.tan(ang);
  label("α = "+format(a)+"°",x0-delta+10,topY-12);label("β = "+format(a)+"°",x0+delta+10,bottomY-12);
  explanation="При параллельных прямых соответствующие углы равны: α = β = "+format(a)+"°.\nСмежный угол равен "+format(180-a)+"°. Сдвиг секущей не меняет величины этих углов.";
 }
 $("theoremResult").textContent=explanation;
}
function selectType(){
 const d=definitions[$("theoremType").value];
 for(const [id,key,min,max,init] of [["theoremA","a","minA","maxA","initA"],["theoremB","b","minB","maxB","initB"]]){
  const node=$(id);node.min=d[min];node.max=d[max];node.step=key==="a"&&$("theoremType").value==="parallel"?5:.5;node.value=d[init];
 }
 $("theoremALabel").textContent=d.a;$("theoremBLabel").textContent=d.b;
 render();
}
$("theoremType").addEventListener("change",selectType);
$("theoremA").addEventListener("input",render);$("theoremB").addEventListener("input",render);
$("theoremReset").addEventListener("click",selectType);
$("theoremPng").addEventListener("click",()=>{
 try{const link=document.createElement("a");link.href=canvas.toDataURL("image/png");link.download="M-academy-theorem.png";document.body.append(link);link.click();link.remove()}catch{$("theoremResult").textContent="Не удалось сохранить изображение."}
});
let resize;window.addEventListener("resize",()=>{clearTimeout(resize);resize=setTimeout(render,100)});
selectType();
})();