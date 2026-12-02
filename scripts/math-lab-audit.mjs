/* Full curriculum math-lab verification: all course-topic instances and core invariants. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const script=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const scope={window:{},Math,console};
vm.createContext(scope);
for(const name of ['curriculum-data.js','math-lab-engines.js','math-lab-topic-specs.js','math-lab-topic-render.js'])
 vm.runInContext(script(name),scope,{filename:name,timeout:3000});
const {MAcademyCurriculum:c,MAcademyLabTopics:registry,MAcademyLabSpecial:engines}=scope.window;
assert.equal(c.length,16,'Expected 16 program tracks');
const seen=new Set(),modes=new Set();let count=0,checks=0;
for(const [course,p] of c.entries()){
 for(const [index,name] of p.topics.entries()){
  const t=registry.create(p,name,course,index);count++;modes.add(t.mode);
  assert.ok(!seen.has(t.id),'Duplicate topic key '+t.id);seen.add(t.id);
  assert.notEqual(t.mode,'overview','Unmapped subject '+t.topic);
  assert.ok(t.question.length>15&&t.challenge.includes(name),'Missing topic inquiry for '+name);
  const d=engines.parameters(t);
  assert.equal(d.length,10,'Expected two complete slider definitions at '+name);
  for(const [A,B] of [[d[4],d[9]],[d[2],d[7]],[d[3],d[8]]]){
   const answer=engines.render(t,{a:A,b:B});
   assert.ok(answer.svg.includes('<svg')&&answer.svg.includes('</svg>'),name+': missing SVG');
   assert.ok(!/NaN|Infinity|undefined/.test(answer.svg),name+': invalid drawing');
   assert.ok(answer.formula&&answer.metrics.length>0,name+': missing calculations');
   assert.ok(answer.metrics.every(row=>row.length===2&&row[0]),name+': invalid metric');
   checks++;
  }
 }
}
assert.equal(count,342);
assert.ok(modes.size>=61,'Too few specialized topic experiment types '+modes.size);
const sample=(topic,values)=>{
 const p=c.find(p=>p.topics.includes(topic)),course=c.indexOf(p),i=p.topics.indexOf(topic);
 return engines.render(registry.create(p,topic,course,i),values);
};
const numeric=(result,key)=>{const found=result.metrics.find(x=>x[0]===key);assert.ok(found,'Metric missing '+key);return Number(String(found[1]).replace("°","").replace(",", "."))};
const approx=(a,b,context)=>assert.ok(Math.abs(a-b)<.012,context+' expected '+b+' got '+a);
approx(numeric(sample('Теорема Пифагора',{a:3,b:4}),'c'),5,'Pythagoras');
approx(numeric(sample('Нахождение процента от числа',{a:25,b:80}),'Часть'),20,'Percent');
approx(numeric(sample('Дискриминант',{a:-5,b:6}),'D = p²−4q'),1,'Quadratic discriminant');
approx(numeric(sample('Подобие треугольников',{a:4,b:1.5}),'Площадь ×'),2.25,'Similarity');
approx(numeric(sample('Определённый интеграл',{a:0,b:3}),'Значение'),4.8,'Integral');
approx(numeric(sample('Первообразная',{a:0,b:3}),'Значение'),4.8,'Antiderivative illustration');
approx(numeric(sample('Пирамида',{a:3,b:5}),'Объём'),15,'Square pyramid');
approx(numeric(sample('Конус',{a:3,b:5}),'Объём'),15*Math.PI,'Cone');
approx(numeric(sample('Призма',{a:3,b:5}),'Объём'),45,'Prism');
approx(numeric(sample('Сложение и вычитание обыкновенных дробей',{a:3,b:8}),'Значение'),.5,'Fraction addition');
approx(numeric(sample('Формула Ньютона—Лейбница',{a:0,b:3}),'Значение'),4.8,'Newton Leibniz');
const lookup=(course,index)=>{
 const p=c[course],topic=p.topics[index];return registry.create(p,topic,course,index);
};
for(const [course,index,expected] of [
 [0,14,'rounding'],[3,15,'triangleAngles'],[4,0,'root'],[4,5,'quadraticEq'],
 [4,13,'graphPower'],[4,14,'graphPower'],[5,11,'pythagorean'],
 [7,9,'triangle'],[7,10,'triangle'],[8,27,'derivative'],
 [10,9,'radicalEquation'],[10,11,'expEquation'],[10,16,'logEquation'],
 [14,4,'radicalEquation'],[14,6,'expEquation'],[14,9,'logEquation']
])assert.equal(lookup(course,index).mode,expected,'Wrong pedagogical model at '+course+':'+index);
assert.ok(lookup(8,15).limited,'Bayes experiment must be identified as a partial example');
assert.ok(lookup(9,10).limited,'Three perpendiculars theorem must be identified as partial');
assert.match(lookup(4,0).question,/корн|степен/i,'Question must match overridden root model');
const five=engines.parameters(lookup(0,0));assert.equal(five[1],0,'Grade 5 natural numbers must not include negatives');
const square=engines.parameters(lookup(4,0));assert.equal(square[6],2);assert.equal(square[7],2);
approx(numeric(sample('Округление чисел',{a:12.56,b:1}),'Результат'),12.6,'Rounding to tenths');
approx(numeric(sample('Округление чисел',{a:12.56,b:0}),'Результат'),13,'Rounding to whole');
approx(numeric(sample('Сумма углов треугольника',{a:55,b:65}),'Угол C'),60,'Triangle angles');
approx(numeric(sample('Теорема Виета',{a:-5,b:6}),'x₁+x₂'),5,'Vieta sum');
approx(numeric(sample('Теорема Виета',{a:-5,b:6}),'x₁·x₂'),6,'Vieta product');
approx(numeric(sample('Перестановки размещения и сочетания',{a:5,b:3}),'Размещения Aₙᵏ'),60,'Arrangements');
approx(numeric(sample('Перестановки размещения и сочетания',{a:5,b:3}),'Сочетания Cₙᵏ'),10,'Combinations');
approx(numeric(sample('Логарифмические уравнения',{a:2,b:3}),'Единственный корень x'),8,'Log equation');
approx(numeric(sample('Показательные уравнения',{a:2,b:8}),'Корень x'),3,'Exponential equation');
approx(numeric(sample('Иррациональные уравнения',{a:3,b:4}),'Предполагаемый корень'),5,'Radical equation');
const manualReview=c.flatMap((p,course)=>p.topics.flatMap((name,index)=>lookup(course,index).limited?[name]:[]));
const direct=sample('Прямая пропорциональность',{a:2,b:3});
assert.equal(direct.formula,'y=kx');
approx(numeric(direct,'y'),6,'Direct proportion');
const inverse=sample('Обратная пропорциональность',{a:6,b:3});
assert.equal(inverse.formula,'y=k/x');
approx(numeric(inverse,'y(x)'),2,'Inverse proportion');
assert.equal(sample('Обратная пропорциональность',{a:6,b:0}).metrics.find(x=>x[0]==='y(x)')[1],'Не определено');
const sina=sample('Тригонометрические неравенства',{a:.5,b:30});
assert.ok(sina.metrics.some(x=>x[0]==='Интервал 1'&&x[1].includes('30°')&&x[1].includes('150°')),'sin x>.5 interval');
const sinb=sample('Тригонометрические неравенства',{a:-.5,b:30});
assert.ok(sinb.metrics.filter(x=>x[0].startsWith('Интервал')).length===2,'sin x>-.5 must have two intervals');
approx(numeric(sample('Тригонометрические неравенства',{a:1,b:30}),'Длина множества решений'),0,'sin x>1 impossible');
approx(numeric(sample('Тригонометрические неравенства',{a:-1,b:30}),'Длина множества решений'),360,'sin x>-1 except one point');
assert.match(sample('Тригонометрические неравенства',{a:.5,b:30}).formula,/sin x >/);
assert.match(sample('Квадратичная функция',{a:1,b:0}).formula,/ax²/);
const sides=sample('Третий признак равенства треугольников',{a:3,b:4});
approx(numeric(sides,'Сторона c'),5,'SSS side length');
assert.match(sample('Второй признак равенства треугольников',{a:5,b:65}).formula,/ASA/);
assert.match(sample('Первый признак равенства треугольников',{a:5,b:3}).formula,/SAS/);
console.log('PASS 12 critical math-domain regressions: proportions, trig intervals, congruence and domains');
console.log('PASS expert alignment: 16 course mappings, 10 new numeric invariants, '+manualReview.length+' transparently scoped examples');
console.log('PASS '+count+' topics, '+modes.size+' thematic models, '+checks+' diagram and computation checks');
console.log('PASS 11 independent numerical invariants');
