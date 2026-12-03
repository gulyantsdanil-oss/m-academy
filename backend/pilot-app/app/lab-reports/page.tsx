'use client';
import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {SiteHeader} from '@/components/SiteHeader';
import {getSupabase} from '@/lib/supabase';
type Membership={school_id:string;role:'teacher'|'student'|'admin';active:boolean};
type ClassRow={id:string;school_id:string;label:string;academic_year:string};
type Enrollment={class_id:string;school_id:string};
type TopicMeta={topic_key:string;topic_title:string;grade:number;subject:string;profile:string};
type Report={id:string;school_id:string;class_id:string;student_id:string;topic_key:string;topic_title:string;learning_objective:string;hypothesis:string;conclusion:string;observations:string[];stage_a:boolean;stage_b:boolean;stage_c:boolean;submitted_at:string};
type Review={report_id:string;score:number;feedback:string;reviewed_at:string;graded_by:string;hypothesis_points:number;experiments_points:number;reasoning_points:number;conclusion_points:number};
type RubricDraft={hypothesis:string;experiments:string;reasoning:string;conclusion:string;feedback:string};
const rubric=[{key:'hypothesis',label:'Гипотеза',max:2},{key:'experiments',label:'Эксперименты',max:3},{key:'reasoning',label:'Обоснование',max:3},{key:'conclusion',label:'Вывод',max:2}] as const;
const emptyRubric=():RubricDraft=>({hypothesis:'',experiments:'',reasoning:'',conclusion:'',feedback:''});
type LocalRecord={hypothesis?:string;conclusion?:string;learningObjective?:string;observations?:string[];inquiryProgress?:{a?:boolean;b?:boolean;c?:boolean}};
type Backup={format:string;version:number;records:Record<string,LocalRecord>};
const sb=getSupabase();
function errorText(e:unknown){return e instanceof Error?e.message:String(e)}
function isReportRecord(r:unknown):r is LocalRecord{
 if(!r||typeof r!=='object'||Array.isArray(r))return false;
 const x=r as LocalRecord;
 return typeof x.hypothesis==='string'&&x.hypothesis.trim().length>=10&&x.hypothesis.length<=1200
  &&typeof x.conclusion==='string'&&x.conclusion.trim().length>=10&&x.conclusion.length<=1800
  &&(!x.learningObjective||x.learningObjective.length<=500)
  &&Array.isArray(x.observations)&&x.observations.length>=2&&x.observations.length<=25
  &&x.observations.every(t=>typeof t==='string'&&t.length<=1000)
  &&x.inquiryProgress?.a===true&&x.inquiryProgress?.b===true&&x.inquiryProgress?.c===true;
}
function uniqueExperiments(lines:string[]){return new Set(lines.map(line=>line.split(';').slice(0,2).join(';'))).size>=2}
function csvCell(value:unknown){let v=String(value??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
export default function MathLabReports(){
 const [uid,setUid]=useState('');
 const [memberships,setMemberships]=useState<Membership[]>([]);
 const [selectedSchool,setSelectedSchool]=useState('');
 const [classes,setClasses]=useState<ClassRow[]>([]);
 const [enrollments,setEnrollments]=useState<Enrollment[]>([]);
 const [reports,setReports]=useState<Report[]>([]);
 const [reviews,setReviews]=useState<Review[]>([]);
 const [reviewDrafts,setReviewDrafts]=useState<Record<string,RubricDraft>>({});
 const [activeClass,setActiveClass]=useState('');
 const [fileContent,setFileContent]=useState<Backup|null>(null);
 const [topicKey,setTopicKey]=useState('');
 const [topicCatalog,setTopicCatalog]=useState<TopicMeta[]>([]);
 const [pending,setPending]=useState(false);
 const [error,setError]=useState('');
 const [message,setMessage]=useState('');
 const [loading,setLoading]=useState(true);
 const [revision,setRevision]=useState(0);
 useEffect(()=>{
  let live=true;
  (async()=>{
   if(!sb){setError('Сервер Supabase не настроен. Публичный GitHub Pages не хранит ученические работы.');setLoading(false);return}
   const result=await sb.auth.getUser();if(!live)return;
   if(result.error||!result.data.user){setError('Для работы требуется авторизация в серверном пилоте.');setLoading(false);return}
   const current=result.data.user.id;setUid(current);
   const m=await sb.from('memberships').select('school_id,role,active').eq('user_id',current).eq('active',true);
   if(!live)return;
   if(m.error){setError(m.error.message);setLoading(false);return}
   const permitted=((m.data||[]) as Membership[]).filter(x=>x.role==='student'||x.role==='teacher');
   setMemberships(permitted);setSelectedSchool(permitted[0]?.school_id||'');
   if(!permitted.length)setError('Нет назначения учеником или учителем. Роль назначает администратор.');
   setLoading(false);
  })();return()=>{live=false};
 },[]);
 const role=memberships.find(m=>m.school_id===selectedSchool)?.role;
 useEffect(()=>{
  if(!sb||!uid||!selectedSchool||!role)return;
  let live=true;setPending(true);setError('');setReports([]);setReviews([]);setClasses([]);
  (async()=>{
   const requests=await Promise.all([
    sb.from('classes').select('id,school_id,label,academic_year').eq('school_id',selectedSchool).limit(500),
    role==='student'?sb.from('class_students').select('class_id,school_id').eq('school_id',selectedSchool).eq('student_id',uid).limit(500):
      sb.from('class_teachers').select('class_id,school_id').eq('school_id',selectedSchool).eq('teacher_id',uid).limit(500),
    sb.from('math_lab_topics').select('topic_key,topic_title,grade,subject,profile').order('grade').limit(400),
    sb.from('math_lab_reports')
     .select('id,school_id,class_id,student_id,topic_key,topic_title,learning_objective,hypothesis,conclusion,observations,stage_a,stage_b,stage_c,submitted_at')
     .eq('school_id',selectedSchool).order('submitted_at',{ascending:false}).limit(500),
    sb.from('math_lab_reviews').select('report_id,score,feedback,reviewed_at,graded_by,hypothesis_points,experiments_points,reasoning_points,conclusion_points').eq('school_id',selectedSchool).limit(500)
   ]);
   if(!live)return;
   const [c,e,t,r,g]=requests;
   if(c.error||e.error||t.error||r.error||g.error){setError(c.error?.message||e.error?.message||t.error?.message||r.error?.message||g.error?.message||'Ошибка чтения');setPending(false);return}
   const permitted=new Set(((e.data||[]) as Enrollment[]).map(x=>x.class_id));
   setEnrollments((e.data||[]) as Enrollment[]);
   setTopicCatalog((t.data||[]) as TopicMeta[]);
   setClasses(((c.data||[]) as ClassRow[]).filter(x=>permitted.has(x.id)));
   const allowedReports=((r.data||[]) as Report[]).filter(x=>permitted.has(x.class_id)&&(role==='teacher'||x.student_id===uid));
   setReports(allowedReports);
   const visibleIds=new Set(allowedReports.map(x=>x.id));
   setReviews(((g.data||[]) as Review[]).filter(x=>visibleIds.has(x.report_id)));
   setActiveClass(v=>permitted.has(v)?v:((e.data||[])[0]?.class_id||''));
   setPending(false);
  })();return()=>{live=false};
 },[uid,selectedSchool,role,revision]);
 const selected=useMemo(()=>fileContent&&topicKey?fileContent.records[topicKey]:null,[fileContent,topicKey]);
 const canonicalTopic=topicCatalog.find(t=>t.topic_key===topicKey)||null;
 const reviewLookup=new Map(reviews.map(x=>[x.report_id,x]));
 const visibleReports=role==='teacher'&&activeClass?reports.filter(r=>r.class_id===activeClass):reports;
 const reportCount=visibleReports.length;
 function exportReviewsCSV(){
  if(role!=='teacher')return;
  const header=['Класс','Код темы','Тема','Идентификатор ученика (тест)','Дата сдачи','Гипотеза / 2','Эксперименты / 3','Обоснование / 3','Вывод / 2','Итого / 10','Комментарий','Дата проверки'];
  const rows=[header,...visibleReports.map(x=>{const g=reviewLookup.get(x.id);return [classes.find(c=>c.id===x.class_id)?.label||'',x.topic_key,x.topic_title,x.student_id,x.submitted_at,g?.hypothesis_points??'',g?.experiments_points??'',g?.reasoning_points??'',g?.conclusion_points??'',g?.score??'',g?.feedback||'',g?.reviewed_at||'']})];
  const output='\uFEFF'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob([output],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='M-academy-Math-Lab-teacher-reviews.csv';document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1200);
  setMessage('Экспортированы только доступные вам отчёты ('+visibleReports.length+'). Не публикуйте CSV открыто.');
 }
 async function submitReview(reportId:string){
  if(!sb||role!=='teacher')return;
  const draft=reviewDrafts[reportId];
  const valid=!!draft&&rubric.every(r=>draft[r.key].trim()!==''&&Number.isInteger(Number(draft[r.key]))&&Number(draft[r.key])>=0&&Number(draft[r.key])<=r.max);
  if(!valid||!draft||draft.feedback.trim().length<5||draft.feedback.length>1200){setError('Заполните все четыре критерия целыми баллами в пределах шкал и комментарий от 5 до 1200 символов.');return}
  const score=rubric.reduce((sum,r)=>sum+Number(draft[r.key]),0);
  if(!window.confirm('Сохранить '+score+' из 10 баллов? Повторная оценка пока не предусмотрена.'))return;
  setPending(true);setError('');setMessage('');
  const result=await sb.rpc('review_math_lab_rubric',{
   p_report:reportId,p_hypothesis:Number(draft.hypothesis),p_experiments:Number(draft.experiments),
   p_reasoning:Number(draft.reasoning),p_conclusion:Number(draft.conclusion),p_feedback:draft.feedback.trim()
  });
  setPending(false);
  if(result.error){setError(result.error.message);return}
  setMessage('Оценка сохранена в тестовой базе и доступна ученику.');setRevision(x=>x+1);
 }
 async function loadBackup(file:File){
  setMessage('');setError('');
  try{
   if(file.size>1024*1024)throw Error('Размер резервной копии не должен превышать 1 МБ.');
   const parsed=JSON.parse(await file.text()) as Backup;
   if(parsed.format!=='m-academy-math-lab-backup'||parsed.version!==1||!parsed.records||typeof parsed.records!=='object'||Array.isArray(parsed.records))throw Error('Неподдерживаемый формат. Создайте копию в журнале Math Lab.');
   if(Object.keys(parsed.records).length>342)throw Error('Слишком много исследований.');
   setFileContent(parsed);setTopicKey('');
   setMessage('Резервная копия прочитана локально. Пока ничего не отправлено на сервер.');
  }catch(e){setFileContent(null);setError(errorText(e))}
 }
 async function submit(){
  if(!sb||!role||role!=='student'||!selected||!activeClass)return;
  if(!isReportRecord(selected)||!uniqueExperiments(selected.observations||[])){setError('Для отправки нужны A/B/C, гипотеза, вывод и два опыта с различными параметрами.');return}
  if(!canonicalTopic||!/^\d{1,3}:\d{1,3}$/.test(topicKey)){setError('Тема отсутствует в подтверждённом серверном каталоге.');return}
  setPending(true);setError('');setMessage('');
  const result=await sb.rpc('submit_math_lab_report',{
   p_class_id:activeClass,p_topic_key:topicKey,p_topic_title:canonicalTopic.topic_title,
   p_learning_objective:selected.learningObjective||'',p_hypothesis:selected.hypothesis,
   p_conclusion:selected.conclusion,p_observations:selected.observations,
   p_stage_a:true,p_stage_b:true,p_stage_c:true
  });
  setPending(false);
  if(result.error){setError(result.error.message);return}
  setMessage('Работа отправлена в тестовую базу. Повторно отправить ту же тему в этот класс нельзя.');
  setRevision(x=>x+1);
 }
 return <><SiteHeader/><main className="container inner-main" id="main-content">
  <h1>Исследования Math Lab · серверный пилот</h1>
  <p className="muted">Защищённое хранение отчётов для тестовых аккаунтов. Источник данных — Supabase с RLS. Не используйте реальные персональные данные учеников до приёмки безопасности и правовой оценки.</p>
  <div className="warning">Публичная версия GitHub Pages и этот серверный пилот пока работают отдельно. Импорт осуществляется через выбранный JSON-файл; автоматически работы из браузера не отправляются.</div>
  {loading&&<p role="status">Проверка доступа…</p>}
  {error&&<p className="error" role="alert">{error}</p>}
  {message&&<p role="status">{message}</p>}
  {!!memberships.length&&<section className="card">
   <label htmlFor="labSchool">Школа и роль</label>
   <select id="labSchool" value={selectedSchool} onChange={e=>{setSelectedSchool(e.target.value);setFileContent(null);setTopicKey('')}}>{memberships.map(m=><option key={m.school_id} value={m.school_id}>{m.school_id.slice(0,8)} · {m.role==='student'?'Ученик':'Учитель'}</option>)}</select>
   <p className="muted">Доступны только назначенные классы. Учитель читает отчёты, ученик сдаёт собственную работу.</p>
   <button className="btn" disabled={pending} onClick={()=>setRevision(r=>r+1)} type="button">Обновить список</button>
  </section>}
  {role==='student'&&<section className="card"><h2>Отправить исследование</h2>
   <p className="muted">Сначала сохраните исследование на публичном сайте через «Журнал исследований → Резервная копия JSON». Здесь импортируйте файл и выберите одну тему. Отправка необратима.</p>
   <div className="grid"><div><label htmlFor="labClass">Мой класс</label><select id="labClass" value={activeClass} onChange={e=>setActiveClass(e.target.value)}>{classes.map(c=><option key={c.id} value={c.id}>{c.label} · {c.academic_year}</option>)}</select></div>
   <div><label htmlFor="labBackup">Локальная резервная копия</label><input id="labBackup" type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];if(f)void loadBackup(f)}}/></div></div>
   {fileContent&&<><label htmlFor="labTopic">Выберите сохранённую тему</label><select id="labTopic" value={topicKey} onChange={e=>setTopicKey(e.target.value)}><option value="">Выберите работу</option>{Object.keys(fileContent.records).filter(k=>topicCatalog.some(t=>t.topic_key===k)).map(k=>{const t=topicCatalog.find(x=>x.topic_key===k)!;return <option key={k} value={k}>{t.grade} кл. · {t.topic_title} · {t.subject}{t.profile?' · '+t.profile.toUpperCase():''}</option>})}</select>
    {selected&&<><p><strong>Тема из серверного каталога:</strong> {canonicalTopic?.topic_title||"Не найдена"}</p>
     <p className="muted">Наблюдений: {selected.observations?.length||0} · A/B/C: {selected.inquiryProgress?.a?'✓':'—'} / {selected.inquiryProgress?.b?'✓':'—'} / {selected.inquiryProgress?.c?'✓':'—'}</p>
     <p><strong>Гипотеза:</strong> {selected.hypothesis||'—'}</p><p><strong>Вывод:</strong> {selected.conclusion||'—'}</p>
     <button className="btn" type="button" disabled={pending||!activeClass||!canonicalTopic||!isReportRecord(selected)} onClick={()=>void submit()}>{pending?'Отправляем…':'Отправить выбранную работу'}</button>
    </>}
   </>}
  </section>}
  {!!role&&<section className="card"><h2>{role==='student'?'Мои сданные работы':'Работы назначенных классов'} ({reportCount})</h2>
   {role==='teacher'&&<div className="grid">
    <div><label htmlFor="reviewClass">Выберите класс для просмотра</label><select id="reviewClass" value={activeClass} onChange={e=>setActiveClass(e.target.value)}>{classes.map(c=><option key={c.id} value={c.id}>{c.label} · {c.academic_year}</option>)}</select></div>
    <div><p className="muted">Для проверки применяйте рубрику: гипотеза — 0–2; эксперименты — 0–3; математическое обоснование — 0–3; вывод — 0–2. Всего 10 баллов. Это внутренняя исследовательская оценка, не школьная отметка.</p>
    <button className="btn" type="button" onClick={exportReviewsCSV} disabled={!visibleReports.length}>Экспортировать отчёты класса в CSV</button></div>
   </div>}
   <p className="muted">Показаны до 500 последних отчётов, доступных вашему аккаунту. Отправка этапов A/B/C — это самоотчёт ученика, а не выставленная оценка учителя.</p>
   {!visibleReports.length?<p>Пока нет отчётов.</p>:<div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse'}}><thead><tr><th>Класс</th><th>Тема</th>{role==='teacher'&&<th>Тестовый ID ученика</th>}<th>Дата</th><th>Исследование и проверка</th></tr></thead><tbody>
    {visibleReports.map(report=><tr key={report.id}><td>{classes.find(c=>c.id===report.class_id)?.label||'Класс'}</td><td>{report.topic_title}</td>{role==='teacher'&&<td>{report.student_id.slice(0,8)}…</td>}<td>{new Date(report.submitted_at).toLocaleDateString('ru-RU')}</td>
     <td><details><summary>Открыть отчёт</summary><p><b>Цель:</b> {report.learning_objective||'Не указана'}</p><p><b>Гипотеза:</b> {report.hypothesis}</p><p><b>Вывод:</b> {report.conclusion}</p><ol>{report.observations.map((s,i)=><li key={i}>{s}</li>)}</ol>
      {reviewLookup.has(report.id)?<div className="card"><strong>Оценка учителя: {reviewLookup.get(report.id)!.score} / 10</strong>
       <p>Гипотеза: {reviewLookup.get(report.id)!.hypothesis_points}/2 · Эксперименты: {reviewLookup.get(report.id)!.experiments_points}/3 · Обоснование: {reviewLookup.get(report.id)!.reasoning_points}/3 · Вывод: {reviewLookup.get(report.id)!.conclusion_points}/2</p>
       <p>{reviewLookup.get(report.id)!.feedback}</p></div>
      :role==='teacher'?<div className="card"><strong>Проверка учителем</strong>
       {rubric.map(criterion=><div key={criterion.key}>
        <label htmlFor={criterion.key+'-'+report.id}>{criterion.label} (0–{criterion.max})</label>
        <input id={criterion.key+'-'+report.id} type="number" min={0} max={criterion.max} step={1}
         value={reviewDrafts[report.id]?.[criterion.key]??''}
         onChange={e=>setReviewDrafts(old=>({...old,[report.id]:{...emptyRubric(),...old[report.id],[criterion.key]:e.target.value}}))}/>
       </div>)}
       <p><strong>Итого: {rubric.every(c=>reviewDrafts[report.id]?.[c.key]?.trim()!==''&&reviewDrafts[report.id]?.[c.key]!==undefined)?rubric.reduce((sum,c)=>sum+Number(reviewDrafts[report.id]![c.key]),0):'—'} / 10</strong></p>
       <label htmlFor={'feedback-'+report.id}>Комментарий</label>
       <textarea id={'feedback-'+report.id} rows={3} maxLength={1200} value={reviewDrafts[report.id]?.feedback||''}
        onChange={e=>setReviewDrafts(old=>({...old,[report.id]:{...emptyRubric(),...old[report.id],feedback:e.target.value}}))}/>
       <button className="btn" type="button" disabled={pending} onClick={()=>void submitReview(report.id)}>Сохранить оценку</button></div>
       :<p className="muted">Ожидает проверки учителем</p>}</details></td></tr>)}
   </tbody></table></div>}
  </section>}
  <p><Link href="/results">Обычные задания и результаты</Link></p>
 </main></>;
}
