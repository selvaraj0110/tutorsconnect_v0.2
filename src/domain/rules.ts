import type {DemoBooking,State,TeacherPrivateProfile as Teacher,TeacherPublicProfile as Public,Mode,Status,RequestInput,Payment,Role,Stage,Verification,Complaint,ChildProfile} from './types'
import {ist,now,dayKey,plusMonths} from './time'
export const admin={id:'admin',name:'Demo Admin',role:'admin' as const,suspended:false}
export const person=(s:State,id=s.user)=>id==='admin'?admin:s.teachers.find(t=>t.id===id)||s.parents.find(p=>p.id===id)
export const teacherOf=(s:State,id=s.user)=>s.teachers.find(t=>t.id===id)!
export const parentOf=(s:State,id=s.user)=>s.parents.find(t=>t.id===id)!
export function ensure(ok:unknown,message:string):asserts ok{if(!ok)throw new Error(message)}
export function clean(text:string){ensure(!/@|(?:\d[\s.+()-]*){7,}|https?:|\b(?:road|street|avenue|flat no|door no|apartment|whatsapp)\b|\d+\s*[,/#]\s*\w/i.test(text),'Use fictional details only. Remove contact details, addresses, IDs and links.');return text.trim()}
export function next(s:State,prefix:string){return prefix+(++s.seq)}
export function notify(s:State,user:string,body:string,path:string){
 if((path.includes('messages')&&s.prefs[user]?.messages===false)||(!path.includes('messages')&&s.prefs[user]?.updates===false&&!body.startsWith('New demo request')))return
 s.alerts.unshift({id:next(s,'N-'),user,body,path,at:now(),read:false})
}
export function audit(s:State,body:string){s.audit.unshift({body,actor:s.user||'guest',at:now()})}
export function subscriptionStatus(t:Teacher){return t.subscription.status==='Active'&&t.subscription.expires<=dayKey()?'Expired':t.subscription.status}
export function blockedReason(s:State,t:Teacher,mode?:Mode){
 const sub=t.subscription,plan=s.plans.find(p=>p.id===sub.plan)
 if(t.suspended)return 'Account suspended'
 if(t.stage!=='Approved'||t.checks.identity!=='Verified'||t.checks.qualification!=='Verified')return 'Profile approval required'
 if(!plan||subscriptionStatus(t)!=='Active')return 'Active subscription required'
 if(plan.limit&&sub.used>=plan.limit)return 'Lead allowance reached'
 if(t.paused)return 'Requests paused'
 if(!t.slots.length)return 'Add available times'
 if(mode&&!t.modes.includes(mode))return 'Mode unavailable'
 if((mode==='Home'||(!mode&&!t.modes.includes('Online')))&&t.checks.background!=='Verified')return 'Home screening required'
 if(!t.boards.some(b=>s.config.boards.includes(b))||!t.subjects.some(b=>s.config.subjects.includes(b))||!t.grades.some(b=>s.config.grades.includes(b))||!s.config.cities.includes(t.city))return 'Teaching options disabled'
 return ''
}
export const eligible=(s:State,t:Teacher,mode?:Mode)=>!blockedReason(s,t,mode)
export function published(s:State,t:Teacher):Public{
 const {id,name,photo,degree,institution,experience,languages,bio,method,fee,state,city,area,distance,slots}=t
 const reviews=s.reviews.filter(r=>r.teacher===id&&!r.hidden)
 const count=t.ratings+reviews.length
 return {id,name,photo,degree,institution,experience,languages,bio,method,fee,state,city,area,distance,slots,subjects:t.subjects.filter(a=>s.config.subjects.includes(a)),boards:t.boards.filter(a=>s.config.boards.includes(a)),grades:t.grades.filter(a=>s.config.grades.includes(a)),modes:t.modes.filter(m=>eligible(s,t,m)),rating:count?Math.round((t.stars*t.ratings+reviews.reduce((a,b)=>a+b.stars,0))/count*10)/10:0,count,sponsored:t.subscription.plan==='premium'&&eligible(s,t),eligible:eligible(s,t)}
}
export function publicProfile(s: State, id: string): Public | undefined {
 const parent = parentOf(s)
 const tutor = teacherOf(s, id)
 if (!parent || parent.suspended || parent.blocked.includes(id) || !tutor || tutor.suspended ||
     tutor.stage !== 'Approved' || tutor.checks.identity !== 'Verified' || tutor.checks.qualification !== 'Verified') return
 return published(s, tutor)
}

export type Filters=Record<string,string>
export function search(s:State,f:Filters={},pid=s.user){
 const p=parentOf(s,pid)
 if(!p||p.suspended)return []
 const q=(f.q||'').trim().toLowerCase()
 const items=s.teachers.filter(t=>eligible(s,t)&&!p?.blocked.includes(t.id)&&(!f.pin||t.pin.startsWith(f.pin))).map(t=>published(s,t)).filter(t=>
 (!q||[t.name,t.degree,t.area,t.city,t.state,...t.subjects,...t.languages].join(' ').toLowerCase().includes(q))&&
 (!f.subject||t.subjects.includes(f.subject))&&(!f.grade||t.grades.includes(f.grade))&&(!f.board||t.boards.includes(f.board))&&(!f.mode||t.modes.includes(f.mode as Mode))&&
 (!f.state||t.state===f.state)&&(!f.city||t.city===f.city)&&(!f.area||t.area===f.area)&&(!f.distance||t.distance<=+f.distance)&&(!f.min||t.fee>=+f.min)&&(!f.max||t.fee<=+f.max)&&(!f.exp||t.experience>=+f.exp)&&(!f.degree||t.degree.includes(f.degree))&&(!f.language||t.languages.includes(f.language))&&(!f.rating||t.rating>=+f.rating)&&(!f.verified||f.verified==='Identity & qualification'||t.modes.includes('Home'))&&(!f.time||t.slots.some(a=>f.time==='Weekends'?[0,6].includes(a.day):f.time==='Mornings'?a.time<'12:00':a.time>='17:00')))
 if(f.sort==='rating')items.sort((a,b)=>b.rating-a.rating)
 if(f.sort==='fee')items.sort((a,b)=>a.fee-b.fee)
 if(f.sort==='distance')items.sort((a,b)=>a.distance-b.distance)
 if(f.sort==='experience')items.sort((a,b)=>b.experience-a.experience)
 return items
}
export function comparison(s: State): Public[] {
 const chosen = parentOf(s)?.compared ?? []
 if (!chosen.length) return []
 const visible = new Map(search(s).map(tutor => [tutor.id, tutor]))
 return chosen.flatMap(id => visible.get(id) ?? []).slice(0, 3)
}

export function toggleComparison(s: State, id: string) {
 const parent = parentOf(s)
 ensure(parent && !parent.suspended, 'Choose a parent account.')
 const ids = comparison(s).map(tutor => tutor.id)
 if (ids.includes(id)) {
  parent.compared = ids.filter(selected => selected !== id)
  return
 }
 ensure(ids.length < 3, 'Choose up to three tutors.')
 ensure(search(s).some(tutor => tutor.id === id), 'This tutor is unavailable.')
 parent.compared = [...ids, id]
}

export const openStates:Status[]=['Pending','Accepted','Reschedule requested','Confirmed']
export function conflict(s:State,teacher:string,parent:string,slot:string,skip='',length=s.config.duration){
 return s.bookings.some(b=>b.id!==skip&&openStates.includes(b.state)&&(b.teacher===teacher||b.parent===parent)&&ist(b.slot)<ist(slot)+length*60000&&ist(slot)<ist(b.slot)+b.duration*60000)
}
export const weekly=(date:string)=>new Date(date+'T00:00:00Z').getUTCDay()
export function available(s:State,t:Pick<Teacher,'slots'|'id'>,parent:string,slot:string,skip='',length=s.config.duration){
 return ist(slot)>Date.now()&&t.slots.some(a=>a.day===weekly(slot.slice(0,10))&&a.time===slot.slice(11))&&!conflict(s,t.id,parent,slot,skip,length)
}
export function options(s:State,t:Pick<Teacher,'slots'|'id'>,parent:string,skip='',length=s.config.duration){
 return Array.from({length:21},(_,i)=>dayKey(i)).flatMap(d=>t.slots.filter(a=>a.day===weekly(d)).map(a=>d+'T'+a.time)).sort().filter(slot=>available(s,t,parent,slot,skip,length))
}
export function request(s:State,x:RequestInput){
 const p=parentOf(s),t=teacherOf(s,x.teacher),c=p?.children.find(a=>a.id===x.childId)
 ensure(p&&!p.suspended&&c&&t&&x.consent,'Select a child and confirm consent.')
 ensure(eligible(s,t,x.mode)&&!p.blocked.includes(t.id),'This teacher is unavailable for this mode.')
 const pub=published(s,t)
 ensure(pub.subjects.includes(x.subject)&&pub.grades.includes(c.grade)&&pub.boards.includes(c.board),'Choose a subject, class and board taught by this teacher.')
 ensure(x.budget>0,'Enter a positive budget.')
 ensure(!s.bookings.some(b=>b.teacher===t.id&&b.parent===p.id&&b.child.id===c.id&&b.subject===x.subject&&openStates.includes(b.state)),'You already have an open request for this child and subject with this tutor.')
 ensure(available(s,t,p.id,x.slot),'Choose a future slot that is still available.')
 ensure(!x.alternate||(x.alternate!==x.slot&&available(s,t,p.id,x.alternate)),'Choose a different available alternate slot.')
 const at=now(),notes=clean(x.notes)
 const b:DemoBooking={id:next(s,'TC-'),teacher:t.id,parent:p.id,child:{...c},subject:x.subject,mode:x.mode,slot:x.slot,alternate:x.alternate,budget:x.budget,notes,state:'Pending',reason:'',at,history:[{at,state:'Pending',slot:x.slot}],duration:s.config.duration}
 s.bookings.unshift(b);t.subscription.used++
 notify(s,t.id,'New demo request · '+b.subject+' · Class '+c.grade,'/teacher/requests/'+b.id)
 return b.id
}
export function actions(b:DemoBooking,r:Role):Status[]{
 if(!openStates.includes(b.state)||r==='admin')return []
 if(r==='teacher'){
  if(b.state==='Confirmed')return ['Completed','Cancelled']
  if(b.state==='Pending')return ['Accepted','Reschedule requested','Rejected','Cancelled']
  return ['Cancelled']
 }
 return b.state==='Accepted'||b.state==='Reschedule requested'?['Confirmed','Cancelled']:['Cancelled']
}
export function transition(s:State,id:string,state:Status,reason='',slot=''){
 const b=s.bookings.find(a=>a.id===id),u=person(s)
 ensure(b&&u&&!u.suspended&&[b.parent,b.teacher].includes(s.user)&&actions(b,u.role).includes(state),'This action is no longer available.')
 if(state==='Rejected')ensure(clean(reason),'Give a reason for the rejection.')
 if(state==='Reschedule requested'){
  ensure(slot!==b.slot&&available(s,teacherOf(s,b.teacher),b.parent,slot,id,b.duration),'Select a different available time.')
  b.alternate=b.slot;b.slot=slot
 }
 if(state==='Accepted'||state==='Confirmed')ensure(ist(b.slot)>Date.now()&&!conflict(s,b.teacher,b.parent,b.slot,id,b.duration),'This slot has expired or is taken.')
 b.state=state;b.reason=clean(reason);b.history.push({at:now(),state,slot:b.slot})
 const teacher=s.user===b.teacher
 notify(s,teacher?b.parent:b.teacher,b.subject+' demo · '+state,(teacher?'/parent/bookings/':'/teacher/requests/')+b.id)
}
export function expire(s:State){
 for(const b of s.bookings)if(['Pending','Accepted','Reschedule requested'].includes(b.state)&&ist(b.slot)<=Date.now()){
 b.state='Expired';b.history.push({at:now(),state:'Expired',slot:b.slot});notify(s,b.parent,b.subject+' demo request expired.','/parent/bookings/'+b.id);notify(s,b.teacher,b.subject+' demo request expired.','/teacher/requests/'+b.id)}
 const today=dayKey()
 for(const teacher of s.teachers){
  const sub=teacher.subscription
  if(sub.status!=='Active')continue
  if(sub.expires<=today){
   sub.status='Expired'
   delete sub.renewals
   notify(s,teacher.id,'Your sample plan has expired.','/teacher/subscription')
   continue
  }
  const due=sub.renewals?.filter(cycle=>cycle.starts<=today)
  if(due?.length){
   sub.used=0
   sub.months=due[due.length-1].months
   sub.renewals=sub.renewals!.filter(cycle=>cycle.starts>today)
   notify(s,teacher.id,'A new demo lead allowance is available.','/teacher/subscription')
  }
 }
}
export function review(s:State,id:string,stars:number,body:string){
 const b=s.bookings.find(a=>a.id===id)
 ensure(b&&b.parent===s.user&&b.state==='Completed'&&!s.reviews.some(r=>r.booking===id),'Only one review per completed session is allowed.')
 ensure(stars>=1&&stars<=5&&clean(body),'Choose stars and add your feedback.')
 s.reviews.unshift({id:next(s,'V-'),teacher:b.teacher,booking:id,author:'A parent',stars,body:clean(body),hidden:false,at:now()})
 notify(s,b.teacher,'A parent reviewed your demo.','/teacher/reviews')
}
export function pay(s:State,plan:string,months:number,result:Payment['result']){
 const t=teacherOf(s),p=s.plans.find(a=>a.id===plan)
 ensure(t&&!t.suspended&&t.stage==='Approved'&&t.checks.identity==='Verified'&&t.checks.qualification==='Verified','Approval and verification are required before checkout.')
 ensure(p&&[1,3,6,12].includes(months),'Choose an available plan and interval.')
 const receipt={id:next(s,'INV-'),teacher:t.id,plan,months,amount:p.price*months,at:now(),result}
 s.payments.unshift(receipt)
 if(result==='Success'){
 const renew=subscriptionStatus(t)==='Active'&&t.subscription.plan===plan
 if(renew){
  const starts=t.subscription.expires
  t.subscription.renewals=[...(t.subscription.renewals||[]),{starts,months}]
  t.subscription.expires=plusMonths(starts,months)
 }else{
  t.subscription={plan,months,expires:plusMonths(dayKey(),months),status:'Active',used:0}
 }
 notify(s,t.id,p.name+(renew?' renewal scheduled.':' plan activated in the demo.'),'/teacher/billing')
 }
 return receipt
}
export function moderate(s:State,id:string,checks:Verification,stage:Stage,reason=''){
 ensure(s.user==='admin','Admin access required.')
 const t=teacherOf(s,id)
 ensure(t&&t.stage!=='Draft','Only submitted profiles can be reviewed.')
 if(stage==='Approved')ensure(checks.qualification==='Verified'&&checks.identity==='Verified','Check both identity and qualification before approval.')
 if(stage==='Rejected')ensure(clean(reason),'Enter a reason for rejection.')
 t.stage=stage;t.checks={...checks};t.reason=stage==='Rejected'?clean(reason):''
 notify(s,id,'Profile review · '+stage,'/teacher/profile');audit(s,'Profile '+id+' · '+stage)
}
export function saveTeacher(s:State,t:Teacher,submit:boolean){
 const old=teacherOf(s,t.id)
 ensure(!old||old.id===s.user,'Use your own profile.')
 for(const a of [t.name,t.bio,t.method,t.degree,t.area,t.institution])clean(a)
 if(submit){
 ensure(t.name.trim()&&t.degree.trim()&&t.bio.trim()&&t.method.trim()&&t.area.trim()&&/^[1-9]\d{5}$/.test(t.pin)&&t.fee>0&&[t.subjects,t.grades,t.boards,t.languages,t.modes,t.slots].every(a=>a.length)&&t.documents.includes('Qualification')&&(!t.modes.includes('Home')||t.documents.includes('Background')),'Complete all profile steps and the mock checklist.')
 }
 const profile={...t,stage:(submit?(!old||old.stage==='Draft'?'Submitted':'Resubmitted'):'Draft') as Stage,checks:{identity:t.checks.identity,qualification:'Pending' as const,background:'Pending' as const},reason:''}
 if(old)Object.assign(old,profile);else s.teachers.unshift(profile)
 s.user=t.id
 if(submit)notify(s,'admin','A teacher profile is ready for review.','/admin/teachers')
}
export function saveChild(s:State,c:ChildProfile,consent:boolean){
 const p=parentOf(s);ensure(p&&consent,'Confirm parental consent.')
 ensure(/^[\p{L}\p{M}-]{1,18}$/u.test(c.nickname)&&c.budget>0&&c.subjects.length,'Use a short nickname without spaces, a subject and a positive budget.')
 const old=p.children.find(a=>a.id===c.id)
 if(old)Object.assign(old,c);else{p.children.push({...c,id:next(s,'c')});p.selected=p.children.at(-1)!.id}
}
export function report(s:State,target:string,body:string,kind:Complaint['kind']='Safety'){
 ensure(clean(body),'Describe the issue without contact details.')
 const id=next(s,'R-');s.reports.unshift({id,from:s.user||'Guest',target,body:clean(body),at:now(),resolution:'',kind,resolved:false})
 notify(s,'admin','New '+kind.toLowerCase()+' request · '+id,'/admin/reports');return id
}
export function sendMessage(s:State,id:string,body:string){
 const b=s.bookings.find(a=>a.id===id)
 ensure(b&&[b.parent,b.teacher].includes(s.user)&&!parentOf(s,b.parent).blocked.includes(b.teacher),'This conversation is blocked or unavailable.')
 ensure(clean(body),'Write a message first.')
 s.messages.push({booking:id,body:clean(body),from:s.user,at:now()})
 const to=s.user===b.teacher?b.parent:b.teacher
 notify(s,to,'New message · '+b.subject,'/'+person(s,to)!.role+'/messages?booking='+id)
}
