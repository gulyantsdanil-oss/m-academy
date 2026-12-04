import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url);
const W={window:{}};
for(const file of ['curriculum-data.js','lesson-curated.js','lesson-content.js']){
 runInNewContext(readFileSync(new URL(file,root),'utf8'),W,{filename:file,timeout:10000});
}
const curriculum=W.window.MAcademyCurriculum,lessons=W.window.MAcademyLessons;
const rows=curriculum.flatMap((p,course)=>p.topics.map((title,topic)=>({title,course,topic,entry:lessons.enriched(lessons.identify(course,topic))})));
const exact=rows.filter(row=>row.entry.content.quality==='topic-specific'),overview=rows.filter(row=>row.entry.content.quality==='overview');
test('Every catalog theme resolves, exactly authored packs take precedence',()=>{
 assert.equal(rows.length,342);
 assert.equal(Object.keys(W.window.MAcademyCuratedLessons).length,37);
 assert.equal(exact.length,42,'37 exact lesson topics cover 42 catalog entries');
 assert.equal(exact.length+overview.length,342);
 const sample=rows.find(x=>x.title==='Равнобедренный треугольник');
 assert.match(sample.entry.content.definition,/основани/);
 assert.match(sample.entry.content.formula,/AB = AC/);
 assert.equal(sample.entry.content.quality,'topic-specific');
});
test('No duplicate authored lesson definitions or false full-coverage claims',()=>{
 const source=readFileSync(new URL('lesson-curated.js',root),'utf8');
 const names=[...source.matchAll(/add\("([^"]+)"/g)].map(x=>x[1]);
 assert.equal(names.length,new Set(names).size,'Each authored topic must be defined exactly once');
 assert.equal(names.length,37);
 assert.equal(rows.filter(x=>x.entry.content.quality==='topic-specific').length,42);
 assert.equal(rows.filter(x=>x.entry.content.quality==='overview').length,300);
});
test('All 37 authored topics have explicit, non-placeholder worked examples and answer keys',()=>{
 for(const [topic,item] of Object.entries(W.window.MAcademyCuratedLessons)){
  assert.ok(item.definition.length>120,topic);
  assert.ok(item.formula.length>20,topic);
  assert.ok(item.worked.length>35,topic);
  assert.ok(item.steps.length>55,topic);
  assert.equal(item.practice.length,3,topic);
  for(const [question,answer] of item.practice){
   assert.ok(question.length>=18,topic);
   assert.ok(answer.length>0&&!answer.includes('Открытое задание'),topic);
  }
 }
});
test('Broadly matched topics are explicitly described as unverified overviews',()=>{
 for(const row of overview){
  assert.match(row.entry.content.verified,/Обзорный материал/);
  assert.equal(row.entry.content.quality,'overview');
  assert.ok(row.entry.content.practice.length===3);
 }
});
test('Independent mathematical answer assertions for curated examples',()=>{
 const byTopic=t=>W.window.MAcademyCuratedLessons[t];
 assert.ok(byTopic('Арифметическая прогрессия').steps.includes('22'));
 assert.ok(byTopic('Сумма членов арифметической прогрессии').steps.includes('120'));
 assert.ok(byTopic('Геометрическая прогрессия').steps.includes('162'));
 assert.ok(byTopic('Сумма членов геометрической прогрессии').steps.includes('93'));
 assert.ok(byTopic('Квадратные уравнения').steps.includes('x = 2'));
 assert.ok(byTopic('Пропорция и её основное свойство').steps.includes('x = 6'));
 assert.ok(byTopic('Простейшие тригонометрические уравнения').steps.includes('5π/6'));
 assert.ok(byTopic('Равнобедренный треугольник').steps.includes('70°'));
 
 assert.ok(byTopic('Проценты').steps.includes('25%'));
 assert.ok(byTopic('Теорема Пифагора').steps.includes('10 см'));
 assert.ok(byTopic('Теорема косинусов').steps.includes('√39'));
 assert.ok(byTopic('Производная функции').steps.includes('7'));
 assert.ok(byTopic('Первообразная').steps.includes('3x²−4x+C'));
 assert.ok(byTopic('Логарифм числа').steps.includes('log₂32=5'));
 assert.ok(byTopic('Метод математической индукции').steps.includes('(k+1)(k+2)/2'));
 assert.ok(byTopic('Десятичные дроби').steps.includes('4,35'));
 assert.ok(byTopic('Координатная прямая').steps.includes('7'));
 assert.ok(byTopic('Линейные уравнения').steps.includes('x=8'));
 assert.ok(byTopic('Сумма углов треугольника').steps.includes('65°'));
 assert.ok(byTopic('Теорема Виета').steps.includes('3 и 4'));
 assert.ok(byTopic('Бесконечно убывающая геометрическая прогрессия').steps.includes('24'));
 assert.ok(byTopic('Уравнение касательной').steps.includes('4x−4'));
 assert.ok(byTopic('Определённый интеграл').steps.includes('9−0=9'));
 assert.ok(byTopic('Линейные неравенства').steps.includes('x≥−3'));
 assert.ok(byTopic('Системы линейных неравенств').steps.includes('(−2;4]'));
 assert.ok(byTopic('Площадь треугольника').steps.includes('42 см²'));
 assert.ok(byTopic('Объёмы многогранников').steps.includes('60 см³'));

});
test('Lessons load specific curriculum content before overview knowledge base',()=>{
 const html=readFileSync(new URL('lesson.html',root),'utf8');
 assert.ok(html.indexOf('lesson-curated.js')<html.indexOf('lesson-content.js'));
 assert.match(html,/lesson\.content\.quality==="topic-specific"/);
 assert.match(html,/role="note"/);
});
