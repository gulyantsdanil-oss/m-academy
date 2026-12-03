import {readFileSync,appendFileSync} from 'node:fs';
const path=process.argv[2]||'lighthouse-home.json';
const raw=JSON.parse(readFileSync(path,'utf8'));
const cats=raw.categories||{};
const metrics=[['performance','Производительность'],['accessibility','Доступность'],['best-practices','Лучшие практики'],['seo','SEO']].map(([id,label])=>({id,label,score:Math.round((cats[id]?.score??0)*100)}));
const measured=raw.audits||{};
const summary=['## Lighthouse — локальная тестовая среда','',...metrics.map(m=>'- '+m.label+': **'+m.score+'/100**'),'',
'Метрики измерены на локальном сервере GitHub Actions с эмуляцией Lighthouse, а не на реальном устройстве пользователя и не на производственном домене.',
''];
for(const [id,label] of [['first-contentful-paint','FCP'],['largest-contentful-paint','LCP'],['total-blocking-time','TBT'],['cumulative-layout-shift','CLS'],['speed-index','Speed Index']]){
 const m=measured[id];if(m)summary.push('- '+label+': '+m.displayValue);
}
const output=summary.join('\n')+'\n';process.stdout.write(output);
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,output);
const bounds={performance:70,accessibility:90,'best-practices':80,seo:80};
const poor=metrics.filter(m=>m.score<bounds[m.id]);if(poor.length){process.stderr.write('Lighthouse floor was not reached: '+poor.map(m=>m.id+'='+m.score).join(', ')+'\n');process.exitCode=1}
