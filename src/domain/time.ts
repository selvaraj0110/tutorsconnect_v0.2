export const now=()=>new Date().toISOString()
export const dayKey=(offset=0,at=Date.now())=>new Date(at+19800000+86400000*offset).toISOString().slice(0,10)
export const ist=(slot:string)=>Date.parse(slot+'+05:30')
export const shortDate=(d:string)=>d?new Date(d.slice(0,10)+'T00:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'—'
export const clock=(t:string)=>t?((Number(t.slice(0,2))%12)||12)+t.slice(2,5)+(Number(t.slice(0,2))>=12?' pm':' am'):''
export const when=(slot:string)=>slot?shortDate(slot)+' · '+clock(slot.slice(11))+' IST':'—'
export const stamp=(s:string)=>new Date(s).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST'
export function plusMonths(start:string,n:number){
 const d=new Date(start+'T00:00:00Z'), day=d.getUTCDate()
 d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()+n)
 const last=new Date(d);last.setUTCMonth(d.getUTCMonth()+1);last.setUTCDate(0)
 d.setUTCDate(Math.min(day,last.getUTCDate()));return d.toISOString().slice(0,10)
}
export const money=(n:number)=>'₹'+n.toLocaleString('en-IN')
