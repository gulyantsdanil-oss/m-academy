'use client';
import {useState} from 'react';

export function GeometryLab({lang='ru'}:{lang?:'ru'|'kz'}){
 const kz=lang==='kz';
 const [a,setA]=useState(6),[b,setB]=useState(8);
 const c=Math.sqrt(a*a+b*b);
 const top=285-a*17;
 const right=88+b*24;
 const round=(n:number)=>Number(n.toFixed(2)).toLocaleString('ru-RU');
 return <section id="math-geometry" className="geometry-lab" aria-labelledby="geometry-title">
  <div className="geometry-lab-inner">
   <div className="geometry-lab-visual">
    <div className="geometry-figure" aria-label={(kz?'Тікбұрышты үшбұрыш, катеттер ':'Прямоугольный треугольник, катеты ')+a+' және '+b+', '+(kz?'гипотенуза ':'гипотенуза ')+round(c)}>
     <svg viewBox="0 0 460 350" role="img" aria-label={kz?'Қабырғалары белгіленген тікбұрышты үшбұрыш':'Треугольник с прямым углом и подписанными сторонами'} xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="triangle-surface" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#75bbff" stopOpacity=".62"/><stop offset="1" stopColor="#4178e0" stopOpacity=".13"/></linearGradient></defs>
      <g stroke="#bed7fb" strokeWidth=".65" opacity=".2">{Array.from({length:11},(_,i)=><g key={i}><path d={'M '+(25+i*40)+' 25 V 325'}/><path d={'M 25 '+(25+i*30)+' H 425'}/></g>)}</g>
      <polygon points={`88,285 88,${top} ${right},285`} fill="url(#triangle-surface)" stroke="#a7d9ff" strokeWidth="3.5" strokeLinejoin="round"/>
      <path d="M88 261 H112 V285" fill="none" stroke="#d7ffb2" strokeWidth="3"/>
      <circle cx="88" cy="285" r="5" fill="#d7ffb2"/><circle cx="88" cy={top} r="5" fill="#d7ffb2"/><circle cx={right} cy="285" r="5" fill="#d7ffb2"/>
      <text x="55" y={(285+top)/2} textAnchor="middle" fill="#d2e8ff" fontSize="20" fontWeight="800">a = {a}</text>
      <text x={(88+right)/2} y="317" textAnchor="middle" fill="#d2e8ff" fontSize="20" fontWeight="800">b = {b}</text>
      <text x={(88+right)/2+20} y={(top+285)/2-10} textAnchor="middle" fill="#d7ffb2" fontSize="24" fontWeight="900">c ≈ {round(c)}</text>
     </svg>
    </div>
    <p className="geometry-note">a² + b² = c² · 90°</p>
   </div>
   <div className="geometry-lab-copy">
    <span className="math-eyebrow">{kz?'ҚОЗҒАЛЫСТАҒЫ ГЕОМЕТРИЯ':'ГЕОМЕТРИЯ В ДВИЖЕНИИ'}</span><h2 id="geometry-title">{kz?'Пифагор теоремасын көзбен көр.':'Теорему Пифагора можно увидеть.'}</h2>
    <p>{kz?'Катеттердің ұзындығын өзгертіп, тікбұрышты үшбұрыш гипотенузасының қалай өзгеретінін бақылаңыз. Барлық есептеу осы бетте орындалады.':'Изменяйте длины катетов и наблюдайте, как меняется гипотенуза прямоугольного треугольника. Вся математика происходит прямо на странице.'}</p>
    <div className="geometry-controls">
     <label htmlFor="triangle-a">{kz?'Катет':'Катет'} a <output htmlFor="triangle-a">{a}</output></label><input id="triangle-a" type="range" min="3" max="12" step="1" value={a} onChange={e=>setA(Number(e.target.value))}/>
     <label htmlFor="triangle-b">{kz?'Катет':'Катет'} b <output htmlFor="triangle-b">{b}</output></label><input id="triangle-b" type="range" min="3" max="12" step="1" value={b} onChange={e=>setB(Number(e.target.value))}/>
    </div>
    <div className="geometry-formula"><span>{kz?'Гипотенуза':'Гипотенуза'}</span><strong>{round(c)}</strong><small>c = √({a}² + {b}²) = √{a*a+b*b}</small></div>
    <p className="geometry-tip">{kz?'Катеттерді 3 және 4 етіп орнатып көріңіз. Классикалық 3–4–5 Пифагор үштігі шығады.':'Попробуйте установить катеты 3 и 4. Получится классическая пифагорова тройка 3–4–5.'}</p>
   </div>
  </div>
 </section>;
}
