import type {ChildProfile,DemoBooking,ParentProfile,State,TeacherPrivateProfile,Mode,Status} from '../domain/types'
import {dayKey,ist} from '../domain/time'
const grades=Array.from({length:12},(_,i)=>String(i+1))
const boards=['CBSE','ICSE','State Board','IB','Cambridge']
const subjects=['Mathematics','Science','English','Tamil','Hindi','Physics','Chemistry','Biology','Social Science','Computer Science','History','Geography','Economics','Accountancy','Commerce','French']
const areas=[
 ['Adyar','Chennai','Tamil Nadu','600020'],['Anna Nagar','Chennai','Tamil Nadu','600040'],['Velachery','Chennai','Tamil Nadu','600042'],['RS Puram','Coimbatore','Tamil Nadu','641002'],['Fairlands','Salem','Tamil Nadu','636016'],['Indiranagar','Bengaluru','Karnataka','560038'],['Mylapore','Chennai','Tamil Nadu','600004'],['Banjara Hills','Hyderabad','Telangana','500034'],['Aundh','Pune','Maharashtra','411007'],['Dwarka','Delhi','Delhi','110075'],['T. Nagar','Chennai','Tamil Nadu','600017'],['Koramangala','Bengaluru','Karnataka','560034']]
const names=['Ananya Iyer','Karthik Raman','Meera Krishnan','Arjun Nair','Divya Kumar','Vivek Rao','Nila Sundar','Rahul Verma','Lakshmi Devi','Aditya Sharma','Priya Selvan','Rohan Das','Kavya Raj','Suresh Pillai','Anita Joshi','Hari Mohan']
const bios=[
 'I help students see the logic behind maths. We break tricky questions into small steps, then practise until they can explain each step themselves.',
 'I use everyday objects and quick experiments to connect classroom science to the world outside.',
 'I enjoy helping young readers build a confident voice through short stories, conversation and creative writing.',
 'I teach algebra and mechanics with diagrams, puzzles and plenty of room for questions.',
 'I use storytelling, speaking practice and short quizzes to make languages feel familiar.',
 'I help students translate complex ideas into clear, labelled diagrams and connect the concepts across chapters.',
 'I work with primary and middle school students on number sense and curiosity through games and practical projects.',
 'I teach programming fundamentals by turning ideas into small projects and explaining how to debug them.',
 'Maps, timelines and real-life examples form the starting point for my lessons.',
 'I connect grammar, reading and writing through discussion and weekly practice.',
 'I make higher secondary commerce practical through worked examples and case studies.',
 'I use small problem sets to build a strong foundation before moving to exam questions.'
]
const combinations=[[0,1],[5,0],[2,3],[0,5],[3,4],[6,7],[0,1],[9,0],[8,10,11],[4,2],[12,13,14],[0,6],[2,15],[5,6],[7,1],[0,1]]
const qualifications=['M.Sc. Mathematics, B.Ed.','M.Sc. Physics','M.A. English, B.Ed.','M.Tech. Engineering','M.A. Tamil','Ph.D. Chemistry','B.Sc., B.Ed.','M.Tech. Computer Science','M.A. History','M.A. Hindi','M.Com., B.Ed.','M.Sc. Mathematics','M.A. English','M.Sc. Physics','M.Sc. Biology','B.Sc., B.Ed.']
const teacher=(i:number,at:number):TeacherPrivateProfile=>{
 const [area,city,state,pin]=areas[i%areas.length]
 const modes:Mode[]=i%4===1?['Online']:i===4||i===8?['Home']:['Online','Home']
 const times=i%3===0?['10:00','16:00','18:00','19:00']:i%3===1?['16:00','17:00','20:00']:['09:00','11:00','17:00']
 return {id:'t'+(i+1),role:'teacher',name:names[i],photo:i,degree:qualifications[i],institution:'',experience:[8,6,12,5,9,15,4,6,11,7,6,9,5,13,8,3][i],subjects:combinations[i].map(j=>subjects[j]),grades:[1,3,5,7,10,11].includes(i)?grades.slice(i===10?10:7):i===6?grades.slice(0,8):grades.slice(2,10),boards:i%3===2?['CBSE','State Board']:i===3?['CBSE','ICSE','IB','Cambridge']:boards.slice(0,3),languages:[5,7,8,9].includes(i)?['English','Hindi',i===7?'Telugu':'Kannada']:['English','Tamil',i===4?'Hindi':'Malayalam'],bio:bios[i]||'I tailor lessons to each student’s goals and give them space to learn at their own pace.',method:['Worked examples, guided practice and a short recap.','Concept maps, discussion and a weekly quiz.','Interactive activities and individual feedback.'][i%3],fee:[500,650,450,550,350,800,400,700,500,450,600,500,550,650,420,400][i],modes,area,state,city,pin,distance:[1.2,5.3,3.4,8,7,4.1,2.5,6.3,4,10,3,5,4,6,10,2][i],slots:[0,1,2,3,4,5,6].filter(d=>i===0||d!==i%7).flatMap(day=>times.map(time=>({day,time}))),checks:{identity:'Verified',qualification:i===13?'Pending':'Verified',background:i===2||i===13?'Pending':'Verified'},stage:i===13?'Submitted':'Approved',reason:'',subscription:{plan:i%5===3?'premium':i%3===0?'pro':'basic',status:i===12?'Expired':i===13?'Free':'Active',used:i===0?4:2,expires:dayKey(i===12?-3:19+i%6,at),months:1},paused:i===15,suspended:i===14,views:33+i*5,stars:[4.9,4.8,4.9,4.7,4.6,4.8,4.9,4.7,4.5,4.7,4.8,4.9,4.6,4.8,4.7,4.5][i],ratings:48-i*2,documents:['Identity','Qualification','Background'],intro:false}
}
export const child=(id:string,nickname=''):ChildProfile=>({id,nickname,grade:'8',board:'CBSE',subjects:['Mathematics','Science'],mode:'Online',language:'English',times:'Evenings',budget:600})
export const parent=(id:string,name:string):ParentProfile=>({id,name,role:'parent',relation:'Mother',state:'Tamil Nadu',city:'Chennai',area:'Adyar',pin:'600020',language:'English',children:[],selected:'',favourites:[],blocked:[],suspended:false})
export function newTeacher(id:string):TeacherPrivateProfile{
 return {...teacher(0,Date.now()),id,name:'',photo:-1,degree:'',bio:'',method:'',experience:0,subjects:[],grades:[],boards:[],languages:[],fee:500,modes:['Online'],pin:'',area:'',slots:[],checks:{identity:'Verified',qualification:'Pending',background:'Pending'},stage:'Draft',subscription:{plan:'',status:'Free',used:0,expires:'',months:1},stars:0,ratings:0,views:0,documents:['Identity']}
}
export function seed(at=Date.now()):State{
 const ts=names.map((_,i)=>teacher(i,at))
 const date=(d:number)=>new Date(ist(dayKey(d,at)+'T08:00')).toISOString()
 const c=child('c1','Kavin'), c2={...child('c2','Maya'),grade:'5',subjects:['English','Tamil']},c3={...child('c3','Adi'),grade:'9'}
 const parents=[{...parent('p1','Priya Narayan'),children:[c,c2],selected:'c1',favourites:['t3','t7']},{...parent('p2','Rajesh Kumar'),relation:'Father',children:[c3],selected:'c3'}]
 function sample(n:number,t:number,kid:ChildProfile,state:Status,off:number,time:string,subject:string,mode:Mode='Online'):DemoBooking{
  const slot=dayKey(off,at)+'T'+time,created=date(Math.min(-1,off-1))
  return {id:'TC-10'+n,parent:kid===c3?'p2':'p1',teacher:'t'+t,child:kid,subject,mode,slot,alternate:'',budget:600,notes:subject==='Mathematics'?'Please focus on fractions and word problems.':'Looking for help with the next school assessment.',state,reason:'',at:created,history:[{state,slot,at:created}],duration:30}
 }
 const bookings=[sample(1,1,c3,'Pending',2,'18:00','Mathematics'),sample(2,3,c2,'Confirmed',3,'17:00','English'),sample(3,1,c3,'Confirmed',4,'10:00','Mathematics','Home'),sample(4,7,c,'Completed',-4,'16:00','Science'),sample(5,13,c3,'Confirmed',1,'16:00','English'),sample(6,2,c,'Completed',-7,'17:00','Physics')]
 return {version:2,seq:200,user:'',lang:'en',teachers:ts,parents,bookings,plans:[{id:'basic',name:'Basic',price:299,limit:10},{id:'pro',name:'Professional',price:599,limit:30},{id:'premium',name:'Premium',price:999,limit:0}],config:{subjects,boards,grades,cities:[...new Set(areas.map(a=>a[1]))],duration:30},reviews:ts.map((t,i)=>({id:'v'+i,teacher:t.id,booking:i===1?'TC-106':'seed-'+i,author:['A parent','Priya N.','A guardian'][i%3],stars:i%4===3?4:5,body:['My child could explain the solution back to me after just one lesson. The examples made a big difference.','Clear explanations and a thoughtful pace. We left with a useful practice plan.','There was plenty of time to ask questions. My daughter really enjoyed the lesson.'][i%3],hidden:false,at:date(-8-i)})),alerts:[{id:'a1',user:'p1',path:'/parent/bookings/TC-102',body:'Your English demo with Meera is confirmed.',at:date(-1),read:false},{id:'a2',user:'t1',path:'/teacher/requests/TC-101',body:'New Mathematics demo request for Class 9.',at:date(-1),read:false},{id:'a3',user:'admin',path:'/admin/teachers',body:'A teacher profile is ready for review.',at:date(-2),read:false}],reports:[{id:'R-101',from:'p2',target:'t4',kind:'Safety',body:'Please review the meeting instructions shared in this conversation.',at:date(-1),resolved:false,resolution:''},{id:'R-102',from:'p1',target:'Support',kind:'Support',body:'How can I change my child’s preferred schedule?',at:date(-2),resolved:false,resolution:''}],payments:ts.filter(t=>t.subscription.status!=='Free').map((t,i)=>({id:'INV-'+(100+i),teacher:t.id,plan:t.subscription.plan,months:1,amount:t.subscription.plan==='premium'?999:t.subscription.plan==='pro'?599:299,at:date(t.subscription.status==='Expired'?-34:-10),result:'Success'})),messages:[{booking:'TC-102',from:'t3',body:'Please bring a short story you enjoy. We will read a few lines together.',at:date(-1)}],prefs:{},audit:[{actor:'admin',body:'Reviewed the sample teacher roster.',at:date(-3)}]}
}
