'use client';
import {useState} from 'react';
import Link from 'next/link';
import {GeometryLab} from '@/components/GeometryLab';

const text={
 ru:{
  tag:'МАТЕМАТИКА • ИССЛЕДОВАНИЯ • ЦИФРОВЫЕ ТЕХНОЛОГИИ',
  headline:'Открываем математику. Создаём возможности.',
  summary:'M-academy — пространство, где формулы превращаются в исследования, задачи — в открытия, а идеи учеников — в настоящие проекты.',
  explore:'Исследовать математику',signin:'Личный кабинет',
  label:'НАША ИДЕЯ',about:'Математика за пределами учебника',
  aboutBody:'Мы соединяем урок, математический эксперимент и самостоятельный поиск решения. Здесь можно пробовать, сравнивать и объяснять результат — не просто запоминать формулы.',
  paths:'ОСНОВНЫЕ НАПРАВЛЕНИЯ',pathsTitle:'Каждому — свой путь в математике',
  lab:'ИНТЕРАКТИВНАЯ ЛАБОРАТОРИЯ',labTitle:'Проверь закономерность сам',
  labBody:'Меняй параметры арифметической прогрессии и наблюдай, как изменяются её члены и сумма.',
  start:'Первый член',difference:'Разность',terms:'Число членов',
  nth:'n-й член',sum:'Сумма первых n членов',formula:'Проверь формулы',
  outcome:'Исследуй. Объясняй. Доказывай.',
  outcomeDesc:'Математическое мышление формируется тогда, когда собственный вывод можно проверить.',
  activity:'ЧТО МОЖНО ДЕЛАТЬ',activityTitle:'От исследования — к результату',
  join:'УЧАСТИЕ',joinTitle:'В M-academy есть место каждому',
  joinDesc:'Ученикам — задачи и исследования. Учителям — инструменты для подготовки уроков. Школе — общее образовательное пространство.',
  access:'Перейти в кабинет',status:'Функции школьных кабинетов сейчас проходят тестирование. Настоящие данные детей не добавляйте.',
  loginTitle:'Вход в M-academy'
 },
 kz:{
  tag:'МАТЕМАТИКА • ЗЕРТТЕУ • ЦИФРЛЫҚ ТЕХНОЛОГИЯЛАР',
  headline:'Математиканы ашамыз. Мүмкіндіктер жасаймыз.',
  summary:'M-academy — формулалар зерттеуге, есептер жаңалыққа, ал оқушылардың идеялары нақты жобаларға айналатын кеңістік.',
  explore:'Математиканы зерттеу',signin:'Жеке кабинет',
  label:'БІЗДІҢ ИДЕЯ',about:'Оқулық шеңберінен тыс математика',
  aboutBody:'Біз сабақты, математикалық тәжірибені және шешімді өздігінен іздеуді біріктіреміз. Мұнда формуланы жаттау ғана емес, нәтижені тексеріп, түсіндіруге болады.',
  paths:'НЕГІЗГІ БАҒЫТТАР',pathsTitle:'Әр оқушының математикадағы өз жолы',
  lab:'ИНТЕРАКТИВТІ ЗЕРТХАНА',labTitle:'Заңдылықты өзің тексер',
  labBody:'Арифметикалық прогрессияның параметрлерін өзгертіп, мүшелері мен қосындысын бақыла.',
  start:'Бірінші мүше',difference:'Айырымы',terms:'Мүшелер саны',
  nth:'n-ші мүше',sum:'Алғашқы n мүшенің қосындысы',formula:'Формулаларды тексер',
  outcome:'Зертте. Түсіндір. Дәлелде.',
  outcomeDesc:'Өз қорытындыңды тексергенде математикалық ойлау қалыптасады.',
  activity:'НЕ ІСТЕУГЕ БОЛАДЫ',activityTitle:'Зерттеуден — нәтижеге',
  join:'ҚАТЫСУ',joinTitle:'M-academy-де әркімге орын бар',
  joinDesc:'Оқушыларға — есептер мен зерттеу. Мұғалімдерге — сабаққа дайындық құралдары. Мектепке — ортақ білім беру кеңістігі.',
  access:'Кабинетке өту',status:'Мектеп кабинеттері әзірге сынақтан өтуде. Балалардың нақты деректерін қоспаңыз.',
  loginTitle:'M-academy-ге кіру'
 }
} as const;
const directions=[
 {icon:'∑',ru:'Алгебра и функции',kz:'Алгебра және функциялар',descRu:'Графики, последовательности и закономерности',descKz:'Графиктер, тізбектер және заңдылықтар'},
 {icon:'△',ru:'Геометрия',kz:'Геометрия',descRu:'Фигуры, доказательства и пространственное мышление',descKz:'Фигуралар, дәлелдеу және кеңістіктік ойлау'},
 {icon:'π',ru:'Математические исследования',kz:'Математикалық зерттеулер',descRu:'Гипотезы, эксперименты и открытия',descKz:'Болжамдар, тәжірибелер және жаңалықтар'},
 {icon:'ƒ',ru:'Цифровая практика',kz:'Цифрлық тәжірибе',descRu:'Тренажёры, задания и интерактивные модели',descKz:'Жаттығулар, тапсырмалар және интерактивті модельдер'}
];
const activities=[
 {num:'01',icon:'⊞',ru:'Решать задачи',kz:'Есептер шығару',descriptionRu:'Открытый тренажёр для 5–11 классов',descriptionKz:'5–11 сыныптарға арналған ашық жаттығулар',href:'/explore'},
 {num:'02',icon:'∿',ru:'Исследовать закономерности',kz:'Заңдылықтарды зерттеу',descriptionRu:'Пробовать математические модели и делать выводы',descriptionKz:'Модельдерді зерттеп, қорытынды жасау',href:'#math-lab'},
 {num:'03',icon:'◇',ru:'Создавать уроки',kz:'Сабақтар әзірлеу',descriptionRu:'КТП, материалы и цифровые сценарии для педагога',descriptionKz:'Мұғалімге арналған КТЖ және цифрлық сабақтар',href:'#academy-access'}
];
export function MathLanding(){
 const [lang,setLang]=useState<'ru'|'kz'>('ru');
 const [a,setA]=useState(2),[d,setD]=useState(3),[n,setN]=useState(6);
 const t=text[lang],nth=a+(n-1)*d,sum=n*(2*a+(n-1)*d)/2;
 const values=Array.from({length:n},(_,i)=>a+i*d);
 const max=Math.max(1,...values.map(Math.abs));
 return <div className="math-landing">
  <nav className="math-landing-nav" aria-label="Разделы M-academy">
   <a href="#math-about">{lang==='ru'?'О нас':'Біз туралы'}</a>
   <a href="#math-paths">{lang==='ru'?'Направления':'Бағыттар'}</a>
   <Link href="/explore">{lang==='ru'?'5–11 классы':'5–11 сынып'}</Link>
   <a href="#math-lab">{lang==='ru'?'Лаборатория':'Зертхана'}</a>
   <a href="#math-activity">{lang==='ru'?'Проекты':'Жобалар'}</a>
   <a href="#academy-access">{t.signin}</a>
   <div className="math-language" aria-label="Выбор языка">
    <button type="button" aria-pressed={lang==='kz'} onClick={()=>setLang('kz')}>ҚАЗ</button>
    <button type="button" aria-pressed={lang==='ru'} onClick={()=>setLang('ru')}>РУС</button>
   </div>
  </nav>
  <section className="math-cover" aria-labelledby="math-cover-title">
   <div className="math-cover-text">
    <span className="math-kicker"><span className="math-dot"/> {t.tag}</span>
    <h1 id="math-cover-title">{t.headline}</h1>
    <p>{t.summary}</p>
    <div className="math-cover-actions"><a href="#math-lab" className="math-cta">{t.explore}<span aria-hidden="true">↗</span></a><a href="#academy-access" className="math-cta-alt">{t.signin}</a></div>
    <div className="math-cover-proof"><span>5–11</span><small>{lang==='ru'?'классы':'сыныптар'}</small><span>RU / KZ</span><small>{lang==='ru'?'два языка':'екі тіл'}</small></div>
   </div>
   <div className="math-cover-art" aria-hidden="true">
    <div className="math-orbit orbit-one"/><div className="math-orbit orbit-two"/>
    <div className="math-formula formula-a">aₙ = a₁ + (n−1)d</div><div className="math-formula formula-b">π</div><div className="math-formula formula-c">√x</div>
    <div className="math-grid-mesh"/><div className="math-shape math-triangle"/><div className="math-shape math-circle"/>
    <div className="math-art-core">M<span>∞</span></div>
   </div>
  </section>
  <section className="math-section math-intro" id="math-about">
   <div className="math-eyebrow">{t.label}</div><h2>{t.about}</h2><p className="math-lead">{t.aboutBody}</p>
   <div className="math-values"><div><span>01 /</span><strong>{lang==='ru'?'Мыслить':'Ойлау'}</strong></div><div><span>02 /</span><strong>{lang==='ru'?'Исследовать':'Зерттеу'}</strong></div><div><span>03 /</span><strong>{lang==='ru'?'Создавать':'Жасау'}</strong></div></div>
  </section>
  <section className="math-section" id="math-paths"><div className="math-eyebrow">{t.paths}</div><h2>{t.pathsTitle}</h2>
   <div className="math-directions">{directions.map(x=><Link href="/explore" className="math-direction" key={x.icon}><span className="math-direction-icon">{x.icon}</span><h3>{lang==='ru'?x.ru:x.kz}</h3><p>{lang==='ru'?x.descRu:x.descKz}</p><span className="math-direction-go">{lang==='ru'?'Открыть практику':'Тапсырмаларды ашу'} ↗</span></Link>)}</div>
  </section>
  <section className="math-grade-banner"><div><span className="math-eyebrow">{lang==='ru'?'ПОПРОБУЙТЕ ПРЯМО СЕЙЧАС':'ҚАЗІР СЫНАП КӨРІҢІЗ'}</span><h2>{lang==='ru'?'От 5 до 11 класса — одна математическая вселенная':'5–11 сынып — бір математикалық әлем'}</h2><p>{lang==='ru'?'21 проверяемая задача, подсказки и подробные решения. Свободный вход без регистрации.':'21 тапсырма, кеңестер және толық шешімдер. Тіркелусіз қолдануға болады.'}</p></div><Link href="/explore" className="math-cta">{lang==='ru'?'Открыть атлас заданий':'Тапсырмалар атласын ашу'} ↗</Link></section>
  <section className="math-section math-lab" id="math-lab">
   <div className="math-lab-copy"><div className="math-eyebrow">{t.lab}</div><h2>{t.labTitle}</h2><p>{t.labBody}</p>
    <div className="math-lab-inputs">
     <label>{t.start}<input type="range" min={-8} max={12} value={a} onChange={e=>setA(Number(e.target.value))}/><output>{a}</output></label>
     <label>{t.difference}<input type="range" min={-5} max={8} value={d} onChange={e=>setD(Number(e.target.value))}/><output>{d}</output></label>
     <label>{t.terms}<input type="range" min={3} max={10} value={n} onChange={e=>setN(Number(e.target.value))}/><output>{n}</output></label>
    </div>
   </div>
   <div className="math-lab-result" aria-live="polite">
    <span className="math-small-label">{lang==='ru'?'АРИФМЕТИЧЕСКАЯ ПРОГРЕССИЯ':'АРИФМЕТИКАЛЫҚ ПРОГРЕССИЯ'}</span>
    <div className="math-terms">{values.map((v,i)=><div key={i}><span>{v}</span><div className="math-bar-track"><div className="math-bar" style={{height:(Math.max(6,Math.abs(v)/max*100))+'%',background:v<0?'#fbbf77':undefined}}/></div><small>a<sub>{i+1}</sub></small></div>)}</div>
    <div className="math-lab-totals"><div><small>{t.nth}</small><strong>{nth}</strong></div><div><small>{t.sum}</small><strong>{sum}</strong></div></div>
    <p>{t.formula}: a<sub>n</sub> = a<sub>1</sub> + (n − 1)d; S<sub>n</sub> = n(a<sub>1</sub> + a<sub>n</sub>) / 2.</p>
   </div>
  </section>
  <GeometryLab lang={lang}/>
  <section className="math-section" id="math-activity"><div className="math-eyebrow">{t.activity}</div><h2>{t.activityTitle}</h2>
   <div className="math-activities">{activities.map(x=><Link key={x.num} href={x.href} className="math-activity"><span>{x.num}</span><b className="math-activity-icon">{x.icon}</b><h3>{lang==='ru'?x.ru:x.kz}</h3><p>{lang==='ru'?x.descriptionRu:x.descriptionKz}</p><span className="math-activity-arrow" aria-hidden="true">↗</span></Link>)}</div>
  </section>
  <section className="math-join"><div><div className="math-eyebrow">{t.join}</div><h2>{t.joinTitle}</h2><p>{t.joinDesc}</p><a className="math-cta" href="#academy-access">{t.access} <span aria-hidden="true">↗</span></a></div><div className="math-join-art" aria-hidden="true">∑ <span>△</span> π</div></section>
  <p className="math-testing-note">{t.status}</p>
  <footer className="math-footer"><div><strong><span>M</span>-academy</strong><p>{lang==='ru'?'Математика. Исследования. Открытия.':'Математика. Зерттеу. Жаңалықтар.'}</p></div><div><Link href="/explore">{lang==='ru'?'Практика 5–11':'5–11 сынып жаттығулары'}</Link><a href="#math-lab">{lang==='ru'?'Лаборатория':'Зертхана'}</a><Link href="/help">{lang==='ru'?'Помощь':'Көмек'}</Link></div><small>© 2026 M-academy · {lang==='ru'?'Школьный образовательный проект':'Мектептің білім беру жобасы'}</small></footer>
 </div>;
}
