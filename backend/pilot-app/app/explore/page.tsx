'use client';
import {useState,type FormEvent} from 'react';
import Link from 'next/link';
import {SiteHeader} from '@/components/SiteHeader';
import {gradeSubjects,practice,checkNumber} from '@/lib/math-practice';

export default function ExplorePage(){
 const [grade,setGrade]=useState(7);
 const [index,setIndex]=useState(0);
 const [answer,setAnswer]=useState('');
 const [checked,setChecked]=useState(false);
 const [hint,setHint]=useState(false);
 const [correctCount,setCorrectCount]=useState(0);
 const [attempted,setAttempted]=useState<string[]>([]);
 const tasks=practice.filter(t=>t.grade===grade);
 const task=tasks[index];
 const correct=checked&&checkNumber(answer,task.answer);
 const next=()=>{setIndex(v=>(v+1)%tasks.length);setAnswer('');setChecked(false);setHint(false)};
 const changeGrade=(g:number)=>{setGrade(g);setIndex(0);setAnswer('');setChecked(false);setHint(false)};
 const submit=(e:FormEvent)=>{e.preventDefault();if(!answer.trim())return;const ok=checkNumber(answer,task.answer);if(!attempted.includes(task.id)){setAttempted(old=>[...old,task.id]);if(ok)setCorrectCount(v=>v+1)}setChecked(true)};
 return <><SiteHeader/>
 <main id="main-content" className="explore-page">
  <section className="explore-hero"><div className="explore-hero-inner">
   <div className="math-eyebrow">M-ACADEMY / МАТЕМАТИЧЕСКИЙ АТЛАС</div>
   <h1>Математика, которую хочется исследовать.</h1>
   <p>Выберите класс, попробуйте задачу и проверьте решение. Открытые материалы работают без регистрации, а задания из кабинета доступны только после входа.</p>
   <div className="explore-hero-actions"><a className="math-cta" href="#explore-workshop">Начать практику <span aria-hidden="true">↗</span></a><Link className="math-cta-alt" href="/#math-lab">Математическая лаборатория</Link></div>
   <div className="explore-hero-mark" aria-hidden="true">∑<span>π</span></div>
  </div></section>
  <section className="explore-body" aria-labelledby="grade-heading"><div className="math-eyebrow">ОБРАЗОВАТЕЛЬНАЯ КАРТА</div><h2 id="grade-heading">С 5 по 11 класс — шаг за шагом</h2><p className="muted">Каждый класс — новые понятия и способы решения. Здесь представлены небольшие демонстрационные задания, а не полная учебная программа.</p>
   <div className="explore-grades" role="group" aria-label="Выберите класс">
    {Object.entries(gradeSubjects).map(([num,name])=><button type="button" key={num} className={'explore-grade'+(grade===Number(num)?' active':'')} aria-pressed={grade===Number(num)} onClick={()=>changeGrade(Number(num))}>
      <span>{num}<small>класс</small></span><strong>{name}</strong><span className="explore-grade-arrow" aria-hidden="true">↗</span>
    </button>)}
   </div>
  </section>
  <section className="explore-workshop" id="explore-workshop" aria-labelledby="workshop-heading">
   <div className="explore-workshop-copy"><div className="math-eyebrow">МИНИ-ТРЕНАЖЁР</div><h2 id="workshop-heading">Попробуй решить сам</h2><p>Математика становится понятнее через практику. Здесь можно ошибаться, видеть подсказку и разбирать правильное решение.</p>
    <div className="explore-status"><strong>{grade}</strong><span>класс · {gradeSubjects[grade]}</span></div>
    <div className="explore-progress" role="status">Правильно с первой попытки: <b>{correctCount}</b> из <b>{attempted.length}</b> проверенных заданий</div>
    <div className="explore-steps" aria-label="Номер задачи">{tasks.map((t,i)=><button type="button" key={t.id} aria-label={'Задача '+(i+1)} aria-pressed={index===i} onClick={()=>{setIndex(i);setAnswer('');setChecked(false);setHint(false)}} className={index===i?'selected':''}>{i+1}</button>)}</div>
   </div>
   <div className="explore-task">
    <div className="explore-task-head"><span>{task.subject} / {task.topic}</span><span>Задача {index+1} из {tasks.length}</span></div>
    <h3>{task.question}</h3>
    <form onSubmit={submit}><label htmlFor="exploreAnswer">Твой ответ (число)</label><input id="exploreAnswer" inputMode="decimal" autoComplete="off" type="text" value={answer} onChange={e=>{setAnswer(e.target.value);setChecked(false)}} placeholder="Например, 12 или 0,5" maxLength={22}/><div className="explore-actions"><button type="submit" className="btn primary" disabled={!answer.trim()}>Проверить ответ</button><button type="button" className="btn" onClick={()=>setHint(v=>!v)}>{hint?'Скрыть подсказку':'Подсказка'}</button></div></form>
    {hint&&<p className="explore-hint"><b>Подсказка:</b> {task.hint}</p>}
    {checked&&<div className={'explore-feedback'+(correct?' correct':' incorrect')} role="status"><b>{correct?'Правильно! Отличная работа.':'Пока не получилось. Разберём решение.'}</b><p>{task.explain}</p><button className="btn" type="button" onClick={next}>Следующая задача →</button></div>}
    <p className="explore-privacy">Без регистрации · Результат не передаётся на сервер · Можно попробовать ещё раз</p>
   </div>
  </section>
  <section className="explore-bottom"><div className="math-eyebrow">ПРОДОЛЖЕНИЕ ПУТИ</div><h2>От первой задачи — к собственному исследованию</h2><p>Изучайте закономерности, проверяйте гипотезы и сохраняйте учебные работы в личном кабинете, когда школа предоставит доступ.</p><div className="explore-bottom-actions"><Link href="/#math-lab" className="math-cta">Исследовать прогрессии ↗</Link><Link href="/#academy-access" className="math-cta-alt">Перейти в кабинет</Link></div></section>
 </main></>;
}
