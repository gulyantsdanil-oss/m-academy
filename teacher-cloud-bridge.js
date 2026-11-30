/* M-academy opt-in cloud save bridge for teacher editors.
   Requires one authorized, manually synchronized snapshot first.
   Never downloads, deletes, or silently restores browser records. */
(function(){
"use strict";
const PROJECT="https://ohwjlvcahzjktdqgridm.supabase.co";
const PUBLISHABLE="sb_publishable_c4P_s3L5hlyZIGVgQ7I8zQ_G0zFIwSP";
const KEYS=[
"m-academy-ktp-v1","m-academy-ktp-journal-v1","m-academy-ksp-v1",
"m-academy-ksp-autodraft-v1","m-academy-teacher-classes-v1",
"m-academy-lesson-drafts-v1","m-academy-lesson-register-v1",
"m-academy-ktp-lesson-notes-v1","m-academy-ksp-teacher-profile-v1"
];
const root=window.supabase;
let client=null,user=null,timer=null,working=false,dirty=false,blocked=false,retryAllowed=false;
const state=id=>"m-academy-sync-revision-v1::"+id;
const flag=id=>"m-academy-sync-auto-v1::"+id;
const parse=x=>{try{return JSON.parse(x)}catch{return null}};
function entries(){
 const out={};for(const key of KEYS){const v=localStorage.getItem(key);if(v!==null){const parsed=parse(v);if(parsed!==null)out[key]=parsed}}
 return out;
}
function canonical(data){
 if(Array.isArray(data))return "["+data.map(canonical).join(",")+"]";
 if(data&&typeof data==="object")return "{"+Object.keys(data).sort().map(k=>JSON.stringify(k)+":"+canonical(data[k])).join(",")+"}";
 return JSON.stringify(data);
}
function announce(message,warning=false){
 let el=document.getElementById("ma-cloud-save-status");
 if(!el){
  el=document.createElement("aside");el.id="ma-cloud-save-status";
  el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.style.cssText="position:fixed;right:14px;bottom:14px;z-index:2000;background:#211c3e;color:#fff;border-radius:12px;padding:10px 13px;max-width:min(370px,92vw);box-shadow:0 8px 25px #0003;font:12px/1.5 system-ui;display:flex;align-items:center;flex-wrap:wrap;gap:7px";
  document.body.append(el);
 }
 el.replaceChildren();
 const label=document.createElement("span");label.textContent=message;el.append(label);
 const link=document.createElement("a");link.href="./teacher-sync.html";link.style.cssText="color:#d8c5ff;text-decoration:underline";link.textContent="Настройки";el.append(link);
 if(dirty&&enabled()&&!working&&!blocked){
  const retry=document.createElement("button");retry.type="button";retry.textContent="Отправить";
  retry.style.cssText="padding:3px 8px;background:#ddd1ff;color:#292040;border:0;border-radius:7px;cursor:pointer;font:inherit";
  retry.addEventListener("click",()=>{if(!working&&enabled()){if(timer)clearTimeout(timer);timer=null;void commit()}});
  el.append(retry);
 }
 el.style.background=warning?"#8b322b":"#211c3e";
}
function enabled(){return !!user&&localStorage.getItem(flag(user.id))==="on"}
async function commit(){
 if(working||blocked||!dirty||!enabled()||document.visibilityState!=="visible")return;
 working=true;
 let lastError="";
 const activeUserId=user.id;
 announce("Отправка сохранённых изменений в облако…");
 try{
  const known=Number(localStorage.getItem(state(activeUserId))||0);
  if(!known){blocked=true;announce("Облако не привязано. Сначала выполните ручную синхронизацию.",true);return}
  const {data,error}=await client.from("teacher_sync_snapshots")
   .select("payload,revision").eq("user_id",activeUserId).maybeSingle();
  if(user?.id!==activeUserId){blocked=true;announce("Аккаунт изменился во время отправки. Локальные данные сохранены.",true);return}
  if(error)throw error;
  if(!data||data.revision!==known){
   blocked=true;localStorage.removeItem(flag(user.id));
   announce("Конфликт облачной версии. Автосохранение остановлено; локальные материалы сохранены.",true);return
  }
  const current=entries(),cloud=data.payload?.entries;
  if(!cloud||typeof cloud!=="object"||Array.isArray(cloud)||Object.keys(cloud).some(k=>!(k in current))){
   blocked=true;announce("Состав облачной копии отличается. Откройте синхронизацию для проверки.",true);return
  }
  if(canonical(current)===canonical(cloud)){dirty=false;announce("Облако уже содержит последнюю версию.");return}
  const bytes=new TextEncoder().encode(JSON.stringify(current)).length;
  if(bytes>2800000){blocked=true;announce("Превышен размер копии 2,8 МБ. Локальные данные сохранены.",true);return}
  // Another local edit while awaiting Supabase must remain dirty.
  const before=canonical(current),payload={version:1,entries:current,device:"teacher-editor",savedAt:new Date().toISOString()};
  if(user?.id!==activeUserId){blocked=true;announce("Аккаунт изменился. Отправка остановлена.",true);return}
  const {data:updated,error:writeError}=await client.from("teacher_sync_snapshots")
    .update({payload,revision:known+1,updated_at:new Date().toISOString()})
    .eq("user_id",activeUserId).eq("revision",known).select("revision").maybeSingle();
  if(writeError)throw writeError;
  if(!updated){blocked=true;localStorage.removeItem(flag(user.id));announce("Конфликт записи. Автосохранение остановлено.",true);return}
  localStorage.setItem(state(activeUserId),String(updated.revision));
  retryAllowed=true;
  dirty=canonical(entries())!==before;
  announce("✓ КСП/КТП сохранён в облаке. Версия "+updated.revision+".");
 }catch(e){lastError="Ошибка облака: "+String(e.message||e)+". Локальная копия сохранена."}
 finally{
  working=false;
  if(lastError)announce(lastError,true);
  if(retryAllowed&&dirty&&!blocked&&enabled())schedule();
  retryAllowed=false;
 }
}
function schedule(){
 if(timer)clearTimeout(timer);
 timer=setTimeout(()=>{timer=null;void commit()},1500);
}
function notify(key){
 if(!KEYS.includes(key))return;
 dirty=true;
 if(!navigator.onLine){announce("Сохранено на устройстве. Нет подключения к интернету.",true);return}
 if(!enabled()){announce("Сохранено на устройстве. Облачное автосохранение не включено.");return}
 announce("Сохранено локально. Ожидается отправка в облако.");schedule();
}
async function initialize(){
 if(!root?.createClient)return;
 try{
  client=root.createClient(PROJECT,PUBLISHABLE,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"implicit"}});
  const {data}=await client.auth.getUser();user=data?.user||null;
  if(enabled())announce("Облачное автосохранение включено.");
  client.auth.onAuthStateChange((event,session)=>{const previous=user?.id;user=event==="SIGNED_OUT"?null:session?.user||null;if(previous!==user?.id)blocked=false;if(enabled()&&dirty)schedule();if(!user&&dirty)announce("Сохранено локально. Для синхронизации требуется вход через Google.")});
 }catch(e){console.warn("Cloud sync not initialized",e)}
}
window.MAcademyCloudBridge={notify};
window.addEventListener("pagehide",()=>{if(timer)clearTimeout(timer)});
window.addEventListener("online",()=>{if(dirty&&enabled()&&!blocked){announce("Подключение восстановлено. Можно отправить изменения.");schedule()}});
void initialize();
})();