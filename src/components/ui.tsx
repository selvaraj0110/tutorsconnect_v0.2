import {useEffect,useLayoutEffect,useRef,useState,type ReactNode,type InputHTMLAttributes,type ButtonHTMLAttributes} from 'react'
import {Link} from 'react-router-dom'
import {Check,ChevronDown,CircleAlert,Inbox,Star,X,ShieldCheck} from 'lucide-react'
import {useT} from '../i18n'
import {useData,update} from '../services/store'
import {report} from '../domain/rules'
import type {Complaint} from '../domain/types'
export function Brand({to='/login'}:{to?:string}){return <Link className="brand" to={to} aria-label="TutorConnect"><img width="40" height="40" src="./mark.svg" alt=""/><span>Tutor<b>Connect</b></span></Link>}
export function Btn({className='',tone='',children,...props}:ButtonHTMLAttributes<HTMLButtonElement>&{tone?:string}){return <button type="button" className={'btn '+tone+' '+className} {...props}>{children}</button>}
export const Err=({msg}:{msg?:string})=>msg?<div className="error row" role="alert"><CircleAlert size={17}/>{msg}</div>:null
export const Notice=({children,warn=false}:{children:ReactNode;warn?:boolean})=><div className={'notice '+(warn?'warning':'')}>{children}</div>
export function Field({label,...props}:InputHTMLAttributes<HTMLInputElement>&{label:string}){const t=useT();return <label className="field"><span>{t(label)}</span><input maxLength={80} {...props}/></label>}
export function Sel({label,value,on,options,empty,required=false,disabled=false}:{label:string;value:string;on:(v:string)=>void;options:(string|[string,string])[];empty?:string;required?:boolean;disabled?:boolean}){
 const t=useT()
 return <label className="field"><span>{t(label)}</span><span className="select"><select aria-label={t(label)} value={value} onChange={e=>on(e.target.value)} required={required} disabled={disabled}>{empty!==undefined&&<option value="">{t(empty)}</option>}{options.map(a=>{const [v,n]=typeof a==='string'?[a,t(a)]:a;return <option key={v} value={v}>{n}</option>})}</select><ChevronDown size={16}/></span></label>
}
export function Area({label,value,on,required=false,placeholder=''}:{label:string;value:string;on:(v:string)=>void;required?:boolean;placeholder?:string}){const t=useT();return <label className="field"><span>{t(label)}</span><textarea rows={3} required={required} maxLength={400} placeholder={placeholder} value={value} onChange={e=>on(e.target.value)}/></label>}
export function Tick({checked,on,children,required=false}:{checked:boolean;on:(v:boolean)=>void;children:ReactNode;required?:boolean}){return <label className="tick"><input type="checkbox" checked={checked} onChange={e=>on(e.target.checked)} required={required}/><span>{children}</span></label>}
export function Chips<T extends string>({label,options,selected,on}:{label:string;options:T[];selected:T[];on:(list:T[])=>void}){
 const t=useT();return <fieldset><legend>{t(label)}</legend><div className="row chips">{options.map(v=><button className="chip" key={v} type="button" aria-pressed={selected.includes(v)} onClick={()=>on(toggle(selected,v))}>{selected.includes(v)&&<Check size={14}/>}{t(v)}</button>)}</div></fieldset>
}
export function toggle<T>(a:T[],v:T){return a.includes(v)?a.filter(x=>x!==v):[...a,v]}
export function Badge({children,tone=''}:{children:ReactNode;tone?:string}){return <span className={'badge '+tone}>{children}</span>}
export function Status({value}:{value:string}){const t=useT();return <Badge tone={['Approved','Active','Verified','Completed','Confirmed','Accepted','Success','Resolved'].includes(value)?'ok':['Expired','Suspended','Rejected','Failed','Cancelled','Blocked'].includes(value)?'bad':'warn'}>{t(value)}</Badge>}
export function Avatar({name,photo=-1,size=56}:{name:string;photo?:number;size?:number}){return <span className={'avatar '+(photo>=0?'portrait':'')} style={{width:size,height:size,backgroundPosition:(photo%4)*100/3+'% '+Math.floor(photo/4)*100/3+'%',fontSize:size*.34}} role="img" aria-label={name}>{photo<0&&name.trim().split(' ').slice(0,2).map(a=>a[0]).join('')}</span>}
export function Rating({rating,count}:{rating:number;count:number}){return <span className="rating"><Star size={16} fill="#f7b534" color="#d9911c"/>{count?rating.toFixed(1):'New'} <span>({count})</span></span>}
export function Empty({title,children}:{title:string;children?:ReactNode}){return <div className="empty"><Inbox/><h3>{title}</h3>{children}</div>}
export function Title({title,sub,children}:{title:string;sub?:string;children?:ReactNode}){return <div className="between heading"><div><h1>{title}</h1>{sub&&<p>{sub}</p>}</div>{children}</div>}
export function Modal({title,close,children,wide=false}:{title:string;close:()=>void;children:ReactNode;wide?:boolean}){
 const ref=useRef<HTMLDialogElement>(null),t=useT()
 useLayoutEffect(()=>{
  const el=ref.current!
  const previous=document.activeElement
  el.showModal()
  return ()=>{
   el.close()
   if(previous instanceof HTMLElement && previous.isConnected)previous.focus({preventScroll:true})
  }
 },[])
 return <dialog className={wide?'wide':''} ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}><div className="modalbody"><div className="between modalhead"><h2>{title}</h2><button type="button" className="iconbtn" aria-label={t('Close')} onClick={close}><X/></button></div>{children}</div></dialog>
}
export function Ask({title,body,confirm,close,label='Confirm',danger=false}:{title:string;body:string;confirm:()=>void;close:()=>void;label?:string;danger?:boolean}){const t=useT();return <Modal title={title} close={close}><p>{body}</p><div className="actions"><Btn tone="outline" onClick={close}>{t('Cancel')}</Btn><Btn tone={danger?'danger':''} onClick={()=>{confirm();close()}}>{t(label)}</Btn></div></Modal>}
export function ReportForm({target,kind='Safety',close}:{target:string;kind?:Complaint['kind'];close:()=>void}){
 const [body,set]=useState(''),[err,fail]=useState(''),[done,finish]=useState(''),s=useData()
 return <Modal title={kind==='Safety'?'Report a concern':'Contact support'} close={close}>{done?<Notice>Request {done} saved to the demo admin queue.</Notice>:<form className="stack" onSubmit={e=>{e.preventDefault();try{finish(update(s=>report(s,target,body,kind)))}catch(e){fail(String(e))}}}><p>Use fictional details only. This is a local simulation. No message will be delivered externally.</p><Area required label={kind==='Safety'?'What happened?':'How can we help?'} value={body} on={set}/><Err msg={err}/><Btn type="submit"><ShieldCheck size={18}/>{s.lang==='ta'?'அனுப்பு':'Submit to demo queue'}</Btn></form>}</Modal>
}
export function toast(message:string){window.dispatchEvent(new CustomEvent('tc-toast',{detail:message}))}
export function Toaster(){const [v,set]=useState('');useEffect(()=>{let timer:number;function show(e:Event){set((e as CustomEvent).detail);clearTimeout(timer);timer=window.setTimeout(()=>set(''),3600)}window.addEventListener('tc-toast',show);return()=>{window.removeEventListener('tc-toast',show);clearTimeout(timer)}},[]);return <div role="status" aria-live="polite">{v&&<button className="toast" onClick={()=>set('')}>{v}<X size={16}/></button>}</div>}
export function attempt(fn:()=>void){try{fn()}catch(e){toast(e instanceof Error?e.message:'Please try again.')}}
export function Loader(){return <div role="status" aria-label="Loading" className="skeleton"><div/><div/><div/></div>}
