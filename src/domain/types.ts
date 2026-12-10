export type Role='parent'|'teacher'|'admin'
export type Mode='Online'|'Home'
export type Status='Pending'|'Accepted'|'Reschedule requested'|'Confirmed'|'Completed'|'Rejected'|'Cancelled'|'Expired'
export type Check='Pending'|'Verified'|'Failed'
export type Stage='Draft'|'Submitted'|'Approved'|'Rejected'|'Resubmitted'
export interface User {id:string;name:string;role:Role;suspended:boolean}
export interface ChildProfile {id:string;nickname:string;grade:string;board:string;subjects:string[];mode:Mode;language:string;times:string;budget:number}
export interface ParentProfile extends User {role:'parent';relation:string;state:string;city:string;area:string;pin:string;language:string;children:ChildProfile[];selected:string;favourites:string[];compared?:string[];blocked:string[]}
export interface Verification {identity:Check;qualification:Check;background:Check}
export interface AvailabilitySlot {day:number;time:string}
export interface SubscriptionPlan {id:string;name:string;price:number;limit:number}
export interface Subscription {plan:string;status:'Free'|'Active'|'Expired'|'Cancelled';used:number;expires:string;months:number;renewals?:{starts:string;months:number}[]}
export interface TeacherPublicProfile {id:string;name:string;photo:number;degree:string;institution:string;experience:number;subjects:string[];grades:string[];boards:string[];languages:string[];bio:string;method:string;fee:number;modes:Mode[];state:string;city:string;area:string;distance:number;slots:AvailabilitySlot[];rating:number;count:number;sponsored:boolean;eligible:boolean}
export interface TeacherPrivateProfile extends Omit<TeacherPublicProfile,'rating'|'count'|'sponsored'|'eligible'>,User {role:'teacher';checks:Verification;stage:Stage;reason:string;subscription:Subscription;paused:boolean;pin:string;views:number;stars:number;ratings:number;documents:string[];intro:boolean}
export interface DemoBooking {id:string;parent:string;teacher:string;child:ChildProfile;subject:string;mode:Mode;slot:string;alternate:string;budget:number;notes:string;state:Status;reason:string;at:string;history:{state:Status;at:string;slot:string}[];duration:number}
export interface Notification {id:string;user:string;body:string;path:string;read:boolean;at:string}
export interface Review {id:string;teacher:string;booking:string;author:string;stars:number;body:string;hidden:boolean;at:string}
export interface Complaint {id:string;from:string;target:string;body:string;resolved:boolean;at:string;resolution:string;kind:'Safety'|'Support'|'Deletion'}
export interface Payment {id:string;teacher:string;plan:string;amount:number;months:number;at:string;result:'Success'|'Failed'|'Cancelled'}
export interface Config {subjects:string[];grades:string[];boards:string[];cities:string[];duration:number}
export type Message={booking:string;from:string;body:string;at:string}
export type State={version:2;seq:number;user:string;recentAccounts?:Partial<Record<'parent'|'teacher',string>>;lang:'en'|'ta';teachers:TeacherPrivateProfile[];parents:ParentProfile[];bookings:DemoBooking[];plans:SubscriptionPlan[];reviews:Review[];alerts:Notification[];reports:Complaint[];payments:Payment[];messages:Message[];config:Config;audit:{body:string;at:string;actor:string}[];prefs:Record<string,{messages:boolean;updates:boolean;analytics:boolean}>}
export type RequestInput=Pick<DemoBooking,'teacher'|'subject'|'mode'|'slot'|'alternate'|'budget'|'notes'> & {childId:string;consent:boolean}
export const modes:Mode[]=['Online','Home']
export const languages=['English','Tamil','Hindi','Telugu','Malayalam','Kannada','Marathi','Bengali']
export const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
export const states=['Andhra Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Arunachal Pradesh','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'].sort()
export const statuses:Status[]=['Pending','Accepted','Reschedule requested','Confirmed','Completed','Rejected','Cancelled','Expired']
