tsx
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { supabase, configured } from './lib/supabase';
import { emptyShop, slugify, type Shop, type ShopLink } from './lib/types';
import { exportPdf, exportPng } from './lib/print';
import { WorkerView } from './WorkerView';
import { Activity, ArrowUpRight, Check, ChevronRight, CircleHelp, Copy, Download, ExternalLink, Link2, LogOut, Menu, MessageCircle, Instagram, Pencil, Plus, QrCode, Search, Settings, ShieldCheck, Smartphone, Store, Trash2, Users, X, Zap, Award } from 'lucide-react';

const ADMIN_EMAIL = 'rvsaini35184@gmail.com';
const COMMISSION = 100;
const baseUrl = () => window.location.origin;
const linkFields = [['google_review_url','Google Review','⭐'],['whatsapp_url','WhatsApp','💬'],['instagram_url','Instagram','◎'],['facebook_url','Facebook','f'],['youtube_url','YouTube','▶'],['website_url','Website','🌐']] as const;

function App(){
 const [session,setSession]=useState<any>(null);const [authLoading,setAuthLoading]=useState(true);const [shops,setShops]=useState<any[]>([]);const [active,setActive]=useState('dashboard');const [search,setSearch]=useState('');const [editing,setEditing]=useState<any>(null);const [form,setForm]=useState<any>(emptyShop());const [modal,setModal]=useState(false);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState('');const [loginEmail,setLoginEmail]=useState('');const [loginPassword,setLoginPassword]=useState('');const [loginError,setLoginError]=useState('');const [mobileNav,setMobileNav]=useState(false);const [selected,setSelected]=useState<any>(null);const [customers,setCustomers]=useState<any[]>([]);
 const isPublic=window.location.pathname.startsWith('/shop/');const publicSlug=window.location.pathname.replace('/shop/','').replace(/\//g,'');
 useEffect(()=>{if(!configured){setAuthLoading(false);return;}supabase!.auth.getSession().then(({data})=>{setSession(data.session);setAuthLoading(false)});const {data:{subscription}}=supabase!.auth.onAuthStateChange((_e,s)=>setSession(s));return ()=>subscription.unsubscribe();},[]);
 useEffect(()=>{if(session)loadData();},[session]);
 useEffect(()=>{if(notice){const t=setTimeout(()=>setNotice(''),3500);return()=>clearTimeout(t)}},[notice]);
 const userEmail=(session?.user?.email||'').toLowerCase();const isAdmin=userEmail===ADMIN_EMAIL.toLowerCase();
 async function loadData(){if(!supabase)return;const {data,error}=await supabase.from('shops').select('*,shop_links(*)').order('created_at',{ascending:false});if(error){setNotice(error.message);return;}const all=(data||[]).map((x:any)=>({...x,links:x.shop_links||[]}));setShops(isAdmin?all:all.filter((s:any)=>(s.created_by_email||'').toLowerCase()===userEmail));const c=await supabase.from('customers').select('*').order('created_at',{ascending:false});if(!c.error)setCustomers(c.data||[]);}
 async function login(e:React.FormEvent){e.preventDefault();setLoginError('');if(!supabase){setLoginError('Supabase setup required');return;}const {error}=await supabase.auth.signInWithPassword({email:loginEmail,password:loginPassword});if(error)setLoginError(error.message);}
 async function logout(){await supabase?.auth.signOut();setSession(null);setShops([]);}
 function openNew(){setEditing(null);setForm(emptyShop());setModal(true)}
 function openEdit(s:any){setEditing(s);setForm({...s,links:s.links||[]});setModal(true)}
 function update(k:string,v:string){setForm((f:any)=>({...f,[k]:v,...(k==='name'&&!editing?{slug:slugify(v)}:{})}));}
 function addLink(){setForm((f:any)=>({...f,links:[...(f.links||[]),{title:'New link',url:'',icon:'🔗'}]}));}
 function changeLink(i:number,k:string,v:string){setForm((f:any)=>({...f,links:f.links.map((l:ShopLink,j:number)=>j===i?{...l,[k]:v}:l)}));}
 async function saveShop(e:React.FormEvent){e.preventDefault();if(!supabase)return;setBusy(true);const payload:any={name:form.name.trim(),slug:slugify(form.slug||form.name),owner_name:form.owner_name,mobile:form.mobile,logo_url:form.logo_url,address:form.address,google_review_url:form.google_review_url,whatsapp_url:form.whatsapp_url,instagram_url:form.instagram_url,facebook_url:form.facebook_url,youtube_url:form.youtube_url,website_url:form.website_url};if(!editing){payload.created_by_email=userEmail;payload.commission_amount=isAdmin?0:COMMISSION;}let id=editing?.id;let error:any=null;if(editing){const r=await supabase.from('shops').update(payload).eq('id',id);error=r.error;}else{const r=await supabase.from('shops').insert(payload).select().single();error=r.error;id=r.data?.id;}if(!error&&id){await supabase.from('shop_links').delete().eq('shop_id',id);const links=(form.links||[]).filter((l:ShopLink)=>l.title.trim()&&l.url.trim()).map((l:ShopLink,i:number)=>({shop_id:id,title:l.title,url:l.url,icon:l.icon||'🔗',sort_order:i}));if(links.length){const r=await supabase.from('shop_links').insert(links);error=r.error;}}setBusy(false);if(error){setNotice(error.message);return;}setModal(false);setNotice('Shop saved successfully');loadData();}
 async function deleteShop(s:any){if(!confirm(`Delete ${s.name}?`))return;const {error}=await supabase!.from('shops').delete().eq('id',s.id);if(error)setNotice(error.message);else{setNotice('Shop deleted');loadData();}}
 async function addCustomer(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!supabase)return;const fd=new FormData(e.currentTarget);const {error}=await supabase.from('customers').insert({name:fd.get('name'),mobile:fd.get('mobile'),shop_id:fd.get('shop_id')||null,notes:fd.get('notes')});if(error)setNotice(error.message);else{setNotice('Customer saved');e.currentTarget.reset();loadData();}}
 const filtered=shops.filter(s=>s.name.toLowerCase().includes(search.toLowerCase())||s.slug.includes(search.toLowerCase())||s.mobile.includes(search));
 const workerStats:any[]=Object.values(shops.reduce((acc:any,shop:any)=>{const email=shop.created_by_email||'';if(!email||email.toLowerCase()===ADMIN_EMAIL.toLowerCase())return acc;if(!acc[email])acc[email]={email,count:0,commission:0};acc[email].count+=1;acc[email].commission+=Number(shop.commission_amount||COMMISSION);return acc;},{}));
 if(isPublic)return <PublicPage slug={publicSlug}/>;
 if(authLoading)return <div className="center-screen"><div className="spinner"/></div>;
 if(!session)return <Login email={loginEmail} setEmail={setLoginEmail} password={loginPassword} setPassword={setLoginPassword} onSubmit={login} error={loginError}/>;
 if(!isAdmin)return <WorkerView userEmail={userEmail} shops={shops} commission={COMMISSION} openNew={openNew} openEdit={openEdit} deleteShop={deleteShop} setSelected={setSelected} logout={logout} mobileNav={mobileNav} setMobileNav={setMobileNav} notice={notice} modal={modal} ShopModal={ShopModal} form={form} setForm={setForm} update={update} addLink={addLink} changeLink={changeLink} setModal={setModal} saveShop={saveShop} busy={busy} editing={editing} selected={selected} ShopDetail={ShopDetail} ShopTable={ShopTable}/>;
