import {useState} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {Check,ReceiptText,ShieldCheck} from 'lucide-react'
import {Ask,Badge,Btn,Empty,Err,Modal,Notice,Status,Title,toast} from '../components/ui'
import {useData,update} from '../services/store'
import {marketplace} from '../services/marketplace'
import {subscriptionStatus,teacherOf,notify} from '../domain/rules'
import type {Payment,SubscriptionPlan} from '../domain/types'
import {money,stamp,shortDate} from '../domain/time'
export function Payments({items}:{items:Payment[]}){
 const s=useData(),[bill,set]=useState<Payment>()
 return <div className="panel stack"><h2>Simulated payments</h2>{items.length?items.map(b=><div key={b.id} className="lineitem"><ReceiptText size={20}/><div className="grow"><b>{s.plans.find(p=>p.id===b.plan)?.name} · {money(b.amount)}</b><small>{b.id} · {stamp(b.at)} · {b.months} mo · {b.teacher}</small></div><Status value={b.result}/>{b.result==='Success'&&<Btn tone="outline sm" onClick={()=>set(b)}>Invoice</Btn>}</div>):<Empty title="No billing activity"/>}
 {bill&&<Modal title="Sample invoice" close={()=>set(undefined)}><div className="stack"><Badge tone="warn">Sample · No payment collected</Badge><h3>TutorConnect · {bill.id}</h3><p>{teacherOf(s,bill.teacher).name} · {stamp(bill.at)}</p><hr/><div className="between"><span>{s.plans.find(p=>p.id===bill.plan)?.name} · {bill.months} month(s)</span><strong>{money(bill.amount)}</strong></div><p>Illustrative total in INR. This document has no tax or payment validity.</p><Btn onClick={()=>set(undefined)}>Done</Btn></div></Modal>}</div>
}
const intervals:[[number,string],...[number,string][]]=[[1,'Monthly'],[3,'Quarterly'],[6,'Half-yearly'],[12,'Yearly']]
export default function Billing(){
 const s=useData(),a=teacherOf(s),loc=useLocation(),active=subscriptionStatus(a)==='Active',curr=s.plans.find(p=>p.id===a.subscription.plan)
 const [months,period]=useState(a.subscription.months),[plan,set]=useState<SubscriptionPlan>(),[receipt,done]=useState<Payment>(),[error,fail]=useState(''),[cancel,ask]=useState(false)
 const [paying,setPaying]=useState(false)
 if(loc.pathname.endsWith('billing'))return <div className="stack"><Title title="Billing history" sub="Sample transactions only."><Link className="btn outline" to="/teacher/subscription">Manage plan</Link></Title><Payments items={s.payments.filter(p=>p.teacher===a.id)}/></div>
 const approved=a.stage==='Approved'&&a.checks.identity==='Verified'&&a.checks.qualification==='Verified'
 async function checkout(result:Payment['result']){
  if(!plan||paying)return
  setPaying(true)
  try {
   const payment=await marketplace.checkout(a.id,plan.id,months,result)
   done(payment)
   set(undefined)
  } catch(e){fail((e as Error).message)}
  finally {setPaying(false)}
 }
 return <div className="stack loose"><Title title="Teacher subscriptions" sub="Choose how many new demo requests you can receive each billing cycle."><Link to="/teacher/billing">Billing history</Link></Title>
 <div className="panel between"><div className="stack tight"><div className="row"><h3>{curr?.name||'Free account'}</h3><Status value={subscriptionStatus(a)}/></div><p>{a.subscription.expires?'Expires '+shortDate(a.subscription.expires)+' · ':''}{a.subscription.used} leads used</p></div>{active&&<button className="textbtn red" onClick={()=>ask(true)}>Cancel subscription</button>}</div>
 {!approved&&<Notice warn>You can preview plans. Approval and verification are required before checkout. <Link to="/teacher/profile">Review profile</Link></Notice>}
 <div className="row center chips">{intervals.map(([v,n])=><button key={v} className="chip" aria-pressed={months===v} onClick={()=>period(v)}>{n}</button>)}</div>
 <div className="cardgrid pricing">{s.plans.map(p=><article key={p.id} className={'panel stack plan '+(p.id==='pro'?'highlight':'')}><div className="between"><h2>{p.name}</h2>{active&&curr?.id===p.id&&<Badge tone="ok">Current</Badge>}</div><div><h1>{money(p.price*months)}</h1><p className="small">{money(p.price)}/month · {months} month{months>1?'s':''}</p></div><hr/>{[p.limit?p.limit+' new leads per cycle':'Unlimited leads · fair use','Demo scheduling','In-app messages',...(p.id==='premium'?['Sponsored placement label']:[])].map(v=><div key={v} className="row small"><Check size={17} color="#087c76"/>{v}</div>)}<Btn className="mt-auto" disabled={!approved} onClick={()=>{set(p);fail('')}} tone={p.id==='pro'?'':'outline'}>{curr&&active?curr.id===p.id?'Renew plan':curr.price<p.price?'Upgrade':'Downgrade':'Choose '+p.name}</Btn></article>)}</div><Notice><ShieldCheck size={20}/>Demo prices only. A new plan starts immediately. Early renewals refresh the allowance at the next cycle. Intervals use the monthly price without discounts. Existing confirmed sessions are kept.</Notice>
 {plan&&<Modal title="Order summary" close={()=>set(undefined)}><div className="stack"><div className="between"><b>{plan.name} · {months} month(s)</b><h2>{money(plan.price*months)}</h2></div><p>{plan.limit||'Unlimited'} new leads per cycle. {active&&curr?.id===plan.id?'Your next allowance starts on '+shortDate(a.subscription.expires)+'.':'Changes take effect immediately in this demo.'}</p><Notice warn>Simulated checkout. No payment details are needed. No money will move.</Notice><Err msg={error}/><Btn disabled={paying} onClick={()=>checkout('Success')}>Simulate successful payment</Btn><Btn tone="outline" disabled={paying} onClick={()=>checkout('Failed')}>Simulate payment failure</Btn><button className="textbtn" disabled={paying} onClick={()=>checkout('Cancelled')}>Cancel checkout</button></div></Modal>}
 {receipt&&<Modal title={receipt.result==='Success'?'Payment recorded':'Checkout '+receipt.result.toLowerCase()} close={()=>done(undefined)}><div className="stack"><Notice warn={receipt.result!=='Success'}>{receipt.result==='Success'?'Your sample subscription has been updated.':'No changes were made to your subscription.'} No money was charged.</Notice>{receipt.result==='Success'?<Link className="btn" to="/teacher/billing">View sample invoice</Link>:<Btn onClick={()=>done(undefined)}>Back to plans</Btn>}</div></Modal>}
 {cancel&&<Ask title="Cancel your demo plan?" body="New enquiries stop immediately. You can still manage confirmed bookings." confirm={()=>{update(d=>{teacherOf(d).subscription.status='Cancelled';notify(d,a.id,'Subscription cancelled.','/teacher/subscription')});toast('Plan cancelled.')}} close={()=>ask(false)} danger/>}</div>
}
