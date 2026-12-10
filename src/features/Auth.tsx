import {useState,useEffect,useRef,type FormEvent} from 'react'
import {Link,useNavigate,useLocation} from 'react-router-dom'
import {Users,GraduationCap,Check,ShieldCheck,LockKeyhole,Mail,Smartphone,TimerReset,ChevronLeft} from 'lucide-react'
import lesson from '../assets/lesson.webp'
import {Btn,Err,Notice,Sel,Tick} from '../components/ui'
import {Footer,PublicHeader,quick,useEnter} from '../app/Shell'
import {useT} from '../i18n'
import {person} from '../domain/rules'
import {demoAuth,useData,wizard} from '../services/store'
import type {Check as Result} from '../domain/types'
function Story({teacher}:{teacher:boolean}){
 const s=useData(),t=useT()
 return <section className="story"><div className="storycopy"><h1>{s.lang==='ta'?(teacher?'மாணவர்களுக்கு வழிகாட்டுங்கள்.':'உங்கள் குழந்தைக்கான சிறந்த ஆசிரியர்.'):<>{teacher?'Share your ':'Find the '}<em>{teacher?'knowledge':'right tutor'}<svg viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 11 Q99 -3 216 8" stroke="#f5b242" strokeWidth="5" fill="none" strokeLinecap="round"/></svg></em><br/>{teacher?'with young minds.':'for your child.'}</>}</h1><p>{teacher?t('Connect with families and teach online or at home.','இணையத்திலும் வீட்டிலும் மாணவர்களுக்குக் கற்பிக்கவும்.'):t('Personalised home and online tuition for Classes 1–12.','1 முதல் 12 ஆம் வகுப்பு வரை வீட்டிலும் இணையத்திலும் தனிப்பட்ட பயிற்சி.')}</p></div><img className="heroart" src={lesson} width="1536" height="1024" alt={t('A tutor helping a child with a workbook','ஒரு குழந்தைக்கு ஆசிரியர் பாடம் கற்பிக்கிறார்')}/></section>
}
function Flag(){return <svg width="24" height="17" viewBox="0 0 24 17" aria-hidden="true"><path fill="#f59338" d="M0 0H24V6H0Z"/><path fill="#fff" d="M0 6H24V11H0Z"/><path fill="#13864a" d="M0 11H24V17H0Z"/><circle r="2.2" cx="12" cy="8.5" stroke="#254c90" strokeWidth=".7" fill="none"/>{Array.from({length:8},(_,i)=><path key={i} transform={'rotate('+i*22.5+' 12 8.5)'} stroke="#254c90" strokeWidth=".3" d="M12 6.3v4.4"/>)}</svg>}
export default function Auth(){
 const loc=useLocation(),nav=useNavigate(),t=useT(),enter=useEnter()
 const [role,setRole]=useState<'teacher'|'parent'>(wizard.role||'parent'),[mobile,phone]=useState(''),[email,setEmail]=useState(''),[code,otp]=useState(''),[error,fail]=useState(''),[loading,busy]=useState(false)
 const [signup,register]=useState(loc.pathname==='/signup'),[phase,step]=useState(0),[attempts,tries]=useState(0),[issued,setTime]=useState(0),[tick,time]=useState(Date.now())
 const [method,choose]=useState('Provider handoff'),[result,setResult]=useState<Result>('Verified'),[consent,agree]=useState(false),[terms,accept]=useState(false)
 const input=useRef<HTMLInputElement>(null)
 const data=useData()
 const previous=person(data,data.recentAccounts?.[role] || (role==='parent'?'p1':'t1'))
 const returning=previous && previous.role===role && !previous.suspended ? previous : undefined
 const backURL=signup?'/signup':'/login'
 const resend=Math.max(0,Math.ceil((issued+30000-tick)/1000))
 useEffect(()=>{if(loc.pathname!=='/verify'){register(loc.pathname==='/signup');step(0);fail('');otp('')}else if(phase===0)nav('/login',{replace:true})},[loc.pathname])
 useEffect(()=>{if(phase!==1&&phase!==3)return;input.current?.focus();const id=setInterval(()=>time(Date.now()),1000);return()=>clearInterval(id)},[phase])
 function send(n:number){step(n);setTime(Date.now());time(Date.now());otp('');tries(0);fail('');input.current?.focus();if(loc.pathname!=='/verify')nav('/verify')}
 function back(){fail('');otp('');if(phase<=1){step(0);nav(backURL,{replace:true})}else if(phase===2||phase===4)send(phase-1);else step(phase-1)}
 async function submit(e:FormEvent){
 e.preventDefault();if(loading)return;fail('')
 if(phase===0){
 if(!/^[6-9]\d{9}$/.test(mobile))return fail(t('Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.','6, 7, 8 அல்லது 9 இல் தொடங்கும் 10 இலக்க எண்ணை உள்ளிடவும்.'))
 wizard.role=role;send(1);return
 }
 if(phase===2){if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return fail('Enter a valid fictional email address.');send(3);return}
 busy(true)
 try{
 if(phase===1||phase===3){
 await demoAuth.check(code,issued+120000,attempts);otp('')
 if(!signup){if(returning)enter(returning.id);else fail('Choose an active account from Demo mode.');return}
 step(phase+1)
 }else if(phase===4){
 if(!consent)return fail('Confirm consent to the simulated check.')
 const r=await demoAuth.handoff(result)
 if(r!=='Verified')return fail(r==='Pending'?'Demo verification is pending. Choose Verified and retry to simulate approval.':'Demo verification failed. Choose another method or retry with Verified.')
 step(5)
 }else{if(!terms)return fail('Please accept the draft terms and privacy notice.');wizard.role=role;wizard.verified=true;nav('/onboarding/'+role,{replace:true})}
 }catch(e){fail(e instanceof Error?e.message:'Try again.');tries(a=>a+1)}finally{busy(false)}
 }
 const verifying=phase===1||phase===3
 return <div className="authpage"><PublicHeader split/><main className="authmain" id="main"><Story teacher={role==='teacher'}/><section className="formside"><div className="authbox">
 {phase===0?<><h2>{t(signup?'Create your account':'Welcome back')}</h2><p className="authsub">{t(signup?'Get started as a parent or teacher.':'Sign in to continue to TutorConnect.')}</p>
 <nav className="authtabs" aria-label="Account access">{['Login','Sign up'].map((label,i)=><Link key={label} aria-current={signup===!!i?'page':undefined} to={i?'/signup':'/login'}>{t(label)}</Link>)}</nav>
 <form onSubmit={submit} noValidate><div className="rolegrid" role="group" aria-label="Choose your role">{([['parent','I am a Parent',Users],['teacher','I am a Teacher',GraduationCap]] as const).map(([r,label,Icon])=><button type="button" key={r} className="rolechoice" aria-pressed={role===r} onClick={()=>{setRole(r);fail('')}}><Icon size={24}/><span>{t(label)}</span><i>{role===r&&<Check size={12} strokeWidth={3.5}/>}</i></button>)}</div>
 <label className="field phone"><span>{t('Mobile number')}</span><span className="phonerow"><span><Flag/>+91</span><input aria-label={t('Mobile number')} aria-invalid={!!error} aria-describedby="hint" type="tel" inputMode="numeric" autoComplete="off" placeholder={t('Enter mobile number')} value={mobile} onChange={e=>{phone(e.target.value.replace(/\D/g,'').slice(0,10));fail('')}}/></span></label>
 <Err msg={error}/><Btn className="full otpbtn" type="submit">{t('Send OTP')}</Btn><p className="safe" id="hint"><LockKeyhole size={14}/>{t('Use a fictional number. No SMS will be sent.')}</p></form>
 <div className="separator">{t('Try a demo account')}</div><div className="quick">{quick.map(([id,label,I])=><Btn tone="outline" key={id} aria-label={t(label)+' demo'} onClick={()=>enter(id)}><I size={19}/>{t(label)}</Btn>)}</div></>:
 <form className="stack verify" onSubmit={submit} noValidate><div className="between"><button type="button" className="textbtn" onClick={back}><ChevronLeft size={17}/>{t('Back')}</button><span className="muted">{t('Step')} {phase+1} / {signup?6:2}</span></div><progress max={signup?6:2} value={phase+1}/>
 <div className="bigicon">{phase===1?<Smartphone/>:phase<=3?<Mail/>:<ShieldCheck/>}</div>
 <h2>{t(['','Verify mobile number','Email address','Verify email','Demo verification','Terms & privacy'][phase])}</h2>
 {verifying?<><p>{phase===1?'SMS · +91 •••••• '+mobile.slice(-4):'Email · '+email.replace(/(.).+(@.+)/,'$1•••$2')}<br/>{t('Use demo code')} <strong>123456</strong>. {t('No real code was sent.','உண்மையான குறியீடு அனுப்பப்படவில்லை.')}{!signup&&returning&&<><br/>{t('Demo account','மாதிரி கணக்கு')} · {returning.name}</>}</p><label className="field"><span>{t('Six-digit OTP','6 இலக்க OTP')}</span><input className="code" ref={input} inputMode="numeric" autoComplete="off" value={code} placeholder="000000" onChange={e=>otp(e.target.value.replace(/\D/g,'').slice(0,6))}/></label><div className="between"><button type="button" className="textbtn" disabled={resend>0} onClick={()=>send(phase)}><TimerReset size={16}/>{t('Resend OTP')} {resend?'('+resend+'s)':''}</button><span className="muted small">{tick>=issued+120000?'Expired':Math.max(0,3-attempts)+' attempts left'}</span></div></>:phase===2?<><p>{t('Use a fictional email, for example learner@example.com.','மாதிரி மின்னஞ்சலைப் பயன்படுத்தவும்.')}</p><label className="field">{t('Email address')}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="learner@example.com"/></label></>:phase===4?<><Notice>Simulated handoff only. Never enter an Aadhaar number, real OTP or document.</Notice><Sel label="Verification method" value={method} on={choose} options={['Provider handoff','Alternative identity review']}/><Sel label="Simulate provider result" value={result} on={v=>setResult(v as Result)} options={['Verified','Pending','Failed']}/><Tick checked={consent} on={agree}>I consent to this simulated {method.toLowerCase()}.</Tick></>:<><Notice>Demo identity check complete. You’re registering as an adult {role}.</Notice><Tick checked={terms} on={accept}>I am 18 or older and accept the draft <Link to="/terms" target="_blank">Terms</Link> and <Link to="/privacy" target="_blank">Privacy notice</Link>. I will use fictional data only.</Tick></>}
 <Err msg={error}/><Btn type="submit" disabled={loading||(verifying&&attempts>=3)}>{loading?'…':t(verifying?'Verify OTP':phase===2?'Send OTP':'Continue')}</Btn></form>}
 </div></section></main><Footer/></div>
}
