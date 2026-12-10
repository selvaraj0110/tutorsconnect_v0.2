import {useEffect,useState,type FormEvent} from 'react'
import {useLocation,useNavigate} from 'react-router-dom'
import {Check,ChevronLeft,Plus,ShieldCheck} from 'lucide-react'
import {Area,Ask,Avatar,Badge,Btn,Chips,Empty,Err,Field,Modal,Notice,Sel,Status,Tick,Title,attempt,toast,toggle} from '../components/ui'
import {Footer,PublicHeader} from '../app/Shell'
import {clearDrafts,update,useData,wizard} from '../services/store'
import {child,newTeacher,parent} from '../mocks/seed'
import {clean,ensure,parentOf,saveChild,saveTeacher,teacherOf} from '../domain/rules'
import {money,clock} from '../domain/time'
import {days,languages,modes,states,type ChildProfile,type ParentProfile,type TeacherPrivateProfile,type AvailabilitySlot,type Mode} from '../domain/types'
import {useT} from '../i18n'
const pinProps={pattern:'[1-9][0-9]{5}',maxLength:6,title:'Six-digit locality PIN',required:true,placeholder:'600020'}
function Place({a,on}:{a:Pick<ParentProfile,'city'|'area'|'pin'|'state'>;on:(value:Partial<Pick<ParentProfile,'city'|'area'|'pin'|'state'>>)=>void}){
 const s=useData()
 return <><Sel label="State" value={a.state} on={state=>on({state})} options={states}/><Sel label="City" value={a.city} on={city=>on({city})} options={s.config.cities} required empty="Select"/><Field label="Locality" required value={a.area} maxLength={45} placeholder="Adyar" onChange={e=>on({area:e.target.value})}/><Field label="Area PIN" inputMode="numeric" {...pinProps} value={a.pin} onChange={e=>on({pin:e.target.value})}/></>
}
function ChildForm({initial,save,back}:{initial:ChildProfile;save:(c:ChildProfile)=>void;back:()=>void}){
 const {config}=useData(),t=useT(),[c,set]=useState(initial),[consent,agree]=useState(false),[err,fail]=useState('')
 function patch(a:Partial<ChildProfile>){set({...c,...a});fail('')}
 return <form className="stack" onSubmit={e=>{e.preventDefault();try{ensure(consent,'Confirm consent first.');save(c)}catch(e){fail((e as Error).message)}}}>
 <Tick checked={consent} on={agree} required>I am the adult parent or guardian and consent to add a fictional child’s learning preferences. I will use a nickname only.</Tick>
 {consent&&<><div className="formgrid"><Field label="Nickname only" required maxLength={18} value={c.nickname} placeholder="Kavin" onChange={e=>patch({nickname:e.target.value})}/><Sel label="Class" value={c.grade} on={grade=>patch({grade})} options={config.grades}/><Sel label="Board" value={c.board} on={board=>patch({board})} options={config.boards}/><Sel label="Tuition mode" value={c.mode} on={mode=>patch({mode:mode as Mode})} options={modes}/><Sel label="Language" value={c.language} on={language=>patch({language})} options={languages}/><Sel label="Preferred time" value={c.times} on={times=>patch({times})} options={['Mornings','Afternoons','Evenings','Weekends']}/><Field label="Budget per hour (₹)" type="number" min="1" max="99999" required value={c.budget||''} onChange={e=>patch({budget:+e.target.value})}/></div><Chips label="Required subjects" options={config.subjects} selected={c.subjects} on={subjects=>patch({subjects})}/>{c.board==='State Board'&&<Notice>State Board is a demo option pending client approval.</Notice>}</>}
 <Err msg={err}/><div className="actions"><Btn tone="outline" onClick={back}>{t('Back')}</Btn><Btn type="submit" disabled={!consent}>{t('Save')}</Btn></div></form>
}
function freshChild(s:ReturnType<typeof useData>){const c=child('');return {...c,grade:s.config.grades.includes('8')?'8':s.config.grades[0],board:s.config.boards[0],subjects:c.subjects.filter(v=>s.config.subjects.includes(v))}}
function Children(){
 const s=useData(),p=parentOf(s),t=useT(),[edit,set]=useState<ChildProfile>(),[remove,ask]=useState<ChildProfile>()
 return <div className="stack narrow"><Title title={t('My children')} sub="Use a fictional nickname for each student."><Btn onClick={()=>set(freshChild(s))}><Plus size={17}/>{t('Add child')}</Btn></Title>{p.children.map(c=><article className="panel stack" key={c.id}><div className="between"><div className="row"><Avatar name={c.nickname}/><div><h2>{c.nickname}</h2><p>{t('Class')} {c.grade} · {c.board}</p></div></div>{p.selected===c.id&&<Badge tone="ok">Selected</Badge>}</div><div className="row">{c.subjects.map(v=><Badge key={v}>{t(v)}</Badge>)}</div><p>{t(c.mode)} · {c.language} · {c.times} · {money(c.budget)}/hour</p><div className="row">{c.id!==p.selected&&<Btn tone="soft sm" onClick={()=>update(d=>{parentOf(d).selected=c.id})}>Select</Btn>}<Btn tone="outline sm" onClick={()=>set(c)}>Edit</Btn><button className="textbtn red" onClick={()=>ask(c)}>Remove</button></div></article>)}{!p.children.length&&<Empty title="Add a child to request a demo"/>}
 {edit&&<Modal wide title={edit.id?'Edit child':t('Add child')} close={()=>set(undefined)}><ChildForm initial={edit} back={()=>set(undefined)} save={c=>{update(s=>saveChild(s,c,true));set(undefined);toast('Child profile saved.')}}/></Modal>}
 {remove&&<Ask title={'Remove '+remove.nickname+'?'} body="This removes the child profile. Previous demo requests keep their nickname and lesson details." danger confirm={()=>update(d=>{const p=parentOf(d);p.children=p.children.filter(a=>a.id!==remove.id);if(p.selected===remove.id)p.selected=p.children[0]?.id||''})} close={()=>ask(undefined)}/>}</div>
}
function ParentEditor({onboard}:{onboard:boolean}){
 const s=useData(),nav=useNavigate(),t=useT(),[a,set]=useState(()=>onboard?wizard.parent||{...parent('p'+(s.parents.length+1),''),city:s.config.cities[0],pin:'',area:''}:parentOf(s)),[next,step]=useState(false),[err,fail]=useState('')
 function patch(v:Partial<ParentProfile>){set({...a,...v});fail('')}
 function save(e:FormEvent){e.preventDefault();try{ensure(clean(a.name)&&clean(a.area),'Complete the name and locality.');if(onboard){wizard.parent=a;step(true)}else{update(d=>Object.assign(parentOf(d),a));toast('Profile updated.');nav('/parent/dashboard')}}catch(e){fail((e as Error).message)}}
 if(next)return <div className="panel stack"><h2>Child preferences · 2 of 2</h2><progress max={2} value={2}/><ChildForm initial={freshChild(s)} back={()=>step(false)} save={c=>{update(d=>{d.parents.unshift(a);d.user=a.id;saveChild(d,c,true)});clearDrafts();nav('/parent/dashboard',{replace:true})}}/></div>
 return <form className="panel stack" onSubmit={save}><h2>{onboard?'Parent details · 1 of 2':'Edit parent profile'}</h2>{onboard&&<progress max={2} value={1}/>}<div className="row"><Badge tone="ok"><Check size={15}/>Mobile verified · demo</Badge><Badge tone="ok"><Check size={15}/>Email verified · demo</Badge><Badge tone="ok">Identity · demo</Badge></div>
 <div className="formgrid"><Field label="Fictional full name" value={a.name} required minLength={2} onChange={e=>patch({name:e.target.value})}/><Sel label="Relationship" value={a.relation} on={relation=>patch({relation})} options={['Mother','Father','Guardian']}/><Place a={a} on={patch}/><Sel label="Language" value={a.language} on={language=>patch({language})} options={languages}/></div><Err msg={err}/><div className="actions"><Btn type="submit">{t(onboard?'Next':'Save changes')}</Btn></div></form>
}
const times=['07:00','08:00','09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00']
function Schedule({value,on}:{value:AvailabilitySlot[];on:(v:AvailabilitySlot[])=>void}){
 const [day,pick]=useState(1)
 return <div className="stack"><div><h3>Weekly availability · IST</h3><p className="small">Select a day, then choose start times. Existing bookings keep their reserved time.</p></div><div className="week">{[1,2,3,4,5,6,0].map(n=><button type="button" key={n} aria-pressed={day===n} onClick={()=>pick(n)}>{days[n]}<small>{value.filter(x=>x.day===n).length}</small></button>)}</div>
 <Chips label={days[day]+' · available times'} options={times} selected={value.filter(x=>x.day===day).map(a=>a.time)} on={v=>on([...value.filter(x=>x.day!==day),...v.map(time=>({day,time}))])}/>
 <div className="row"><Btn tone="outline sm" onClick={()=>on([...value.filter(x=>[0,6].includes(x.day)),...[1,2,3,4,5].flatMap(d=>value.filter(x=>x.day===day).map(a=>({...a,day:d})))])}>Copy to weekdays</Btn><Btn tone="outline sm" onClick={()=>on(value.filter(x=>x.day!==day))}>Clear day</Btn></div><p className="small">{value.length} weekly time slots · {value.filter(x=>x.day===day).map(a=>clock(a.time)).join(', ')||'No times selected'}</p></div>
}
function Availability(){
 const s=useData(),a=teacherOf(s),[slots,set]=useState(a.slots),[paused,pause]=useState(a.paused)
 return <div className="stack narrow"><Title title="Availability"/><div className="panel stack"><Tick checked={paused} on={pause}>Pause new demo requests</Tick><hr/><Schedule value={slots} on={set}/><Btn disabled={!slots.length&&!paused} onClick={()=>{update(d=>Object.assign(teacherOf(d),{slots,paused}));toast('Availability saved.')}}>Save availability</Btn></div></div>
}
export function completion(a:TeacherPrivateProfile){const values=[a.name,a.area,a.pin,a.degree,a.subjects.length,a.boards.length,a.grades.length,a.modes.length,a.languages.length,a.method,a.bio,a.slots.length,a.documents.includes('Qualification'),!a.modes.includes('Home')||a.documents.includes('Background')];return Math.round(100*values.filter(Boolean).length/values.length)}
function TeacherEditor({onboard}:{onboard:boolean}){
 const s=useData(),nav=useNavigate(),old=teacherOf(s),[a,set]=useState(()=>onboard?wizard.teacher||{...newTeacher('t'+(s.teachers.length+1)),city:s.config.cities[0]}:old),[i,step]=useState(0),[err,fail]=useState(''),[confirm,ask]=useState(false)
 const stages=['About you','Teaching profile','Tuition & time','Mock checks','Review'],config=s.config
 useEffect(()=>{if(onboard)wizard.teacher=a},[a,onboard])
 function patch(v:Partial<TeacherPrivateProfile>){set({...a,...v});fail('')}
 function store(submit:boolean){try{update(d=>saveTeacher(d,a,submit));clearDrafts();nav('/teacher/dashboard',{replace:true});toast(submit?'Profile submitted for demo review.':'Draft saved.')}catch(e){fail((e as Error).message)}}
 function submit(e:FormEvent){
 e.preventDefault();try{
 if(i===0)ensure(clean(a.name)&&clean(a.area),'Enter a fictional name and locality.')
 if(i===1)ensure(clean(a.degree)&&clean(a.bio)&&clean(a.method)&&[a.subjects,a.grades,a.boards,a.languages].every(g=>g.length),'Complete the details and choose at least one option in each group.')
 if(i===2)ensure(a.slots.length&&a.modes.length,'Select a teaching mode and at least one weekly time.')
 if(i===3)ensure(a.documents.includes('Qualification')&&(!a.modes.includes('Home')||a.documents.includes('Background')),'Confirm the simulated checklist for the selected modes.')
 if(i===4)return store(true)
 fail('');step(i+1);window.scrollTo(0,0)
 }catch(e){fail((e as Error).message)}}
 return <form className="panel stack" onSubmit={submit}>
 <div className="between"><h2>{stages[i]}</h2><Badge>{i+1} of 5 · {completion(a)}% complete</Badge></div><progress max="5" value={i+1}/>
 {!onboard&&<div className="row"><Status value={old.stage}/>{old.reason&&<p>{old.reason}</p>}</div>}
 {i===0&&<><div className="row"><Avatar size={72} name={a.name||'Tutor'} photo={a.photo}/><div><h3>Profile photo preview</h3><p className="small">Use initials or a fictional sample portrait.</p></div></div><div className="row">{[-1,0,1,2,3,4,5,6,7].map(n=><button type="button" key={n} className="pickphoto" aria-label={n===-1?'Use initials':'Photo '+(n+1)} aria-pressed={a.photo===n} onClick={()=>patch({photo:n})}><Avatar name={a.name||'Tutor'} photo={n} size={42}/></button>)}</div><div className="formgrid"><Field label="Fictional full name" required value={a.name} onChange={e=>patch({name:e.target.value})}/><Place a={a} on={patch}/></div><Tick checked={a.intro} on={intro=>patch({intro})}>Reserve space for an introduction video (preview only)</Tick>{a.intro&&<Notice>Video placeholder · Video uploads and playback are disabled.</Notice>}</>}
 {i===1&&<><div className="formgrid"><Field label="Qualification" required placeholder="M.Sc., B.Ed." value={a.degree} onChange={e=>patch({degree:e.target.value})}/><Field label="Years of experience" type="number" min="0" max="60" required value={a.experience} onChange={e=>patch({experience:+e.target.value})}/><Field label="Institution (optional)" value={a.institution} onChange={e=>patch({institution:e.target.value})}/></div><Chips label="Subjects" selected={a.subjects} options={config.subjects} on={subjects=>patch({subjects})}/><Chips label="Classes" selected={a.grades} options={config.grades} on={grades=>patch({grades})}/><Chips label="Boards" selected={a.boards} options={config.boards} on={boards=>patch({boards})}/><Chips label="Languages" selected={a.languages} options={languages} on={languages=>patch({languages})}/><Area required label="Short biography" value={a.bio} on={bio=>patch({bio})}/><Area required label="Teaching methodology" value={a.method} on={method=>patch({method})}/></>}
 {i===2&&<><Field label="Hourly fee (₹)" type="number" min={1} max={99999} required value={a.fee||''} onChange={e=>patch({fee:+e.target.value})}/><Chips label="Tuition mode" options={modes} selected={a.modes} on={modes=>patch({modes})}/><p>Service area · {a.area}, {a.city}</p><Schedule value={a.slots} on={slots=>patch({slots})}/></>}
 {i===3&&<><Notice><ShieldCheck size={21}/>No real documents. Select each item to simulate providing evidence.</Notice><p>Identity · {a.checks.identity} in demo</p>{['Qualification',...(a.modes.includes('Home')?['Background']:[])].map(label=><Tick key={label} checked={a.documents.includes(label)} on={()=>patch({documents:toggle(a.documents,label)})}>{label} review · authorise mock check</Tick>)}{a.modes.includes('Home')&&<Notice warn>Home tuition requires a separate background check and a guardian present. Identity verification alone does not qualify a tutor for home sessions. Current check · {a.checks.background}</Notice>}</>}
 {i===4&&<><div className="row"><Avatar photo={a.photo} name={a.name}/><div><h3>{a.name}</h3><p>{a.degree} · {a.experience} years</p></div></div><p>{a.bio}</p><p>{a.method}</p><p>{a.subjects.join(', ')} · Classes {a.grades.join(', ')} · {a.boards.join(', ')}</p><p>{a.modes.join(' / ')} · {a.area}, {a.city} · {money(a.fee)}/hour · {a.slots.length} weekly slots</p><Notice>Submitting puts your listing into review. Switch to the Admin demo to approve it, then activate a sample plan.</Notice></>}
 <Err msg={err}/><div className="between">{i>0?<Btn tone="outline" onClick={()=>{step(i-1);fail('')}}><ChevronLeft size={15}/>Back</Btn>:<span/>}<div className="row"><button type="button" className="textbtn" disabled={!a.name.trim()} onClick={()=>old&&old.stage!=='Draft'?ask(true):attempt(()=>store(false))}>Save draft</button><Btn type="submit">{i===4?old&&old.stage!=='Draft'?'Resubmit for review':'Submit for review':'Next'}</Btn></div></div>{confirm&&<Ask title="Move profile to draft?" body="Your profile will be hidden until you submit it again and an admin approves it." close={()=>ask(false)} confirm={()=>store(false)}/>}</form>
}
export default function Profiles(){
 const loc=useLocation(),onboard=loc.pathname.startsWith('/onboarding/'),isParent=loc.pathname.includes('parent')
 if(loc.pathname.endsWith('children'))return <Children/>
 if(loc.pathname.endsWith('availability'))return <Availability/>
 const main=<div className="stack narrow"><Title title={isParent?'Parent profile':'Teacher profile'} sub="Demo only. Use fictional information and a locality, never a street address."/>{isParent?<ParentEditor onboard={onboard}/>:<TeacherEditor onboard={onboard}/>}</div>
 return onboard?<div className="publicpage"><PublicHeader/><main className="publiccontent">{main}</main><Footer/></div>:main
}
