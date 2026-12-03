'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useState} from 'react';
import {getSupabase} from '@/lib/supabase';

type Role='admin'|'teacher'|'student';
const publicNav=[
 {href:'/',label:'Главная',icon:'⌂'},
 {href:'/explore',label:'Математика 5–11',icon:'∑'},
 {href:'/#math-lab',label:'Лаборатория',icon:'◈'}
];
const workspace=[
 {href:'/overview',label:'Мой кабинет',icon:'◫',roles:['admin','teacher','student']},
 {href:'/curriculum',label:'КТП',icon:'▤',roles:['teacher']},
 {href:'/lessons',label:'Уроки',icon:'✎',roles:['teacher']},
 {href:'/classes',label:'Классы',icon:'▦',roles:['admin','teacher','student']},
 {href:'/admin/roster',label:'Участники',icon:'♙',roles:['admin']},
 {href:'/assignments',label:'Задания',icon:'☑',roles:['admin','teacher','student']},
 {href:'/results',label:'Результаты',icon:'▥',roles:['teacher','student']},
 {href:'/lab-reports',label:'Исследования',icon:'◉',roles:['teacher','student']},
 {href:'/auth-check',label:'Проверка доступа',icon:'◇',roles:['admin','teacher','student']}
];
export function SiteHeader(){
 const pathname=usePathname();
 const [roles,setRoles]=useState<Role[]>([]);
 const [menu,setMenu]=useState(false);
 useEffect(()=>{
  const sb=getSupabase();if(!sb)return;
  let live=true;
  const update=async()=>{
   const {data:{user}}=await sb.auth.getUser();if(!live)return;
   if(!user){setRoles([]);return}
   const {data}=await sb.from('memberships').select('role').eq('user_id',user.id).eq('active',true);
   if(live)setRoles(Array.from(new Set(((data||[]) as {role:Role}[]).map(x=>x.role))));
  };
  void update();
  const {data:{subscription}}=sb.auth.onAuthStateChange(()=>{void update()});
  return()=>{live=false;subscription.unsubscribe()};
 },[]);
 useEffect(()=>setMenu(false),[pathname]);
 const navigation=[...publicNav,...workspace.filter(x=>x.roles.some(role=>roles.includes(role as Role)))];
 const isCurrent=(href:string)=>href==='/'?pathname==='/':!href.includes('#')&&(pathname===href||pathname?.startsWith(href+'/'));
 return <header className="home-header inner-header">
  <a className="skip-nav" href="#main-content">Перейти к содержимому</a>
  <div className="home-header-inner">
   <Link className="home-wordmark" href="/" aria-label="M-academy — главная">
    <span className="home-logo">M</span>
    <span className="home-wordmark-text">M-academy<small>Математика · исследования · открытия</small></span>
   </Link>
   <span className="home-stage"><span className="home-stage-dot"/> Школьная математическая среда</span>
   <div className="home-header-right">
    <Link href="/help" className="home-help-link">Помощь</Link>
    <Link className="home-logout" href="/#academy-access">Личный кабинет <span aria-hidden="true">↗</span></Link>
    <button type="button" className="mobile-nav-toggle" aria-expanded={menu} aria-controls="inner-navigation" onClick={()=>setMenu(v=>!v)}>{menu?'Закрыть':'Меню'} <span aria-hidden="true">{menu?'×':'☰'}</span></button>
   </div>
  </div>
  <nav id="inner-navigation" className={'home-navigation'+(menu?' nav-open':'')} aria-label="Разделы платформы">
   <div className="home-navigation-inner">
    {navigation.map(item=>{
     const current=isCurrent(item.href);
     return <Link key={item.href} href={item.href} className={'home-nav-item'+(current?' home-nav-current':'')} aria-current={current?'page':undefined} onClick={()=>setMenu(false)}>
      <span aria-hidden="true">{item.icon}</span>{item.label}
     </Link>
    })}
   </div>
  </nav>
 </header>;
}
