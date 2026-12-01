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
assert.ok(modes.size>=55,'Too few specialized topic experiment types '+modes.size);
const sample=(topic,values)=>{
 const p=c.find(p=>p.topics.includes(topic)),course=c.indexOf(p),i=p.topics.indexOf(topic);
 return engines.render(registry.create(p,topic,course,i),values);
};
const numeric=(result,key)=>{const found=result.metrics.find(x=>x[0]===key);assert.ok(found,'Metric missing '+key);return Number(found[1])};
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
console.log('PASS '+count+' topics, '+modes.size+' thematic models, '+checks+' diagram and computation checks');
console.log('PASS 11 independent numerical invariants');
