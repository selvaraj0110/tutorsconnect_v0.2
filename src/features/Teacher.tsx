import {Link,useLocation} from 'react-router-dom'
import {CalendarCheck,CalendarDays,Eye,Star} from 'lucide-react'
import {Avatar,Badge,Notice,Status,Title} from '../components/ui'
import {useData} from '../services/store'
import {blockedReason,published,subscriptionStatus,teacherOf} from '../domain/rules'
import {shortDate} from '../domain/time'
import {useT} from '../i18n'
import {Activity} from './Common'
import {BookingRows} from './Bookings'
import {completion} from './Profiles'
import {Reviews} from './Parent'
export default function Teacher(){
 const s=useData(),a=teacherOf(s),t=useT(),loc=useLocation(),reason=blockedReason(s,a),sub=a.subscription,plan=s.plans.find(p=>p.id===sub.plan),pub=published(s,a)
 const bookings=s.bookings.filter(b=>b.teacher===a.id),pending=bookings.filter(b=>b.state==='Pending'),upcoming=bookings.filter(b=>b.state==='Confirmed').sort((a,b)=>a.slot.localeCompare(b.slot))
 if(loc.pathname.endsWith('reviews'))return <div className="panel narrow"><Reviews id={a.id}/></div>
 return <div className="stack loose"><Title title={t('Welcome')+', '+a.name.split(' ')[0]} sub="Teacher dashboard · Sample activity"><Link className="btn" to="/teacher/availability">{t('Availability')}</Link></Title>
 {reason?<Notice warn><strong>{reason}.</strong> New requests are unavailable. You can manage existing classes. {a.stage==='Approved'?<Link to={a.paused||!a.slots.length?'/teacher/availability':'/teacher/subscription'}>{a.paused||!a.slots.length?'Update availability':'View plans'}</Link>:<Link to="/teacher/profile">Review profile</Link>}</Notice>:<Notice>Your profile is visible to parents for {pub.modes.join(' and ').toLowerCase()} tuition in this demo.</Notice>}
 <div className="statgrid">{([[CalendarDays,pending.length,'New enquiries'],[CalendarCheck,upcoming.length,'Confirmed demos'],[Eye,a.views,'Profile views'],[Star,pub.rating||'New','Rating']] as const).map(([I,val,label])=><div className="panel stat" key={label}><I/><b>{val}</b><span>{label}</span></div>)}</div>
 <div className="twocol"><article className="panel stack"><div className="between"><div className="row"><Avatar name={a.name} photo={a.photo} size={52}/><h2>{t('My profile')}</h2></div><Status value={a.stage}/></div><div className="between"><b>{completion(a)}% complete</b><Link to="/teacher/profile">Edit profile</Link></div><progress max={100} value={completion(a)}/>{a.reason&&<Notice warn>{a.reason}</Notice>}{Object.entries(a.checks).filter(([k])=>k!=='background'||a.modes.includes('Home')).map(([k,v])=><div className="between" key={k}><span className="capitalize">{k} · demo</span><Status value={v}/></div>)}</article>
 <article className="panel stack"><div className="between"><h2>{t('Subscription')}</h2><Status value={subscriptionStatus(a)}/></div><h3>{plan?.name||'Free account'}</h3><p>{sub.expires&&'Expiry · '+shortDate(sub.expires)}</p><Badge>{sub.used} / {plan?.limit===0?'Unlimited':plan?.limit||0} leads used</Badge>{!!plan?.limit&&<progress max={plan.limit} value={sub.used}/>}<div className="row"><Link className="btn" to="/teacher/subscription">{subscriptionStatus(a)==='Active'?'Manage plan':'Choose a plan'}</Link><Link className="btn outline" to="/teacher/billing">{t('Billing')}</Link></div></article></div>
 <article className="panel stack"><div className="between"><h2>New enquiries</h2><Link to="/teacher/requests">{t('View requests')}</Link></div><BookingRows items={pending}/></article>
 <div className="twocol"><article className="panel stack"><h2>{t('Upcoming demos')}</h2><BookingRows items={upcoming}/></article><Activity limit={3}/></div></div>
}
