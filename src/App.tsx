import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { supabase, configured } from './lib/supabase';
import { emptyShop, slugify, type Shop, type ShopLink } from './lib/types';
import { exportPdf, exportPng } from './lib/print';
import { Activity, ArrowUpRight, Check, ChevronRight, CircleHelp, Copy, Download, ExternalLink, Link2, LogOut, Menu, MessageCircle, Instagram, Pencil, Plus, QrCode, Search, Settings, ShieldCheck, Smartphone, Store, Trash2, Users, X, Zap, Wallet, Award } from 'lucide-react';

// यहाँ आपकी एडमिन ईमेल है (सिर्फ इसी ईमेल पर पूरा एडमिन डैशबोर्ड खुलेगा)
const ADMIN_EMAIL = 'rvsaini35184@gmail.com';
// प्रति दुकान वर्कर का कमीशन (रुपये में)
const COMMISSION_PER_SHOP = 100;

const baseUrl = () => window.location.origin;
const linkFields = [
  ['google_review_url','Google Review','⭐'],['whatsapp_url','WhatsApp','💬'],['instagram_url','Instagram','◎'],['facebook_url','Facebook','f'],['youtube_url','YouTube','▶'],['website_url','Website','🌐']
] as const;

function App(){
 const [session,setSession]=useState<any>(null);
 const [authLoading,setAuthLoading]=useState(true);
 const [shops,setShops]=useState<any[]>([]);
 const [active,setActive]=useState('dashboard');
 const [search,setSearch]=useState('');
 const [editing,setEditing]=useState<any>(null);
 const [form,setForm]=useState<any>(emptyShop());
 const [modal,setModal]=useState(false);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 const [loginEmail,setLoginEmail]=useState('');
 const [loginPassword,setLoginPassword]=useState('');
 const [loginError,setLoginError]=useState('');
 const [mobileNav,setMobileNav]=useState(false);
 const [selected,setSelected]=useState<any>(null);
 const [customers,setCustomers]=useState<any[]>([]);

 const isPublic=window.location.pathname.startsWith('/shop/');
 const publicSlug=window.location.pathname.split('/')[2];

 useEffect(()=>{
   if(!configured){setAuthLoading(false);return;}
   supabase!.auth.getSession().then(({data})=>{setSession(data.session);setAuthLoading(false)});
   const {data:{subscription}}=supabase!.auth.onAuthStateChange((_e,s)=>setSession(s));
   return ()=>subscription.unsubscribe();
 },[]);

 useEffect(()=>{ if(session) loadData(); },[session]);
 useEffect(()=>{ if(notice){const t=setTimeout(()=>setNotice(''),3500);return()=>clearTimeout(t)} },[notice]);

 const userEmail = session?.user?.email?.toLowerCase() || '';
 const isAdmin = userEmail === ADMIN_EMAIL.toLowerCase();

 async function loadData(){
   if(!supabase)return;
   const {data,error}=await supabase.from('shops').select('*,shop_links(*)').order('created_at',{ascending:false});
   if(error){setNotice(error.message);return;}
   const allShops = (data||[]).map((x:any)=>({...x,links:x.shop_links||[]}));
   
   if(isAdmin){
     setShops(allShops);
   } else {
     setShops(allShops.filter((s:any)=> (s.created_by_email||'').toLowerCase() === userEmail));
   }

   const c=await supabase.from('customers').select('*').order('created_at',{ascending:false});
   if(!c.error)setCustomers(c.data||[]);
 }

 async function login(e:React.FormEvent){
   e.preventDefault();setLoginError('');
   if(!supabase){setLoginError('Supabase setup is required.');return;}
   const {error}=await supabase.auth.signInWithPassword({email:loginEmail,password:loginPassword});
   if(error)setLoginError(error.message);
 }

 async function logout(){await supabase?.auth.signOut();setSession(null);setShops([]);}
 function openNew(){setEditing(null);setForm(emptyShop());setModal(true)}
 function openEdit(s:any){setEditing(s);setForm({...s,links:s.links||[]});setModal(true)}
 function update(k:string,v:string){setForm((f:any)=>({...f,[k]:v,...(k==='name'&&!editing?{slug:slugify(v)}:{})}));}
 function addLink(){setForm((f:any)=>({...f,links:[...(f.links||[]),{title:'New link',url:'',icon:'🔗'}]}));}
 function changeLink(i:number,k:string,v:string){setForm((f:any)=>({...f,links:f.links.map((l:ShopLink,j:number)=>j===i?{...l,[k]:v}:l)}));}

 async function saveShop(e:React.FormEvent){
   e.preventDefault();if(!supabase)return;setBusy(true);
   const payload:any={
     name:form.name.trim(),
     slug:slugify(form.slug||form.name),
     owner_name:form.owner_name,
     mobile:form.mobile,
     logo_url:form.logo_url,
     address:form.address,
     google_review_url:form.google_review_url,
     whatsapp_url:form.whatsapp_url,
     instagram_url:form.instagram_url,
     facebook_url:form.facebook_url,
     youtube_url:form.youtube_url,
     website_url:form.website_url
   };
   
   if(!editing){
     payload.created_by_email = userEmail;
     payload.commission_amount = isAdmin ? 0 : COMMISSION_PER_SHOP;
   }

   let id=editing?.id;let error:any=null;
   if(editing){
     const r=await supabase.from('shops').update(payload).eq('id',id);error=r.error;
   }else{
     const r=await supabase.from('shops').insert(payload).select().single();error=r.error;id=r.data?.id;
   }
   if(!error&&id){
     await supabase.from('shop_links').delete().eq('shop_id',id);
     const links=(form.links||[]).filter((l:ShopLink)=>l.title.trim()&&l.url.trim()).map((l:ShopLink,i:number)=>({shop_id:id,title:l.title,url:l.url,icon:l.icon||'🔗',sort_order:i}));
     if(links.length){const r=await supabase.from('shop_links').insert(links);error=r.error;}
   }
   setBusy(false);
   if(error){setNotice(error.message);return;}
   setModal(false);setNotice('Shop saved successfully');loadData();
 }

 async function deleteShop(s:any){
   if(!confirm(`Delete ${s.name}? This cannot be undone.`))return;
   const {error}=await supabase!.from('shops').delete().eq('id',s.id);
   if(error)setNotice(error.message);else{setNotice('Shop deleted');loadData();}
 }

 async function addCustomer(e:React.FormEvent<HTMLFormElement>){
   e.preventDefault();if(!supabase)return;
   const fd=new FormData(e.currentTarget);
   const {error}=await supabase.from('customers').insert({name:fd.get('name'),mobile:fd.get('mobile'),shop_id:fd.get('shop_id')||null,notes:fd.get('notes')});
   if(error)setNotice(error.message);else{setNotice('Customer saved');e.currentTarget.reset();loadData();}
 }

 const filtered=shops.filter(s=>s.name.toLowerCase().includes(search.toLowerCase())||s.slug.includes(search.toLowerCase())||s.mobile.includes(search));

 const workerStats = Object.values(
   shops.reduce((acc:any, shop:any) => {
     const email = shop.created_by_email || 'Admin';
     if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) return acc;
     if (!acc[email]) acc[email] = { email, count: 0, commission: 0 };
     acc[email].count += 1;
     acc[email].commission += Number(shop.commission_amount || COMMISSION_PER_SHOP);
     return acc;
   }, {})
 );

 if(isPublic)return <PublicPage slug={publicSlug}/>;
 if(authLoading)return <div className="center-screen"><div className="spinner"/></div>;
 if(!session)return <Login email={loginEmail} setEmail={setLoginEmail} password={loginPassword} setPassword={setLoginPassword} onSubmit={login} error={loginError}/>;

 // ==================== WORKER VIEW (सिर्फ वर्कर के लिए) ====================
 if(!isAdmin){
   const myCommission = shops.reduce((sum:number, s:any) => sum + Number(s.commission_amount || COMMISSION_PER_SHOP), 0);
   return <div className="app-shell">
     <aside className={`sidebar ${mobileNav?'show':''}`}>
       <div className="brand"><div className="brand-mark"><Zap size={22}/></div><div><b>TAPREVIEW <span>PRO</span></b><small>WORKER PORTAL</small></div><button className="icon-btn close-nav" onClick={()=>setMobileNav(false)}><X/></button></div>
       <div className="workspace"><span className="workspace-dot"/> Field Partner <ChevronRight size={14}/></div>
       <div className="nav-label">MY WORK</div>
       <nav>
         <NavItem icon={<Activity/>} label="My Dashboard" active={true} onClick={()=>setMobileNav(false)}/>
       </nav>
       <div className="sidebar-bottom">
         <div className="user-row">
           <div className="avatar">{(userEmail||'W')[0].toUpperCase()}</div>
           <div className="user-info"><b>Field Worker</b><small>{userEmail}</small></div>
           <button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={17}/></button>
         </div>
       </div>
     </aside>
     {mobileNav&&<div className="scrim" onClick={()=>setMobileNav(false)}/>}
     <main className="main">
       <header className="topbar">
         <button className="icon-btn mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button>
         <div className="crumb">Worker Portal <ChevronRight size={14}/> <b>My Work & Commission</b></div>
         <div className="top-actions"><span className="live-pill"><i/> Active Partner</span></div>
       </header>
       <div className="content">
         <div className="page-heading">
           <div><div className="eyebrow">PARTNER WORKSPACE</div><h1>Welcome, Partner<span className="blue-dot">.</span></h1><p>Add new shops and track your daily work & commission.</p></div>
           <button className="primary-btn" onClick={openNew}><Plus size={18}/> Add New Shop</button>
         </div>
         <div className="stat-grid">
           <Stat icon={<Store/>} label="My Total Shops" value={shops.length.toString()} note="Shops registered by you"/>
           <Stat icon={<Wallet/>} label="Total Commission" value={`₹${myCommission}`} note={`₹${COMMISSION_PER_SHOP} per shop`} green/>
           <Stat icon={<Award/>} label="Account Status" value="Verified" note={userEmail}/>
         </div>
         <div className="section-head"><div><h2>My Registered Shops</h2><p>Only shops added by your account are visible here.</p></div></div>
         <ShopTable shops={shops} onEdit={openEdit} onDelete={deleteShop} onSelect={setSelected} isAdmin={false}/>
       </div>
       <footer className="app-footer">TapReview Pro <span>·</span> Powered By RAVKIRKESH</footer>
     </main>
     {notice&&<div className="toast"><Check size={17}/>{notice}</div>}
