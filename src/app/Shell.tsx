import {useEffect,useState,type ReactNode} from 'react'
import {Link,NavLink,useLocation,useNavigate} from 'react-router-dom'
import {Baby,Bell,CalendarDays,ChevronDown,CircleHelp,FlaskConical,Globe,GraduationCap,Heart,LayoutDashboard,LogOut,Menu,MessageSquare,ReceiptText,Search,Settings,ShieldCheck,Star,Users,WalletCards,Flag,SlidersHorizontal,UserRound,RotateCcw,CalendarClock,BookOpenCheck} from 'lucide-react'
import {useData,login,logout,reset,storageIssue,update,clearDrafts} from '../services/store'
import {person} from '../domain/rules'
import {Ask,Avatar,Brand,Btn,Err,Modal,Notice,Sel,toast} from '../components/ui'
import {useT} from '../i18n'
import type {Role} from '../domain/types'
export const quick=[['p1','Parent',Users],['t1','Teacher',GraduationCap],['admin','Admin',ShieldCheck]] as const
export function useEnter(){
 const nav=useNavigate(),t=useT()
 return (id:string)=>{try{const role=login(id);clearDrafts();nav('/'+role+'/dashboard',{replace:true});return true}catch{toast(t('This account is suspended. Choose another demo account.'));return false}}
}
export function DemoChoices({close}:{close:()=>void}){
 const s=useData(),t=useT(),enter=useEnter(),[id,choose]=useState(s.user||'p1'),[confirm,ask]=useState(false),[error,fail]=useState('')
 const nav=useNavigate()
 function go(id:string){if(enter(id))close();else fail('This account is suspended. Try another account.')}
 return <Modal title={t('Choose a demo account')} close={close}><div className="stack"><Notice>{t('Fictional data only. Verification, payments and messages are simulated in this browser.','மாதிரி தரவை மட்டும் பயன்படுத்தவும். இந்த உலாவியில் மட்டுமே மாற்றங்கள் தெரியும்.')}</Notice><div className="choicegrid">{[...quick,['t13','Expired teacher',CalendarClock] as const].map(([id,label,Icon])=><Btn tone="outline" key={id} onClick={()=>go(id)}><Icon size={20}/>{t(label)}</Btn>)}</div><Sel label="All demo accounts" value={id} on={choose} options={[...s.parents,...s.teachers,{name:'Demo Admin',role:'admin',id:'admin'}].map(u=>[u.id,u.name+' · '+u.role+' ('+u.id+')'])}/><Err msg={error}/><Btn onClick={()=>go(id)}>{t('Continue')}</Btn><button className="textbtn center" onClick={()=>ask(true)}><RotateCcw size={16}/>{t('Reset demo data')}</button></div>{confirm&&<Ask title="Reset demo data?" body="This clears all locally saved changes, profiles and requests. You’ll return to login." close={()=>ask(false)} confirm={()=>{reset();close();nav('/login',{replace:true})}} label="Reset demo data" danger/>}</Modal>
}
function Language(){
 const s=useData()
 return <label className="language"><Globe size={18}/><span>{s.lang==='ta'?'தமிழ்':'English'}</span><ChevronDown size={15}/><select aria-label="Language / மொழி" value={s.lang} onChange={e=>update(d=>{d.lang=e.target.value as 'en'|'ta'})}><option value="en">English</option><option value="ta">தமிழ்</option></select></label>
}
export function DemoSwitch(){const [open,set]=useState(false),t=useT();return <><button className="demobtn" onClick={()=>set(true)}><FlaskConical size={15}/>{t('Demo mode')}<ChevronDown size={14}/></button>{open&&<DemoChoices close={()=>set(false)}/>}</>}
export function PublicHeader({split=false}:{split?:boolean}){const t=useT(),s=useData(),u=person(s);return <header className={'publichead '+(split?'splithead':'')}><Brand to={u?'/'+u.role+'/dashboard':'/login'}/><div className="headlinks"><DemoSwitch/><span className="vertline"/><Language/><Link to="/help" className="helplink"><CircleHelp size={18}/>{t('Help')}</Link></div></header>}
export function Footer(){const t=useT();return <footer><span>© 2026 TutorConnect</span><nav>{['About','How it works','FAQ','Help','Terms','Privacy'].map((label,i)=><Link to={['/about','/how-it-works','/faq','/help','/terms','/privacy'][i]} key={label}>{t(label)}</Link>)}</nav></footer>}
export function Connectivity(){
 const [off,set]=useState(!navigator.onLine)
 useEffect(()=>{const listen=()=>set(!navigator.onLine);window.addEventListener('online',listen);window.addEventListener('offline',listen);return()=>{window.removeEventListener('online',listen);window.removeEventListener('offline',listen)}},[])
 return off||storageIssue()?<div className="offline" role="status">{off?'Offline. Local demo changes can still be made.':'Storage unavailable. Changes will be lost on refresh.'} <button onClick={()=>window.location.reload()}>Retry</button></div>:null
}
type Item=[string,string,typeof Bell]
const navigation:Record<Role,Item[]>={
 parent:[['dashboard','Dashboard',LayoutDashboard],['search','Find tutors',Search],['children','My children',Baby],['favourites','Favourites',Heart],['bookings','Demo requests',CalendarDays],['messages','Messages',MessageSquare]],
 teacher:[['dashboard','Dashboard',LayoutDashboard],['profile','My profile',UserRound],['requests','Demo requests',CalendarDays],['availability','Availability',CalendarClock],['messages','Messages',MessageSquare],['reviews','Reviews',Star],['subscription','Subscription',WalletCards],['billing','Billing',ReceiptText]],
 admin:[['dashboard','Dashboard',LayoutDashboard],['teachers','Teachers',GraduationCap],['users','Parents',Users],['subscriptions','Subscriptions',WalletCards],['bookings','Demo requests',CalendarDays],['reports','Reports',Flag],['reviews','Reviews',BookOpenCheck],['settings','Configuration',SlidersHorizontal]]}
export function useLogout(){const nav=useNavigate();return()=>{logout();nav('/login',{replace:true})}}
export function Shell({children}:{children:ReactNode}){
 const s=useData(),u=person(s)!,t=useT(),loc=useLocation(),signout=useLogout()
 const [menu,set]=useState(false),[account,show]=useState(false),[exit,ask]=useState(false)
 const base='/'+u.role+'/',unread=s.alerts.filter(a=>!a.read&&a.user===s.user).length
 useEffect(()=>{set(false);show(false)},[loc.pathname,s.user])
 const links:Item[]=[...navigation[u.role],['notifications','Notifications',Bell],[u.role==='admin'?'account':'settings','Settings',Settings]]
 const nav=<nav className="sidelinks" aria-label="Workspace">{links.map(([path,name,I])=><NavLink key={path} to={base+path} onClick={()=>set(false)}><I size={19}/>{t(name)}{path==='notifications'&&!!unread&&<span className="bubble">{unread}</span>}</NavLink>)}<Link to="/help"><CircleHelp size={19}/>{t('Help & support')}</Link><button onClick={()=>{set(false);ask(true)}}><LogOut size={19}/>{t('Log out')}</button></nav>
 return <div className="workspace"><header className="apphead"><div className="row"><button className="iconbtn mobilemenu" aria-label="Open navigation" onClick={()=>set(true)}><Menu/></button><Brand to={base+'dashboard'}/></div><div className="headlinks"><DemoSwitch/><Language/><Link className="iconbtn bell" aria-label={t('Notifications')+' '+unread} to={base+'notifications'}><Bell size={21}/>{unread>0&&<span>{unread}</span>}</Link><button className="userbtn" aria-label="Account menu" onClick={()=>show(true)}><Avatar size={36} name={u.name} photo={u.role==='teacher'?u.photo:-1}/><span><b>{u.name}</b><small>{t(u.role==='teacher'?'Teacher':u.role==='admin'?'Admin':'Parent')}</small></span><ChevronDown size={16}/></button></div></header><div className="shell"><aside className="sidebar">{nav}</aside><main className="page" id="main" key={s.user}>{children}</main></div>
 {menu&&<Modal title="TutorConnect" close={()=>set(false)}>{nav}<Language/></Modal>}
 {account&&<Modal title={u.name} close={()=>show(false)}><div className="stack"><Language/><Link className="btn outline" to={base+(u.role==='admin'?'account':'settings')} onClick={()=>show(false)}>{t('Account settings')}</Link><Btn tone="outline" onClick={()=>{show(false);ask(true)}}>{t('Log out')}</Btn></div></Modal>}
 {exit&&<Ask title={t('Log out')+'?'} body="Your fictional demo changes will stay in this browser." close={()=>ask(false)} confirm={signout} label="Log out"/>}</div>
}
