/* M-academy: dependency-free interactive quadratic preview, no student data collected. */
(()=>{'use strict';
const root=document.getElementById('homeLabDemo');if(!root)return;
const aInput=root.querySelector('#demoA'),bInput=root.querySelector('#demoB'),path=root.querySelector('#demoCurve'),zero=root.querySelector('#demoZero'),vertex=root.querySelector('#demoVertex'),equation=root.querySelector('#demoFormula'),summary=root.querySelector('#demoSummary'),grid=root.querySelector('#demoGrid');
if(!aInput||!bInput||!path||!zero||!vertex||!equation||!summary||!grid)return;
const xCoord=x=>300+x*60,yCoord=y=>160-y*16;
for(let x=-5;x<=5;x++){const ln=document.createElementNS('http://www.w3.org/2000/svg','line');ln.setAttribute('x1',String(xCoord(x)));ln.setAttribute('x2',String(xCoord(x)));ln.setAttribute('y1','0');ln.setAttribute('y2','320');grid.append(ln)}
for(let y=-10;y<=10;y+=2){const ln=document.createElementNS('http://www.w3.org/2000/svg','line');ln.setAttribute('x1','0');ln.setAttribute('x2','600');ln.setAttribute('y1',String(yCoord(y)));ln.setAttribute('y2',String(yCoord(y)));grid.append(ln)}
const fmt=n=>Number.isInteger(n)?String(n):n.toFixed(1).replace('.',',');
function render(){
 const a=Number(aInput.value),b=Number(bInput.value),kk=document.documentElement.lang==='kk';
 const segments=[];let current=[];
 for(let i=0;i<=320;i++){
   const x=-5+i/32,y=a*x*x+b;
   if(y>=-10&&y<=10){current.push((current.length?'L':'M')+xCoord(x).toFixed(2)+' '+yCoord(y).toFixed(2))}
   else if(current.length){segments.push(current.join(' '));current=[]}
 }
 if(current.length)segments.push(current.join(' '));
 path.setAttribute('d',segments.join(' '));
 vertex.setAttribute('cx','300');vertex.setAttribute('cy',String(yCoord(b)));
 vertex.setAttribute('visibility',a!==0&&b>=-10&&b<=10?'visible':'hidden');
 const sign=b<0?' − ':' + ';
 const term=a===0?'':(a===1?'x²':a===-1?'−x²':fmt(a)+'x²');
 equation.textContent='y = '+(a===0?fmt(b):term+(b===0?'':sign+fmt(Math.abs(b))));
 const roots=a===0?(b===0?(kk?'шексіз көп':'бесконечно много'):(kk?'жоқ':'нет')):(-b/a>=0?(Math.abs(-b/a)<1e-8?'x = 0':'x = ±'+fmt(Math.sqrt(-b/a))):(kk?'жоқ':'нет'));
 const direction=a===0?(kk?'түзу сызық':'горизонтальная прямая'):(a>0?(kk?'жоғары':'вверх'):(kk?'төмен':'вниз'));
 summary.textContent=a===0?(kk?'Тұрақты функция: y = '+fmt(b)+'. Түбірлері: '+roots+'.':'Постоянная функция: y = '+fmt(b)+'. Корни: '+roots+'.'):(kk?'Төбесі (0; '+fmt(b)+'), тармақтары '+direction+'. Түбірлері: '+roots+'.':'Вершина (0; '+fmt(b)+'), ветви направлены '+direction+'. Корни: '+roots+'.');
 const rootsValid=a!==0&&-b/a>=0;
 zero.setAttribute('visibility',rootsValid?'visible':'hidden');
 if(rootsValid){const x=Math.sqrt(-b/a);zero.setAttribute('cx',String(xCoord(x)));zero.setAttribute('cy',String(yCoord(0)))}
}
aInput.addEventListener('input',render);bInput.addEventListener('input',render);
root.querySelector('#demoReset')?.addEventListener('click',()=>{aInput.value='1';bInput.value='0';render()});
window.MAcademyHomeDemo={refreshLabels:render};
render();
})();