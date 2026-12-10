import {useState} from 'react'
import {Link,useLocation,useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {Ban,CalendarDays,Flag,MessageSquare,Star} from 'lucide-react'
import {Area,Ask,Badge,Btn,Empty,Err,Field,Modal,Notice,ReportForm,Sel,Status,Tick,Title,attempt,toast,toggle} from '../components/ui'
import {update,useData} from '../services/store'
import {marketplace} from '../services/marketplace'
import {actions,available,options,parentOf,person,sendMessage,teacherOf,weekly} from '../domain/rules'
import {dayKey,clock,shortDate,stamp,when,money} from '../domain/time'
import {statuses,type DemoBooking as Booking,type TeacherPublicProfile as Tutor,type Status as Stage,type Mode} from '../domain/types'
import {useT} from '../i18n'
export function Block({teacher}:{teacher:string}){
 const s=useData(),p=parentOf(s),[ask,set]=useState(false),blocked=p?.blocked.includes(teacher)
 if(!p)return null
 return <><button className="textbtn red" onClick={()=>set(true)}><Ban size={16}/>{blocked?'Unblock':'Block'} tutor</button>{ask&&<Ask title={blocked?'Unblock this tutor?':'Block this tutor?'} body={blocked?'This tutor can appear in results and messages again.':'New messages and requests will stop. Existing bookings can still be managed.'} danger={!blocked} close={()=>set(false)} confirm={()=>update(d=>{parentOf(d).blocked=toggle(p.blocked,teacher)})}/>}</>
}
export function BookingForm({tutor:a,close}:{tutor:Tutor;close:()=>void}){
 const s=useData(),p=parentOf(s),t=useT(),nav=useNavigate(),slots=options(s,a,p.id)
 const [cid,child]=useState(p.selected),c=p.children.find(k=>k.id===cid)||p.children[0]
 const [subject,sub]=useState(a.subjects.find(v=>c?.subjects.includes(v))||a.subjects[0]),[mode,choose]=useState<Mode>(a.modes.includes(c?.mode)?c.mode:a.modes[0]),[budget,setBudget]=useState(c?.budget||a.fee)
 const [date,setDate]=useState(slots[0]?.slice(0,10)||dayKey(1)),[slot,pick]=useState(''),[alt,second]=useState(''),[notes,note]=useState(''),[ok,agree]=useState(false),[stage,step]=useState(0),[error,fail]=useState('')
 const [sending,setSending]=useState(false)
 const fits=c&&a.grades.includes(c.grade)&&a.boards.includes(c.board)
 async function send(){
  if (sending) return
  setSending(true)
  try {
   const id=await marketplace.requestDemo(p.id,{teacher:a.id,subject,mode,slot,alternate:alt,budget,childId:c.id,notes,consent:ok})
   nav('/parent/bookings/'+id,{state:{submitted:id}})
  } catch(e){fail((e as Error).message)}
  finally {setSending(false)}
 }
 return <Modal wide title={t(stage?'Review request':'Book free demo')} close={close}>
 {!c?<Empty title="Add a child to book a demo"><Link to="/parent/children">{t('Add child')}</Link></Empty>:<form className="stack" onSubmit={e=>{e.preventDefault();if(stage)return send();if(!fits||!slot||budget<=0)return fail(t('Select a matching child, an available time and a positive budget.','குழந்தை, நேரம் மற்றும் கட்டணத்தைத் தேர்வு செய்க.'));step(1);fail('')}}>
 <div className="between"><b>{a.name}</b><Badge tone="ok">{s.config.duration} min · {t('Free','இலவசம்')} · IST</Badge></div>
 {!stage?<><div className="formgrid"><Sel label="Child" value={c.id} options={p.children.map(k=>[k.id,k.nickname+' · '+t('Class')+' '+k.grade+' · '+k.board])} on={v=>{child(v);const k=p.children.find(k=>k.id===v)!;setBudget(k.budget);sub(a.subjects.find(x=>k.subjects.includes(x))||a.subjects[0]);choose(a.modes.includes(k.mode)?k.mode:a.modes[0])}}/><Sel label="Subject" value={subject} on={sub} options={a.subjects}/><Sel label="Tuition mode" value={mode} on={v=>choose(v as Mode)} options={a.modes}/><Field label="Budget per hour (₹)" type="number" min="1" max="99999" required value={budget||''} onChange={e=>setBudget(+e.target.value)}/></div>
 {!fits&&<Notice warn>This tutor teaches Classes {a.grades.join(', ')} and {a.boards.join(', ')}. Select another child or tutor. <Link to="/parent/children">Edit child profiles</Link></Notice>}
 <Sel label="Preferred date" value={date} on={v=>{setDate(v);pick('');second('');fail('')}} options={[...new Set(slots.map(x=>x.slice(0,10)))].map(d=>[d,shortDate(d)])}/>
 <fieldset><legend>{t('Preferred time')} · IST</legend><div className="row chips">{a.slots.filter(x=>x.day===weekly(date)).sort((x,y)=>x.time.localeCompare(y.time)).map(x=>{const v=date+'T'+x.time;return <button type="button" key={v} disabled={!available(s,a,p.id,v)} className="chip" aria-pressed={slot===v} onClick={()=>{pick(v);if(v===alt)second('');fail('')}}>{clock(x.time)}</button>})}</div></fieldset>
 <Sel label="Alternate slot" value={alt} empty={t('Optional','விருப்பத் தேர்வு')} options={slots.filter(x=>x!==slot).map(x=>[x,when(x)])} on={second}/>
 <Area label="Learning notes" placeholder={t('Topics to cover. No contact details or address.','பாடத் தலைப்புகள் மட்டும். தொடர்பு விவரங்கள் வேண்டாம்.')} value={notes} on={note}/></>:<><dl className="facts">{[['Parent',p.id],['Child',c.nickname+' · '+t('Class')+' '+c.grade+' · '+c.board],['Subject',t(subject)],['Tuition mode',t(mode)],['Preferred time',when(slot)],['Alternate slot',when(alt)],['Budget per hour (₹)',money(budget)],['Learning notes',notes||'—']].map(([k,v])=><div key={k}><dt>{t(k)}</dt><dd>{v}</dd></div>)}</dl><Tick checked={ok} on={agree} required>{t('I am the parent or guardian and consent to share these fictional lesson details with the tutor.','நான் பெற்றோர் அல்லது பாதுகாவலர். இந்த மாதிரி விவரங்களை ஆசிரியருடன் பகிர ஒப்புக்கொள்கிறேன்.')}</Tick></>}
 {mode==='Home'&&<Notice warn>A guardian must be present. Never share an exact home address in the demo.</Notice>}<Err msg={error}/><div className="actions">{!!stage&&<Btn tone="outline" onClick={()=>{step(0);fail('')}}>{t('Back')}</Btn>}<Btn type="submit" disabled={sending||!fits||(!stage&&!slots.length)}>{t(stage?'Send request':'Review request')}</Btn></div></form>}</Modal>
}
export function BookingRows({items}:{items:Booking[]}){
 const s=useData(),r=person(s)!.role,t=useT()
 if(!items.length)return <Empty title={t('No sessions here yet','இன்னும் வகுப்புகள் இல்லை')}/>
 return <div className="rows">{items.map(b=><Link key={b.id} className="lineitem" to={(r==='teacher'?'/teacher/requests/':r==='admin'?'/admin/bookings?ref=':'/parent/bookings/')+b.id}><CalendarDays size={21}/><div className="grow"><b>{t(b.subject)} · {r==='teacher'?b.child.nickname:teacherOf(s,b.teacher).name}</b><small>{when(b.slot)} · {t(b.mode)} · {b.id}</small></div><Status value={b.state}/></Link>)}</div>
}
const labels:Partial<Record<Stage,string>>={Accepted:'Accept',Rejected:'Reject','Reschedule requested':'Reschedule',Confirmed:'Confirm',Cancelled:'Cancel',Completed:'Mark complete'}
function Detail({b}:{b:Booking}){
 const s=useData(),u=person(s)!,t=useT(),teacher=teacherOf(s,b.teacher),parent=u.role==='parent',admin=u.role==='admin'
 const [action,set]=useState<Stage>(),[slot,pick]=useState(''),[reason,write]=useState(''),[error,fail]=useState(''),[stars,rate]=useState(0),[feedback,type]=useState(''),[flag,show]=useState(false)
 const [saving,setSaving]=useState(false)
 const submitted=useLocation().state?.submitted===b.id
 const choices=options(s,teacher,b.parent,b.id,b.duration).filter(x=>x!==b.slot)
 async function changeBooking(){
  if(!action||saving)return
  setSaving(true)
  try {
   await marketplace.changeBooking(u.id,b.id,action,reason,slot)
   set(undefined)
   toast(t(action))
  } catch(e){fail((e as Error).message)}
  finally {setSaving(false)}
 }

 async function postReview(){
  if(saving)return
  setSaving(true)
  try {
   await marketplace.postReview(u.id,b.id,stars,feedback)
   toast('Review saved.')
  }catch(e){toast((e as Error).message)}
  finally {setSaving(false)}
 }
 const reviewed=s.reviews.some(v=>v.booking===b.id)
 return <div className="stack narrow"><Link to={parent?'/parent/bookings':admin?'/admin/bookings':'/teacher/requests'}>{t('Demo requests')}</Link><Title title={t(b.subject)+' · '+b.id} sub={when(b.slot)}><Status value={b.state}/></Title>
 {parent&&submitted&&b.state==='Pending'&&<Notice><strong>{t('Request sent')} · {b.id}</strong> {t('Switch to this teacher in Demo mode to respond.','பதிலளிக்க மாதிரி முறையில் இந்த ஆசிரியரைத் தேர்ந்தெடுக்கவும்.')}</Notice>}
 <section className="panel stack"><dl className="facts">{[...(parent||admin?[['Tutor',teacher.name]]:[]),['Student',b.child.nickname+' · '+t('Class')+' '+b.child.grade+' · '+b.child.board],['Tuition mode',t(b.mode)+' · '+b.duration+' min'],['Preferred time',when(b.slot)],['Alternate slot',when(b.alternate)],['Learning notes',b.notes||'—'],['Reason',b.reason]].filter(([,v])=>v).map(([k,v])=><div key={k}><dt>{t(k)}</dt><dd>{v}</dd></div>)}</dl>
 {b.mode==='Home'?<Notice warn>Home tuition requires separate screening. A guardian must attend. Do not share exact addresses.</Notice>:b.state==='Confirmed'&&<Notice>Online meeting · The sample meeting room is reserved. Video calls are disabled in this demo.</Notice>}
 {!admin&&<div className="row">{actions(b,u.role).map(a=><Btn key={a} tone={a==='Cancelled'||a==='Rejected'?'outline':''} onClick={()=>{set(a);pick(choices.includes(b.alternate)?b.alternate:'');write('');fail('')}}>{t(labels[a]!)}</Btn>)}<Link className="btn outline" to={'/'+u.role+'/messages?booking='+b.id}><MessageSquare size={16}/>{t('Messages')}</Link><button className="textbtn" onClick={()=>show(true)}><Flag size={16}/>Report</button></div>}</section>
 {parent&&b.state==='Completed'&&(reviewed?<Notice>Review saved. Thank you for your feedback.</Notice>:<form className="panel stack" onSubmit={e=>{e.preventDefault();void postReview()}}><h2>Review this demo</h2><div className="row">{[1,2,3,4,5].map(n=><button type="button" aria-label={n+' stars'} key={n} aria-pressed={n<=stars} onClick={()=>rate(n)}><Star size={28} color="#bc7910" fill={n<=stars?'#ffbf3b':'none'}/></button>)}</div><Area label="Feedback" value={feedback} on={type} required placeholder="Share your experience without contact details."/><Btn type="submit" disabled={!stars||saving}>Post review</Btn></form>)}
 <section className="panel stack"><h2>Booking history</h2>{[...b.history].reverse().map((a,i)=><div className="between" key={i}><Status value={a.state}/><small>{when(a.slot)}</small><span className="small muted">Updated {stamp(a.at)}</span></div>)}</section>
 {action&&<Modal title={t(labels[action]!)+' · '+b.id} close={()=>set(undefined)}><form className="stack" onSubmit={e=>{e.preventDefault();void changeBooking()}}><p>{action==='Completed'?'Simulate the end of this demo class now?':t(b.subject)+' · '+when(b.slot)}</p>
 {action==='Reschedule requested'&&<Sel label="Alternate slot" options={choices.map(v=>[v,when(v)])} value={slot} on={pick} empty="Select a time" required/>}
 {['Rejected','Cancelled','Reschedule requested'].includes(action)&&<Area label={action==='Rejected'?'Reason':'Reason (optional)'} value={reason} on={write} required={action==='Rejected'}/>}<Err msg={error}/><Btn type="submit" disabled={saving}>{t('Confirm')}</Btn></form></Modal>}
 {flag&&<ReportForm target={b.id} close={()=>show(false)}/>}</div>
}
function Messages({items}:{items:Booking[]}){
 const s=useData(),[q,set]=useSearchParams(),b=items.find(x=>x.id===q.get('booking'))||items[0],t=useT(),parent=person(s)?.role==='parent'
 const [body,type]=useState(''),[flag,show]=useState(false)
 if(!b)return <Empty title="Conversations start with a demo request"/>
 const blocked=parentOf(s,b.parent).blocked.includes(b.teacher),messages=s.messages.filter(m=>m.booking===b.id)
 return <div className="stack narrow"><Title title={t('Messages')} sub="Local conversations only. Never share contact details or addresses."/><Sel label="Conversation" options={items.map(x=>[x.id,(parent?teacherOf(s,x.teacher).name:'Parent of '+x.child.nickname)+' · '+x.subject+' · '+x.id])} value={b.id} on={v=>{set({booking:v});type('')}}/><div className="panel stack"><div className="between"><Link to={(parent?'/parent/bookings/':'/teacher/requests/')+b.id}>{b.id} · {t(b.subject)}</Link><div className="row"><button className="textbtn" onClick={()=>show(true)}>Report</button>{parent&&<Block teacher={b.teacher}/>}</div></div><hr/>
 {!messages.length&&<Empty title="No messages yet"/>}{messages.map((m,i)=><div key={i} className={'chat '+(m.from===s.user?'mine':'')}><b>{m.from===s.user?'You':m.from===b.teacher?teacherOf(s,b.teacher).name:'Parent'}</b><p>{m.body}</p><small>{stamp(m.at)}</small></div>)}
 {blocked?<Notice warn>Conversation blocked.</Notice>:<form className="stack" onSubmit={e=>{e.preventDefault();attempt(()=>{update(d=>sendMessage(d,b.id,body));type('')})}}><Area label="Message" value={body} on={type} required/><Btn type="submit">{t('Send')}</Btn></form>}</div>{flag&&<ReportForm target={b.id} close={()=>show(false)}/>}</div>
}
export default function Bookings(){
 const s=useData(),u=person(s)!,t=useT(),{id}=useParams(),loc=useLocation(),[params]=useSearchParams(),ref=id||(u.role==='admin'&&params.get('ref')),[status,set]=useState(params.get('status')||''),[date,pick]=useState('')
 const items=s.bookings.filter(b=>u.role==='admin'||[b.parent,b.teacher].includes(u.id)),item=items.find(b=>b.id===ref)
 if(loc.pathname.endsWith('messages'))return <Messages items={items}/>
 if(ref)return item?<Detail b={item} key={item.id}/>:<Empty title="Request unavailable"><Link to={'/'+u.role+'/dashboard'}>{t('Dashboard')}</Link></Empty>
 return <div className="stack"><Title title={t(u.role==='parent'?'My demo requests':'Demo requests')} sub="Times shown in IST. All classes are simulated."/><div className="panel stack"><div className="row filtersrow"><Sel label="Status" value={status} on={set} options={statuses} empty="Any"/><Field label="Preferred date" type="date" value={date} onChange={e=>pick(e.target.value)}/><button className="textbtn" onClick={()=>{set('');pick('')}}>{t('Clear all')}</button></div><BookingRows items={items.filter(b=>(!status||b.state===status)&&(!date||b.slot.startsWith(date)))}/></div></div>
}
