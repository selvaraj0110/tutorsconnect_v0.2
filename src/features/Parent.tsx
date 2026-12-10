import {useEffect,useState} from 'react'
import {Link,useLocation,useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {BadgeCheck,BookOpen,BriefcaseBusiness,CalendarDays,CalendarCheck,Flag,Heart,House,MapPin,Monitor,Search as SearchIcon,SlidersHorizontal,Star,X} from 'lucide-react'
import {Avatar,Badge,Btn,Empty,Field,Modal,Notice,Rating,ReportForm,Sel,Title,attempt,toast,toggle} from '../components/ui'
import {useT} from '../i18n'
import {update,useData} from '../services/store'
import {comparison,options,parentOf,publicProfile,search,teacherOf,toggleComparison,type Filters} from '../domain/rules'
import {clock,dayKey,money,stamp,when} from '../domain/time'
import {languages,modes,states,type TeacherPublicProfile as Tutor} from '../domain/types'
import {Activity} from './Common'
import {Comparison} from './Comparison'
import {BookingForm,BookingRows,Block} from './Bookings'
function Save({id}:{id:string}){
 const p=parentOf(useData()),saved=p.favourites.includes(id)
 return <button className={'iconbtn save '+(saved?'saved':'')} aria-pressed={saved} aria-label={saved?'Remove from favourites':'Add to favourites'} onClick={()=>{update(d=>{parentOf(d).favourites=toggle(p.favourites,id)});toast(saved?'Removed from favourites':'Saved to favourites')}}><Heart fill={saved?'currentColor':'none'}/></button>
}
function SearchBar({q='',on}:{q?:string;on:(q:string)=>void}){
 const t=useT(),[value,set]=useState(q)
 useEffect(()=>set(q),[q])
 return <form className="searchbar" onSubmit={e=>{e.preventDefault();on(value.trim())}}><SearchIcon size={21}/><input type="search" aria-label={t('Search')} value={value} onChange={e=>set(e.target.value)} placeholder={t('Search by name, subject or city')}/><Btn type="submit">{t('Search')}</Btn></form>
}
function Card({tutor:a,compact=false,compare}:{tutor:Tutor;compact?:boolean;compare?:{selected:boolean;disabled:boolean;toggle:()=>void}}){
 const t=useT(),s=useData(),url='/parent/teachers/'+a.id,[show,set]=useState(false)
 const slot=options(s,a,s.user)[0]
 return <article className={'panel tutorcard '+(compact?'compact':'')}><div className="tcfirst"><Avatar name={a.name} photo={a.photo} size={compact?68:88}/><div className="grow"><div className="row"><h3><Link to={url}>{a.name}</Link></h3>{a.sponsored&&<Badge tone="warn">Sponsored</Badge>}</div><div className="row teacherline"><Rating rating={a.rating} count={a.count}/><span className="verified"><BadgeCheck size={16}/>Demo verified</span></div><p className="subtitle">{a.degree}</p></div><Save id={a.id}/></div>
 <div className="row tags">{a.subjects.map(b=><Badge key={b} tone="ok">{t(b)}</Badge>)}</div>
 <div className="metagrid"><span><BookOpen/> {t('Class')} {gradeList(a.grades)} · {a.boards.join(', ')}</span><span><BriefcaseBusiness/>{a.experience} years</span><span><MapPin/>{a.area}, {a.city}</span><span>{a.modes.includes('Online')?<Monitor/>:<House/>}{a.modes.map(m=>t(m)).join(' / ')}</span></div>
 <div className="between fee"><strong>{money(a.fee)}<small> / hour</small></strong><span className="row small"><CalendarCheck size={15}/>{slot?'Next · '+when(slot).replace(', '+slot.slice(0,4),'').replace(' '+slot.slice(0,4),''):'No open slots'}</span></div>
 <div className="row cardbuttons"><Link className="btn outline" to={url}>{t('View profile')}</Link><Btn disabled={!slot} onClick={()=>set(true)}>{t('Book free demo')}</Btn></div>
 {compare&&<label className="tick compare-choice"><input type="checkbox" checked={compare.selected} disabled={compare.disabled} onChange={compare.toggle} aria-label={t('Compare')+' '+a.name}/>{t('Compare')}</label>}
 {show&&<BookingForm tutor={a} close={()=>set(false)}/>}</article>
}
export function gradeList(list:string[]){
 const items=list.map(Number).sort((a,b)=>a-b)
 return items.length>1&&items.at(-1)!-items[0]===items.length-1?items[0]+'–'+items.at(-1):items.join(', ')
}
function Dashboard(){
 const s=useData(),p=parentOf(s),t=useT(),nav=useNavigate()
 const c=p.children.find(a=>a.id===p.selected)||p.children[0],all=search(s),[mode,set]=useState('Recommended tutors')
 const items=mode==='Nearby home tutors'?all.filter(a=>a.city===p.city&&a.modes.includes('Home')).sort((a,b)=>Number(b.area===p.area)-Number(a.area===p.area)||a.distance-b.distance):mode==='Online tutors'?all.filter(a=>a.modes.includes('Online')):mode==='Favourites'?all.filter(a=>p.favourites.includes(a.id)):all.filter(a=>!c||(a.grades.includes(c.grade)&&a.boards.includes(c.board)&&a.subjects.some(v=>c.subjects.includes(v))))
 const bookings=s.bookings.filter(b=>b.parent===p.id&&(!c||c.id===b.child.id)),upcoming=bookings.filter(b=>b.state==='Confirmed').sort((a,b)=>a.slot.localeCompare(b.slot))
 return <div className="stack loose"><Title title={t('Welcome')+', '+p.name.split(' ')[0]} sub={t('Find a tutor for your child or manage your demo classes.','உங்கள் குழந்தைக்கு ஆசிரியரைத் தேடுங்கள் அல்லது வகுப்புகளை நிர்வகிக்கவும்.')}>{c?<Sel label="Select child" value={c.id} on={id=>update(d=>{parentOf(d).selected=id})} options={p.children.map(k=>[k.id,k.nickname+' · '+t('Class')+' '+k.grade])}/>:<Link to="/parent/children" className="btn">{t('Add child')}</Link>}</Title>
 <div className="searchhero stack"><h2>{t('Find a tutor')}</h2><SearchBar on={q=>nav('/parent/search?q='+encodeURIComponent(q))}/><div className="row chips">{[...new Set([...(c?.subjects||[]),...s.config.subjects])].slice(0,5).map(name=><Link className="chip" key={name} to={'/parent/search?subject='+encodeURIComponent(name)}>{t(name)}</Link>)}</div></div>
 <div className="between"><div className="row chips">{['Recommended tutors','Nearby home tutors','Online tutors','Favourites'].map(label=><button className="chip" key={label} aria-pressed={label===mode} onClick={()=>set(label)}>{t(label)}</button>)}</div><Link to="/parent/search">{t('Find tutors')}</Link></div>
 {items.length?<div className="cardgrid">{items.slice(0,3).map(a=><Card key={a.id} tutor={a} compact/>)}</div>:<Empty title={t('No tutors found')}><Link to="/parent/search">Browse all demo tutors</Link></Empty>}
 <p className="small">Fictional profiles for practice. {mode==='Recommended tutors'&&c?'Matches use '+c.nickname+'’s class, board and subjects.':''}{mode==='Nearby home tutors'?'Matches use locality and city. Distances are estimates.':''}</p>
 <div className="twocol"><section className="panel stack"><h2>{t('Upcoming demos')}</h2><BookingRows items={upcoming.slice(0,3)}/></section><Activity limit={3}/></div>
 <section className="panel stack"><div className="between"><h2>{t('My demo requests')}</h2><Link to="/parent/bookings">{t('View requests')}</Link></div><BookingRows items={bookings.slice(0,4)}/></section></div>
}
function Directory({saved=false}:{saved?:boolean}){
 const s=useData(),p=parentOf(s),t=useT(),[params,setParams]=useSearchParams(),[sheet,show]=useState(false),f:Filters=Object.fromEntries(params),page=Math.max(1,Number(f.page)||1)
 const selected=comparison(s),[showComparison,openComparison]=useState(false)
 const list=search(s,f).filter(a=>!saved||p.favourites.includes(a.id)),count=Object.keys(f).filter(k=>!['sort','page'].includes(k)&&f[k]).length
 function change(key:string,v:string){const q=new URLSearchParams(params);q.delete('page');if(v)q.set(key,v);else q.delete(key);setParams(q,{replace:true})}
 const select=(key:string,label:string,options:(string|[string,string])[])=> <Sel key={key} label={label} value={f[key]||''} empty="Any" on={v=>change(key,v)} options={options}/>
 const field=(key:string,label:string)=><Field label={label} inputMode="numeric" value={f[key]||''} placeholder="Any" onChange={e=>change(key,e.target.value.replace(/\D/g,'').slice(0,6))}/>
 const filters=<div className="stack filterbody"><div className="between"><h3>{t('Filters')} {count?'('+count+')':''}</h3><button className="textbtn" onClick={()=>setParams({})}>{t('Clear all')}</button></div>{select('subject','Subject',s.config.subjects)}<div className="pair">{select('grade','Class',s.config.grades)}{select('board','Board',s.config.boards)}</div>{select('mode','Tuition mode',modes)}{select('language','Language',languages)}<div className="pair">{field('min','Min ₹/hr')}{field('max','Max ₹/hr')}</div>
 <details open={!!(f.state||f.city||f.area||f.pin||f.distance)}><summary>Location & distance</summary><div className="stack">{select('state','State',states)}{select('city','City',s.config.cities)}{select('area','Locality',[...new Set(search(s).map(a=>a.area))])}{field('pin','Area PIN')}{select('distance','Distance (est.)',['2','5','10','20'].map(v=>[v,'Within '+v+' km']))}</div></details>
 <details open={!!(f.exp||f.degree||f.rating||f.time||f.verified)}><summary>Tutor preferences</summary><div className="stack">{select('exp','Experience',['1','3','5','8','10','15'].map(v=>[v,v+'+ years']))}{select('degree','Qualification',[...new Set(search(s).flatMap(a=>a.degree.split(', ')))])}{select('rating','Rating',['4','4.5','4.8','4.9'].map(v=>[v,v+'+ stars']))}{select('time','Availability',['Mornings','Evenings','Weekends'])}{select('verified','Verification',['Identity & qualification','Home screened'])}</div></details>{s.config.boards.includes('State Board')&&<p className="small">State Board is enabled for this demo pending client approval.</p>}</div>
 const total=Math.ceil(list.length/5)
 return <div className="stack loose"><Title title={t(saved?'Favourites':'Find tutors')} sub={saved?'Your saved tutors who can take new requests.':t('Explore fictional tutors for home and online tuition.','இணையவழி மற்றும் வீட்டு வகுப்புகளுக்கான மாதிரி ஆசிரியர்கள்.')}/><SearchBar q={f.q} on={v=>change('q',v)}/><div className="directory"><aside className="panel filterpanel">{filters}</aside>
 <div className="stack results"><div className="between"><b aria-live="polite">{list.length} {t(list.length===1?'tutor':'tutors','ஆசிரியர்கள்')}</b><Btn tone="outline sm filtertrigger" onClick={()=>show(true)}><SlidersHorizontal size={17}/>{t('Filters')} {count||''}</Btn><div className="sort">{select('sort','Sort by',[['rating','Highest rated'],['fee','Lowest fee'],['experience','Most experienced'],['distance','Nearest']])}</div></div>
 {selected.length>0&&<section className="comparebar" aria-label={t('Selected tutors')}><div className="between"><strong>{t('Selected tutors')} · {selected.length}/3</strong><Btn tone="outline sm" disabled={selected.length<2} onClick={()=>openComparison(true)}>{t('Compare tutors')}</Btn></div><div className="row chips">{selected.map(tutor=><button key={tutor.id} className="chip" aria-label={t('Remove')+' '+tutor.name} onClick={()=>update(d=>toggleComparison(d,tutor.id))}>{tutor.name}<X size={14}/></button>)}</div></section>}
 {count>0&&<div className="row chips">{Object.entries(f).filter(([k,v])=>v&&!['page','sort'].includes(k)).map(([k,v])=><button className="chip" key={k} onClick={()=>change(k,'')}>{t(v)}<X size={14}/></button>)}<button className="textbtn" onClick={()=>setParams({})}>{t('Clear all')}</button></div>}
 {list.length&&page<=total?list.slice((page-1)*5,page*5).map(a=>{
  const active=selected.some(tutor=>tutor.id===a.id)
  return <Card key={a.id} tutor={a} compare={{selected:active,disabled:!active&&selected.length>=3,toggle:()=>attempt(()=>update(d=>toggleComparison(d,a.id)))}}/>
 }):<div className="panel"><Empty title={t('No tutors found')}><p>{saved?'Save a teacher using the heart on their profile.':'Try a broader search or clear some filters.'}</p>{saved&&!count?<Link to="/parent/search" className="btn">{t('Find tutors')}</Link>:<Btn onClick={()=>setParams({})}>{t('Clear all')}</Btn>}</Empty></div>}
 {total>1&&<nav className="row center" aria-label="Result pages">{Array.from({length:total},(_,i)=><button className="chip" key={i} aria-pressed={i+1===page} onClick={()=>{change('page',String(i+1));window.scrollTo(0,0)}}>{i+1}</button>)}</nav>}</div></div>{showComparison&&selected.length>=2&&<Comparison tutors={selected} close={()=>openComparison(false)}/>}
 {sheet&&<Modal title={t('Filters')} close={()=>show(false)}>{filters}<Btn className="full mt-5" onClick={()=>show(false)}>Show {list.length} tutors</Btn></Modal>}</div>
}
export function Reviews({id}:{id:string}){
 const s=useData(),items=s.reviews.filter(a=>a.teacher===id&&!a.hidden)
 return <div className="stack"><h2>Verified demo reviews</h2><p className="small">Sample ratings include historical reviews. Recent written feedback appears below.</p>{items.map(v=><article className="review stack tight" key={v.id}><div className="between"><b>{v.author}</b><span className="row small">{v.stars} <Star size={15} color="#bf7a08" fill="#ffc24b"/>{stamp(v.at)}</span></div><p>{v.body}</p></article>)}{!items.length&&<Empty title="No written reviews yet"/>}</div>
}
function Profile({id}:{id:string}){
 const s=useData(),p=parentOf(s),t=useT(),a=publicProfile(s,id),[show,set]=useState(''),nav=useNavigate()
 useEffect(()=>{if(a&&s.prefs[p.id]?.analytics)update(d=>{teacherOf(d,id).views++})},[id])
 if(!a)return <Empty title="This profile is unavailable"><Link to="/parent/search">{t('Find tutors')}</Link></Empty>
 const slots=options(s,a,s.user)
 return <div className="stack"><nav className="row crumb"><button className="textbtn" onClick={()=>nav(-1)}>{t('Back')}</button> / <Link to="/parent/search">{t('Find tutors')}</Link> / {a.name}</nav><div className="profilegrid"><div className="stack"><article className="panel stack"><div className="tcfirst"><Avatar name={a.name} photo={a.photo} size={104}/><div className="grow"><h1>{a.name}</h1><p>{a.degree}</p><div className="row"><Rating rating={a.rating} count={a.count}/><Badge tone="ok"><BadgeCheck size={16}/>Demo verified</Badge>{a.sponsored&&<Badge tone="warn">Sponsored</Badge>}</div></div><Save id={id}/></div><hr/><h2>About me</h2><p>{a.bio}</p><h3>How I teach</h3><p>{a.method}</p>
 <dl className="facts">{[['Subject',a.subjects.join(', ')],['Class',gradeList(a.grades)],['Board',a.boards.join(', ')],['Experience',a.experience+' years'],['Language',a.languages.join(', ')],['Tuition mode',a.modes.join(' / ')||'Unavailable'],['Service area',a.area+', '+a.city],['Institution',a.institution]].filter(([,v])=>v).map(([label,value])=><div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}</dl>
 <div className="row"><button className="textbtn" onClick={()=>set('report')}><Flag size={16}/>Report</button><Block teacher={id}/></div></article><article className="panel"><Reviews id={id}/></article></div>
 <aside className="panel stack stickycard"><h2>{money(a.fee)} <small>/ hour</small></h2><p>{s.config.duration}-minute free demo · IST</p><Btn disabled={!a.eligible||!slots.length} onClick={()=>set('book')}><CalendarDays size={18}/>{t('Book free demo')}</Btn><hr/><h3>{t('Availability')}</h3>{!a.eligible||!slots.length?<Notice warn>New demos are unavailable.</Notice>:Array.from({length:5},(_,i)=>dayKey(i)).map(day=><div key={day} className="between"><b className="small">{new Date(day).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})}</b><span className="small muted">{slots.filter(q=>q.startsWith(day)).map(q=>clock(q.slice(11))).join(', ')||'Unavailable'}</span></div>)}<Notice>Use in-app messages only. For home tuition, an adult guardian must be present.</Notice></aside></div>{show==='book'&&<BookingForm tutor={a} close={()=>set('')}/>}{show==='report'&&<ReportForm target={id} close={()=>set('')}/>}</div>
}
export default function Parent(){const loc=useLocation(),{id}=useParams();return id?<Profile id={id}/>:loc.pathname.endsWith('dashboard')?<Dashboard/>:<Directory saved={loc.pathname.endsWith('favourites')}/>}
