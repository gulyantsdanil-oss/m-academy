import {readFileSync,appendFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url),sandbox={window:{}};
for(const name of ['curriculum-data.js','lesson-curated.js','lesson-content.js']){
 runInNewContext(readFileSync(new URL(name,root),'utf8'),sandbox,{filename:name,timeout:10000});
}
const {MAcademyCurriculum:courses,MAcademyLessons:lessons}=sandbox.window;
const report=['## Покрытие подробными уроками M-academy','','| Класс | Предмет / программа | Готово | Всего | Доля |','|---|---|---:|---:|---:|'];
let detailed=0,total=0;const missing=[];
for(let i=0;i<courses.length;i++){
 const course=courses[i];let ready=0;
 for(let j=0;j<course.topics.length;j++){
  const item=lessons.enriched(lessons.identify(i,j));
  if(item.content.quality==='topic-specific'){ready++;detailed++}
  else missing.push({grade:course.grade,course:i,topic:j,title:course.topics[j]});
  total++;
 }
 const label=String(course.subjectRu||course.subject||'математика')+(course.profile?' ('+course.profile+')':'');
 const pct=(100*ready/course.topics.length).toFixed(1);
 report.push('| '+course.grade+' | '+label.replace(/\|/g,'/')+' | '+ready+' | '+course.topics.length+' | '+pct+'% |');
}
const percent=(100*detailed/total).toFixed(2);
report.push('','**Итого: '+detailed+'/'+total+' ('+percent+'%)** предметно разработанных позиций; '+missing.length+' остаются обзорными.','','Отчёт оценивает наличие отдельного учебного содержания, но **не удостоверяет** независимую методическую экспертизу, соответствие КТП или прохождение реальных пользовательских испытаний.');
const md=report.join('\n')+'\n';
process.stdout.write(md);
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,'\n'+md);
if(total!==342||detailed<42)throw Error('Catalog coverage unexpectedly regressed: '+detailed+'/'+total+'; expected at least 42 detailed entries');
