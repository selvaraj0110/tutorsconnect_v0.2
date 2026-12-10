import {lazy,Suspense,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {HashRouter,Routes,Route,Navigate,useLocation} from 'react-router-dom'
import {useData,wizard} from '../services/store'
import {person} from '../domain/rules'
import {Connectivity,Shell} from './Shell'
import {Loader,Toaster} from '../components/ui'
import Auth from '../features/Auth'
import './base.css'
import './workspace.css'
const Common=lazy(()=>import('../features/Common'))
const Profiles=lazy(()=>import('../features/Profiles'))
const Parent=lazy(()=>import('../features/Parent'))
const Teacher=lazy(()=>import('../features/Teacher'))
const Admin=lazy(()=>import('../features/Admin'))
const Bookings=lazy(()=>import('../features/Bookings'))
const Billing=lazy(()=>import('../features/Billing'))
const roles=['parent','teacher','admin']
function Router(){
 const s=useData(),u=person(s),loc=useLocation(),[,role,path]=loc.pathname.split('/')
 useEffect(()=>{window.scrollTo(0,0);document.documentElement.lang=s.lang;document.title='TutorConnect · '+(path||role||'Login').replace(/[-]/g,' ').replace(/^./,v=>v.toUpperCase())},[loc.pathname,s.lang])
 if(roles.includes(role)){
 if(!u)return <Navigate to="/login" replace/>
 if(u.role!==role||u.suspended)return <Common page="denied"/>
 if(!path)return <Navigate to={'/'+role+'/dashboard'} replace/>
 return <Shell><Suspense fallback={<Loader/>}><Routes>
 {['notifications','account',...(role!=='admin'?['settings']:[])].map(a=><Route key={a} path={'/'+role+'/'+a} element={<Common page={a}/>}/>)}
 {['/parent/dashboard','/parent/search','/parent/favourites','/parent/teachers/:id'].map(a=><Route key={a} path={a} element={<Parent/>}/>)}
 {['/parent/children','/parent/profile','/teacher/profile','/teacher/availability'].map(a=><Route key={a} path={a} element={<Profiles/>}/>)}
 {['/teacher/dashboard','/teacher/reviews'].map(a=><Route key={a} path={a} element={<Teacher/>}/>)}
 {['/teacher/subscription','/teacher/billing'].map(a=><Route key={a} path={a} element={<Billing/>}/>)}
 {['/parent/bookings','/parent/bookings/:id','/parent/messages','/teacher/requests','/teacher/requests/:id','/teacher/messages','/admin/bookings'].map(a=><Route key={a} path={a} element={<Bookings/>}/>)}
 {['dashboard','teachers','users','subscriptions','reports','reviews','settings'].map(a=><Route key={a} path={'/admin/'+a} element={<Admin/>}/>)}
 <Route path="*" element={<Common page="404"/>}/></Routes></Suspense></Shell>
 }
 if(['/','/login','/verify','/signup'].includes(loc.pathname))return u?<Navigate to={'/'+u.role+'/dashboard'} replace/>:<Auth/>
 if(role==='onboarding')return wizard.verified&&wizard.role===path?<Profiles/>:<Navigate to="/signup" replace/>
 return <Common page={['about','how-it-works','faq','help','privacy','terms','denied'].includes(role)&&!path?role:'404'}/>
}
createRoot(document.getElementById('root')!).render(<HashRouter future={{v7_startTransition:true,v7_relativeSplatPath:true}}><Connectivity/><Suspense fallback={<Loader/>}><Router/></Suspense><Toaster/></HashRouter>)
