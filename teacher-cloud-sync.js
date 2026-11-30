/* M-academy private cross-device teacher backup and restore.
   Manual synchronization is intentional: no silent replacement of browser records. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const SUPABASE_URL="https://ohwjlvcahzjktdqgridm.supabase.co";
const KEY="sb_publishable_c4P_s3L5hlyZIGVgQ7I8zQ_G0zFIwSP";
const SCHEMA=1;
const STORE=[
 ["m-academy-ktp-v1","КТП"],
 ["m-academy-ktp-journal-v1","Даты, разделы и статусы КТП"],
 ["m-academy-ksp-v1","Сохранённые КСП"],
 ["m-academy-ksp-autodraft-v1","Черновики КСП"],
 ["m-academy-teacher-classes-v1","Мои классы"],
 ["m-academy-lesson-drafts-v1","Материалы Lesson Studio"],
 ["m-academy-lesson-register-v1","Реестр уроков"],
 ["m-academy-ktp-lesson-notes-v1","Заметки к урокам КТП"],
 ["m-academy-ksp-teacher-profile-v1","Профиль педагога"]
];
const keys=STORE.map(x=>x[0]);
const root=window.supabase;
const client=root?.createClient?root.createClient(SUPABASE_URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"implicit"}}):null;
let user=null,busy=false,cloud=null,pendingRestore=null;
const storageState=uid=>"m-academy-sync-revision-v1::"+uid;
const autoFlag=uid=>"m-academy-sync-auto-v1::"+uid;
let autoRunning=false;
let autoTimer=null;
const AUTO_INTERVAL_MS=15000;
function autoEnabled(){return !!user&&localStorage.getItem(autoFlag(user.id))==="on"}
function autoStatus(msg){const node=$("autoStatus");if(node)node.textContent=msg}
function updateAutoUI(){
 const enabled=autoEnabled();
 if($("autoToggle")){$("autoToggle").checked=enabled;$("autoToggle").disabled=!user}
 if(!user)autoStatus("Войдите через Google для включения автообновления.");
 else if(!enabled)autoStatus("Автообновление выключено.");
 else autoStatus("Активно на этой вкладке; проверка каждые 15 секунд.");
}
function stableJson(value){
 if(Array.isArray(value))return "["+value.map(stableJson).join(",")+"]";
 if(value&&typeof value==="object")
  return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+stableJson(value[k])).join(",")+"}";
 return JSON.stringify(value);
}
async function autoTick(){
 if(autoRunning||busy||!autoEnabled()||!user||document.visibilityState!=="visible")return;
 autoRunning=true;
 try{
  const entries=collect();
  if(!Object.keys(entries).length)return;
  const known=Number(localStorage.getItem(storageState(user.id))||0);
  if(!known){autoStatus("Приостановлено: сначала выполните ручную загрузку либо полное восстановление из облака.");return}
  const {data:remote,error}=await client.from("teacher_sync_snapshots")
   .select("payload,revision,updated_at").eq("user_id",user.id).maybeSingle();
  if(error)throw error;
  if(!remote||remote.revision!==known){
   localStorage.removeItem(autoFlag(user.id));updateAutoUI();
   autoStatus("Остановлено: облачная версия изменилась. Сначала сравните записи вручную.");return
  }
  const old=remote.payload?.entries;
  if(!old||typeof old!=="object"||Array.isArray(old))throw new Error("Неверный облачный формат");
  // Never use automatic sync to delete or replace a dataset absent locally.
  if(Object.keys(old).some(k=>!Object.prototype.hasOwnProperty.call(entries,k))){
   localStorage.removeItem(autoFlag(user.id));updateAutoUI();
   autoStatus("Остановлено: не все облачные наборы присутствуют на устройстве. Выполните выборочное восстановление.");return
  }
  const same=stableJson(entries)===stableJson(old);
  if(same){autoStatus("Данные синхронизированы. Версия "+known+".");return}
  const size=new TextEncoder().encode(JSON.stringify(entries)).length;
  if(size>2800000){localStorage.removeItem(autoFlag(user.id));updateAutoUI();autoStatus("Остановлено: превышен лимит облачной копии 2,8 МБ.");return}
  const payload={version:SCHEMA,entries,device:"browser-auto",savedAt:new Date().toISOString()};
  const {data:updated,error:writeError}=await client.from("teacher_sync_snapshots")
   .update({payload,revision:known+1,updated_at:new Date().toISOString()})
   .eq("user_id",user.id).eq("revision",known).select("revision").maybeSingle();
  if(writeError)throw writeError;
  if(!updated){localStorage.removeItem(autoFlag(user.id));updateAutoUI();autoStatus("Конфликт: облачная версия изменилась. Автообновление отключено.");return}
  localStorage.setItem(storageState(user.id),String(updated.revision));
  cloud={payload,revision:updated.revision,updated_at:payload.savedAt};render();
  autoStatus("✓ Автоматически сохранена версия "+updated.revision+".");
 }catch(e){autoStatus("Ошибка проверки: "+(e?.message||String(e))+". Локальные данные сохранены.")}
 finally{autoRunning=false}
}
function configureAuto(checked){
 if(!user){updateAutoUI();return}
 if(checked){
  if(!Number(localStorage.getItem(storageState(user.id))||0)){
   autoStatus("Сначала выполните первую ручную загрузку или полное восстановление из облака.");updateAutoUI();return
  }
  if(!confirm("Включить автоматическую отправку локальных изменений в ваше облако, пока эта вкладка открыта? Изменения других устройств без предварительного согласования будут блокировать отправку.")){updateAutoUI();return}
  localStorage.setItem(autoFlag(user.id),"on");updateAutoUI();void autoTick();
 }else{
  localStorage.removeItem(autoFlag(user.id));updateAutoUI();
 }
}

const show=(msg,kind="info")=>{$("status").textContent=msg;$("status").dataset.kind=kind};
const safeJson=value=>{try{return JSON.parse(value)}catch{return undefined}};
function collect(){
 const entries={};
 for(const key of keys){const raw=localStorage.getItem(key);if(raw===null)continue;const parsed=safeJson(raw);if(parsed!==undefined)entries[key]=parsed}
 return entries;
}
function summarize(entries){
 const count=Object.keys(entries||{}).length;
 const items=Object.entries(entries||{}).map(([key,data])=>{
  const size=typeof data==="object"&&data!==null?Object.keys(data).length:0;
  return (STORE.find(x=>x[0]===key)?.[1]||key)+": "+size;
 });
 return {count,items};
}
function auditEntries(entries){
 const plans=entries?.["m-academy-ktp-v1"]||{},journal=entries?.["m-academy-ktp-journal-v1"]||{},ksps=entries?.["m-academy-ksp-v1"]||{};
 const items=[];
 if(!plans||typeof plans!=="object"||Array.isArray(plans))return items;
 for(const [key,p] of Object.entries(plans)){
  if(!p||!Array.isArray(p.rows))continue;
  const actualJournal=journal?.[key]?.items||{};
  let dates=0,sections=0,goals=0,ready=0,done=0;
  for(const [i,row] of p.rows.entries()){
   const override=actualJournal[String(i)]||{};
   if(String(override.date||row?.date||"").trim())dates++;
   if(String(override.section||row?.section||"").trim())sections++;
   if(String(row?.goals||"").trim())goals++;
   if(override.status==="ready")ready++;
   if(override.status==="done")done++;
  }
  const linkedKsp=Object.values(ksps).filter(v=>v?.ktpRef?.planKey===key&&Number.isInteger(v.ktpRef.rowIndex)).length;
  items.push({key,grade:String(p.grade||""),subject:String(p.subject||""),year:String(p.year||""),lessons:p.rows.length,dates,sections,goals,ready,done,linkedKsp});
 }
 return items.sort((a,b)=>a.grade.localeCompare(b.grade,"ru")||a.subject.localeCompare(b.subject,"ru"));
}
function showAudit(entries,heading){
 const report=$("auditReport"),body=$("auditRows");
 if(!report||!body)return;
 const data=auditEntries(entries),highlight=data.filter(x=>x.grade==="6Е"&&/math|матем/i.test(x.subject));
 report.hidden=false;$("auditTitle").textContent=heading;
 body.replaceChildren();
 if(!data.length){const p=document.createElement("p");p.textContent="В выбранных данных КТП не обнаружены.";body.append(p);return}
 for(const item of data){
  const p=document.createElement("p");p.style.padding="12px";p.style.background="#f8f6ff";p.style.borderRadius="10px";p.style.margin="7px 0";
  p.textContent=[item.grade,item.subject,item.year].filter(Boolean).join(" · ")+" — "+item.lessons+" уроков; с датами: "+item.dates+"; с разделами: "+item.sections+"; с целями: "+item.goals+"; подготовлено: "+item.ready+"; проведено: "+item.done+"; связанных КСП: "+item.linkedKsp;
  if(highlight.includes(item)){p.style.border="1px solid #8c78dc"}
  body.append(p);
 }
}
function compareAudit(expected,actual){
 const a=auditEntries(expected),b=auditEntries(actual),map=new Map(b.map(x=>[x.key,x]));
 const fields=["lessons","dates","sections","goals","ready","done","linkedKsp"];
 const problems=[];
 for(const item of a){const there=map.get(item.key);if(!there){problems.push("Не найден план: "+item.grade+" "+item.subject);continue}
  for(const field of fields)if(there[field]!==item[field])problems.push(item.grade+" "+item.subject+" — "+field+": ожидалось "+item[field]+", найдено "+there[field]);
 }
 // Verify all restored data, not just summary counts.
 for(const [key,value] of Object.entries(expected||{})){
  if(!keys.includes(key))continue;
  if(!(key in (actual||{}))){problems.push("Отсутствует набор: "+key);continue}
  if(JSON.stringify(value)!==JSON.stringify(actual[key]))problems.push("Данные набора изменились: "+key);
 }
 return problems;
}
function backupJson(){
 const entries=collect();const json=JSON.stringify({version:SCHEMA,exportedAt:new Date().toISOString(),entries},null,2);
 const file=new Blob([json],{type:"application/json"}),blobUrl=URL.createObjectURL(file);
 const link=document.createElement("a");link.href=blobUrl;link.download="M-academy-local-backup-"+new Date().toISOString().slice(0,10)+".json";
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(blobUrl),1500)
}
function validatedEntries(doc){
 if(!doc||typeof doc!=="object"||Array.isArray(doc)||doc.version!==SCHEMA||!doc.entries||typeof doc.entries!=="object"||Array.isArray(doc.entries))throw new Error("Файл не является поддерживаемой резервной копией M-academy.");
 const entries=Object.entries(doc.entries).filter(([key])=>keys.includes(key));
 if(!entries.length)throw new Error("В архиве нет поддерживаемых материалов.");
 const clean={};
 for(const [key,val] of entries){
  if(val===null||typeof val!=="object"||Array.isArray(val)&&key!=="m-academy-teacher-classes-v1")throw new Error("Неверный формат набора: "+key);
  if(key==="m-academy-teacher-classes-v1"&&!Array.isArray(val))throw new Error("Неверный формат списка классов.");
  clean[key]=val;
 }
 return clean;
}
function restoreEntries(entries){
 const selected=Object.entries(entries);
 const before=new Map(selected.map(([key])=>[key,localStorage.getItem(key)]));
 try{for(const [key,data] of selected)localStorage.setItem(key,JSON.stringify(data))}
 catch(e){
  for(const [key,old] of before){try{if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old)}catch{}}
  throw new Error("Не удалось записать данные. Изменения отменены: "+String(e));
 }
 return selected.length;
}
async function importArchive(file){
 if(!file)return;
 if(file.size>5500000)throw new Error("Размер архива превышает 5,5 МБ.");
 const raw=await file.text(),doc=safeJson(raw),entries=validatedEntries(doc);
 prepareRestore(entries,"archive");
}
function valueSignature(v){return JSON.stringify(v)}
function prepareRestore(entries,source,revision=null){
 const selected=validatedEntries({version:SCHEMA,entries});
 pendingRestore={entries:selected,source,revision};
 const holder=$("restoreOptions");holder.replaceChildren();
 for(const [key,data] of Object.entries(selected)){
  const localRaw=localStorage.getItem(key),old=localRaw===null?undefined:safeJson(localRaw);
  const state=old===undefined?"Нет на устройстве":valueSignature(old)===valueSignature(data)?"Совпадает":"Отличается";
  const row=document.createElement("label");row.style.cssText="display:flex;align-items:center;gap:10px;border:1px solid #e3ddf4;border-radius:10px;padding:10px;margin:7px 0;cursor:pointer";
  const cb=document.createElement("input");cb.type="checkbox";cb.value=key;cb.checked=state!=="Совпадает";cb.dataset.restoreChoice="1";
  const description=document.createElement("span");description.textContent=(STORE.find(item=>item[0]===key)?.[1]||key)+" — "+state;
  row.append(cb,description);holder.append(row);
 }
 $("restoreSource").textContent=source==="cloud"?"Источник: облако, версия "+revision:"Источник: выбранный JSON-архив";
 $("restorePreview").hidden=false;
 showAudit(selected,"Проверка "+(source==="cloud"?"облака":"архива")+" перед выборочным восстановлением");
 const preview=previewSafeMerge(selected);
 $("mergeSummary").textContent="Безопасное объединение: новых записей "+preview.added+", конфликтов "+preview.conflicts+".";
 show("Можно восстановить целые наборы или безопасно добавить отсутствующие записи. Локальные материалы пока не изменены.");
 $("restorePreview").scrollIntoView({behavior:"smooth",block:"nearest"});
}
function applyPreparedRestore(){
 if(!pendingRestore){show("Сначала выберите источник данных.","error");return}
 const chosen=[...document.querySelectorAll('input[data-restore-choice="1"]:checked')].map(x=>x.value);
 if(!chosen.length){show("Нет выбранных наборов для восстановления.");return}
 const entries=Object.fromEntries(chosen.map(key=>[key,pendingRestore.entries[key]]));
 const overwritten=chosen.filter(key=>localStorage.getItem(key)!==null);
 const complete=chosen.length===Object.keys(pendingRestore.entries).length;
 const prompt="Восстановить "+chosen.length+" наборов? "+overwritten.length+" существующих наборов будут заменены. Локальная резервная копия будет скачана перед изменением. Продолжить?";
 if(!confirm(prompt))return;
 backupJson();
 const count=restoreEntries(entries);
 const restored=collect();
 const differences=Object.entries(entries).filter(([key,value])=>!(key in restored)||JSON.stringify(restored[key])!==JSON.stringify(value)).map(([key])=>"Не совпадает набор: "+key);
 if(pendingRestore.source==="cloud"&&user){
  if(complete)localStorage.setItem(storageState(user.id),String(pendingRestore.revision));
  else localStorage.removeItem(storageState(user.id)); // partial restore must not authorize future wholesale overwrite
 }
 showAudit(collect(),"Проверка после восстановления");
 pendingRestore=null;$("restorePreview").hidden=true;render();
 show(differences.length?"⚠ Восстановлено, но обнаружены различия: "+differences.slice(0,3).join("; "):
  "✓ Восстановлено "+count+" наборов. Остальные локальные данные не менялись. Обновите страницы M-academy.",
  differences.length?"error":"ok");
}
/* Non-destructive record merge: only missing keys are imported.
   Existing values and conflicting records are never overwritten. */
function mergePlainMap(local,incoming){
 if(!local||typeof local!=="object"||Array.isArray(local)||!incoming||typeof incoming!=="object"||Array.isArray(incoming))return {value:local,added:0,conflicts:1};
 const merged={...local};let added=0,conflicts=0;
 for(const [key,remote] of Object.entries(incoming)){
  if(!Object.prototype.hasOwnProperty.call(local,key)){merged[key]=remote;added++}
  else if(valueSignature(local[key])!==valueSignature(remote))conflicts++;
 }
 return {value:merged,added,conflicts};
}
function mergeJournal(local,incoming){
 if(!local||typeof local!=="object"||Array.isArray(local)||!incoming||typeof incoming!=="object"||Array.isArray(incoming))return {value:local,added:0,conflicts:1};
 const merged={...local};let added=0,conflicts=0;
 for(const [planKey,remotePlan] of Object.entries(incoming)){
  if(!Object.prototype.hasOwnProperty.call(local,planKey)){merged[planKey]=remotePlan;added++;continue}
  const localPlan=local[planKey];
  if(!remotePlan||typeof remotePlan!=="object"||!localPlan||typeof localPlan!=="object"||Array.isArray(remotePlan)||Array.isArray(localPlan)){if(valueSignature(remotePlan)!==valueSignature(localPlan))conflicts++;continue}
  const oldRows=localPlan.items,newRows=remotePlan.items;
  if(!oldRows||!newRows||typeof oldRows!=="object"||typeof newRows!=="object"||Array.isArray(oldRows)||Array.isArray(newRows)){
   if(valueSignature(remotePlan)!==valueSignature(localPlan))conflicts++;continue;
  }
  const result=mergePlainMap(oldRows,newRows);
  if(result.added){merged[planKey]={...localPlan,items:result.value};added+=result.added}
  conflicts+=result.conflicts;
 }
 return {value:merged,added,conflicts};
}
function mergeDataset(key,local,remote){
 if(local===undefined)return {value:remote,added:1,conflicts:0};
 if(valueSignature(local)===valueSignature(remote))return {value:local,added:0,conflicts:0};
 if(key==="m-academy-ktp-journal-v1")return mergeJournal(local,remote);
 if(key==="m-academy-teacher-classes-v1"||key==="m-academy-ksp-teacher-profile-v1")
  return {value:local,added:0,conflicts:1}; // arrays and profile are not safe to merge by index
 return mergePlainMap(local,remote);
}
function previewSafeMerge(entries){
 const proposed={},stats=[];
 for(const [key,incoming] of Object.entries(entries)){
  if(!keys.includes(key))continue;
  const localRaw=localStorage.getItem(key),local=localRaw===null?undefined:safeJson(localRaw);
  if(localRaw!==null&&local===undefined){stats.push({key,added:0,conflicts:1});continue}
  const result=mergeDataset(key,local,incoming);
  if(result.added>0)proposed[key]=result.value;
  stats.push({key,added:result.added,conflicts:result.conflicts});
 }
 return {proposed,stats,added:stats.reduce((n,x)=>n+x.added,0),conflicts:stats.reduce((n,x)=>n+x.conflicts,0)};
}
function applySafeMerge(){
 if(!pendingRestore){show("Сначала выберите облако или JSON-архив.","error");return}
 const selectedKeys=[...document.querySelectorAll('input[data-restore-choice="1"]:checked')].map(x=>x.value);
 if(!selectedKeys.length){show("Выберите наборы для объединения.");return}
 const selected=Object.fromEntries(selectedKeys.map(k=>[k,pendingRestore.entries[k]]));
 const preview=previewSafeMerge(selected);
 $("mergeSummary").textContent="Новых записей: "+preview.added+"; конфликтующих: "+preview.conflicts+" (останутся без изменений).";
 if(!preview.added){show("Новых записей не найдено. Все существующие данные оставлены без изменений.","info");return}
 if(!confirm("Добавить "+preview.added+" отсутствующих записей? "+preview.conflicts+" конфликтующих записей останутся без изменений. Перед переносом будет скачан JSON-архив текущих данных."))return;
 // Recalculate immediately before committing; never reuse an old plan.
 const fresh=previewSafeMerge(selected);
 backupJson();
 const changed=restoreEntries(fresh.proposed);
 const problems=Object.entries(fresh.proposed).filter(([k,v])=>valueSignature(safeJson(localStorage.getItem(k)))!==valueSignature(v));
 if(pendingRestore.source==="cloud"&&user)localStorage.removeItem(storageState(user.id));
 pendingRestore=null;$("restorePreview").hidden=true;
 showAudit(collect(),"Данные после безопасного объединения");render();
 show(problems.length?"⚠ Обнаружены расхождения после объединения: "+problems.map(x=>x[0]).join(", "):
  "✓ Добавлено "+fresh.added+" записей в "+changed+" наборах. Конфликтующих записей: "+fresh.conflicts+". Существующие записи не заменялись.",
  problems.length?"error":"ok");
}
function setBusy(v){busy=v;for(const id of ["login","logout","upload","download","backup","refresh","importBtn","restoreApply","restoreCancel","mergeApply"])$(id).disabled=v}
async function withBusy(fn){if(busy)return;setBusy(true);try{await fn()}catch(e){show("Ошибка: "+(e?.message||String(e)),"error")}finally{setBusy(false)}}
function render(){
 updateAutoUI();
 $("loginPanel").hidden=!!user;$("syncPanel").hidden=!user;$("logout").hidden=!user;
 $("account").textContent=user?"Аккаунт: "+(user.email||user.id):"Вход не выполнен";
 const local=summarize(collect());$("localCount").textContent=local.count+" из "+keys.length+" наборов";$("localDetails").textContent=local.items.join(" · ")||"Пока нет локальных данных";
 $("cloudCount").textContent=cloud?Object.keys(cloud.payload?.entries||{}).length+" наборов":"Нет облачной копии";
 $("cloudRevision").textContent=cloud?"Версия "+cloud.revision+" · "+new Date(cloud.updated_at).toLocaleString("ru-RU"):"Данных нет";
}
async function refresh(){
 if(!user)return;
 const {data,error}=await client.from("teacher_sync_snapshots").select("payload,revision,updated_at").eq("user_id",user.id).maybeSingle();
 if(error)throw error;cloud=data;render();
}
async function signIn(){
 show("Перенаправление для входа через Google…");
 const {error}=await client.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});
 if(error)throw error;
}
async function signOut(){const {error}=await client.auth.signOut();if(error)throw error;user=null;cloud=null;render();show("Вы вышли из облачного аккаунта. Локальные файлы остались на этом компьютере.")}
async function upload(){
 if(!user)return;
 await refresh();
 const entries=collect(),count=Object.keys(entries).length;
 showAudit(entries,"Данные этого компьютера перед отправкой в облако");
 if(!count){show("На этом компьютере нет данных для загрузки. Пустую копию не отправляем.","error");return}
 const last=Number(localStorage.getItem(storageState(user.id))||0);
 if(cloud&&last!==cloud.revision){show("Облачные данные уже существуют или были изменены на другом компьютере. Сначала скачайте их и проверьте локальные записи. Для безопасности загрузка остановлена.","error");return}
 const size=new TextEncoder().encode(JSON.stringify(entries)).length;
 if(size>2800000){show("Объём локальных данных слишком велик для этой копии ("+Math.ceil(size/1024)+" КБ). Сделайте JSON-архив и сократите объём.","error");return}
 const prompt="Загрузить "+count+" наборов данных с этого компьютера в приватное облако? "+(cloud?"Текущая облачная версия будет заменена.":"Это первая облачная копия.")+" Перед продолжением рекомендуем скачать локальную резервную копию.";
 if(!confirm(prompt))return;
 const payload={version:SCHEMA,entries,device:"browser",savedAt:new Date().toISOString()};
 if(cloud){
  const {data,error}=await client.from("teacher_sync_snapshots")
    .update({payload,revision:cloud.revision+1,updated_at:new Date().toISOString()})
    .eq("user_id",user.id).eq("revision",cloud.revision).select("revision").maybeSingle();
  if(error)throw error;if(!data){show("Облачная версия изменилась во время загрузки. Обновите её перед повтором.","error");await refresh();return}
  localStorage.setItem(storageState(user.id),String(data.revision));
 }else{
  const {data,error}=await client.from("teacher_sync_snapshots")
    .insert({user_id:user.id,payload,revision:1}).select("revision").single();
  if(error)throw error;localStorage.setItem(storageState(user.id),String(data.revision));
 }
 await refresh();show("✓ Данные загружены в приватное облако. На другом компьютере войдите в этот же аккаунт и нажмите «Скачать из облака».","ok")
}
async function download(){
 if(!user)return;
 await refresh();
 if(!cloud?.payload?.entries){show("Облачной копии ещё нет.","error");return}
 const entries=validatedEntries(cloud.payload);
 prepareRestore(entries,"cloud",cloud.revision);
}
$("autoToggle").addEventListener("change",event=>configureAuto(event.target.checked));
$("login").addEventListener("click",()=>withBusy(signIn));
$("logout").addEventListener("click",()=>withBusy(signOut));
$("upload").addEventListener("click",()=>withBusy(upload));
$("download").addEventListener("click",()=>withBusy(download));
$("refresh").addEventListener("click",()=>withBusy(async()=>{await refresh();show("Состояние облака обновлено.")}));
$("backup").addEventListener("click",()=>{backupJson();show("Локальная резервная копия подготовлена для скачивания.")});
$("importBtn").addEventListener("click",()=>{if(!busy)$("importFile").click()});
$("restoreApply").addEventListener("click",()=>withBusy(async()=>applyPreparedRestore()));
$("mergeApply").addEventListener("click",()=>withBusy(async()=>applySafeMerge()));
$("restoreCancel").addEventListener("click",()=>{pendingRestore=null;$("restorePreview").hidden=true;show("Восстановление отменено. Локальные данные не изменены.")});
$("importFile").addEventListener("change",event=>{const file=event.target.files?.[0];event.target.value="";if(file)withBusy(()=>importArchive(file))});
async function init(){
 if(!client){show("Облачный сервис временно недоступен. Перенос JSON-архивом работает без Google.","error");$("login").disabled=true;return}
 try{
  const {data,error}=await client.auth.getUser();
  if(error&&error.name!=="AuthSessionMissingError")throw error;
  user=data?.user||null;render();
  if(user){await refresh();show("Подключено. Выберите загрузку или скачивание данных.")}
  else show("Для облачной синхронизации войдите через Google. Локальные материалы остаются доступными без входа.");
 }catch(e){show("Не удалось проверить вход: "+e.message,"error")}
}
client?.auth.onAuthStateChange((event,session)=>{
 if(event==="SIGNED_IN"&&session?.user?.id!==user?.id){user=session.user;render();setTimeout(()=>withBusy(refresh),0)}
 if(event==="SIGNED_OUT"){user=null;cloud=null;render()}
});
render();showAudit(collect(),"Данные текущего компьютера");init();
autoTimer=setInterval(()=>{void autoTick()},AUTO_INTERVAL_MS);
window.addEventListener("pagehide",()=>{if(autoTimer)clearInterval(autoTimer)});
})();
