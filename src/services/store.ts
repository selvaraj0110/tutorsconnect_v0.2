import {useSyncExternalStore} from 'react'
import {seed} from '../mocks/seed'
import type {Role,State,TeacherPrivateProfile,ParentProfile} from '../domain/types'
import {audit,ensure,expire,person} from '../domain/rules'
const key='tutorconnect:demo:v2'
let unavailable=false
const listeners=new Set<()=>void>()
function readSaved(): State | undefined {
 if (typeof window === 'undefined' || unavailable) return
 try {
  const raw = window.localStorage.getItem(key)
  if (!raw) return
  const saved: State = JSON.parse(raw)
  if (saved?.version === 2 && Array.isArray(saved.teachers) && Array.isArray(saved.parents) && Array.isArray(saved.bookings)) return saved
 } catch {
  unavailable = true
 }
}

let state = readSaved() ?? seed()
const subscribe = (listener: () => void) => {
 listeners.add(listener)
 return () => { listeners.delete(listener) }
}
export const useData = () => useSyncExternalStore(subscribe, () => state)
export const storageIssue = () => unavailable

function publish(next: State) {
 state = next
 try {
  window.localStorage.setItem(key, JSON.stringify(next))
 } catch {
  unavailable = true
 }
 listeners.forEach(listener => listener())
}

export function update<T>(apply: (draft: State) => T): T {
 const draft = structuredClone(readSaved() ?? state)
 expire(draft)
 const previous = draft.user
 const result = apply(draft)
 if (draft.user && draft.user !== previous) {
  const active = person(draft)
  if (active && active.role !== 'admin') {
   draft.recentAccounts = { ...draft.recentAccounts, [active.role]: active.id }
  }
 }
 publish(draft)
 return result
}

function refresh() {
 const latest = readSaved() ?? state
 const draft = structuredClone(latest)
 expire(draft)
 const snapshot = JSON.stringify(draft)
 if (snapshot !== JSON.stringify(latest)) {
  publish(draft)
 } else if (snapshot !== JSON.stringify(state)) {
  state = draft
  listeners.forEach(listener => listener())
 }
}

export const reset = () => { clearDrafts(); publish(seed()) }

if (typeof window !== 'undefined') {
 refresh()
 window.addEventListener('storage', event => { if (event.key === key) refresh() })
 window.addEventListener('focus', refresh)
 window.setInterval(refresh, 60000)
}
export function login(id:string):Role{
 return update(s=>{const u=person(s,id);ensure(u&&!u.suspended,'This demo account is suspended. Choose another account.');s.user=u.id;audit(s,'Demo sign-in');return u.role})
}
export function logout(){clearDrafts();update(s=>{audit(s,'Signed out');s.user=''})}
export const wizard:{role?:'parent'|'teacher';verified?:boolean;teacher?:TeacherPrivateProfile;parent?:ParentProfile}={}
export function clearDrafts(){for(const k of Object.keys(wizard))delete wizard[k as keyof typeof wizard]}
export function otpResult(code:string,until:number,attempts:number,at=Date.now()){
 if(attempts>=3)return 'Too many attempts. Request a new code.'
 if(at>=until)return 'This code has expired. Request a new code.'
 return code==='123456'?'':'Incorrect code. Try the demo code 123456.'
}
export const wait=()=>new Promise<void>(resolve=>setTimeout(resolve,230))
export const demoAuth={
 async check(code:string,until:number,attempts:number){await wait();const error=otpResult(code,until,attempts);if(error)throw Error(error);return true},
 async handoff(test:'Verified'|'Pending'|'Failed'){await wait();return test}
}
