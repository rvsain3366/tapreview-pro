import { useEffect, useState } from 'react';import { createClient } from '@supabase/supabase-js';
import { supabase, configured } from './lib/supabase';
import { emptyShop, slugify } from './lib/types';
import { WorkerView } from './WorkerView';
import { NavItem, Stat, ShopTable, Login, ShopModal, ShopDetail, PublicPage } from './Modals';
import { Activity, Check, ChevronRight, LogOut, Menu, Package, Plus, RotateCcw, Search, ShieldCheck, Store, UserPlus, X, Zap, Award } from 'lucide-react';
import { AdminShopkeeperManager, ShopkeeperApp, PublicCatalogPage } from './ShopSystem';
import { CardMaker } from './CardMaker';
import ReferralOrderForm from './components/ReferralOrderForm';
import AdminReferralPanel from './components/AdminReferralPanel';

const ADMIN_EMAIL = 'rvsaini35184@gmail.com';
const COMMISSION = 100;

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [shops, setShops] = useState<any[]>([]);
  const [active, setActive] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(emptyShop());
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [selected, setSelected] = useState<any>(null);

  const [newWorkerEmail, setNewWorkerEmail] = useState('');
  const [newWorkerPass, setNewWorkerPass] = useState('');
  const [creatingWorker, setCreatingWorker] = useState(false);
  const [lockedDevices, setLockedDevices] = useState<string[]>([]);
const [isShopkeeperUser, setIsShopkeeperUser] = useState(false);
  const isCatalogPublic = window.location.pathname.startsWith('/catalog/');
  const [autoCardShop, setAutoCardShop] = useState<any>(null);
  const catalogSlug = window.location.pathname.replace('/catalog/', '').replace(/\//g, '');
  const isPublic = window.location.pathname.startsWith('/shop/');
  const publicSlug = window.location.pathname.replace('/shop/', '').replace(/\//g, '');

  useEffect(() => {
    if (!configured) { setAuthLoading(false); return; }
    supabase!.auth.getSession().then(({ data }) => { setSession(data.session); setAuthLoading(false); });
    const { data: { subscription } } = supabase!.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session) loadData(); }, [session]);

  const userEmail = (session?.user?.email || '').toLowerCase();
  const isAdmin = userEmail === ADMIN_EMAIL.toLowerCase();

  async function loadData() {
    if (!supabase) return;
        if (!isAdmin && session?.user?.id) {
      const { data: sk } = await supabase.from('shop_accounts').select('id').eq('owner_user_id', session.user.id).maybeSingle();
      if (sk) { setIsShopkeeperUser(true); return; }
    }
    setIsShopkeeperUser(false);
    
    const { data, error } = await supabase.from('shops').select('*').order('created_at', { ascending: false });
    if (error) { setNotice(error.message); return; }
    const all = data || [];
    setShops(isAdmin ? all : all.filter((s: any) => (s.created_by_email || '').toLowerCase() === userEmail));
    if (isAdmin) {
      const { data: devs } = await supabase.from('worker_devices').select('email');
      setLockedDevices((devs || []).map((d: any) => d.email));
    }
  }

  async function createWorkerAccount(e: any) {
    e.preventDefault();
    if (!newWorkerEmail || newWorkerPass.length < 6) {
      alert('सही ईमेल और कम से कम 6 अक्षरों का पासवर्ड डालें');
      return;
    }
    setCreatingWorker(true);
    try {
      const url = (import.meta as any).env.VITE_SUPABASE_URL;
      const key = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;
      const tempClient = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
      const { error } = await tempClient.auth.signUp({ email: newWorkerEmail.trim().toLowerCase(), password: newWorkerPass });
      if (error) {
        alert(error.message);
      } else {
        setNotice('Worker ID Created!');
        setTimeout(() => setNotice(''), 3000);
        setNewWorkerEmail('');
        setNewWorkerPass('');
      }
    } catch (err: any) {
      alert(err?.message || 'Error creating worker');
    }
    setCreatingWorker(false);
  }

  async function resetWorkerDevice(email: string) {
    if (!confirm(`${email} का मोबाइल लॉक हटाएं ताकि वह नए फोन में लॉगिन कर सके?`)) return;
    await supabase!.from('worker_devices').delete().eq('email', email.toLowerCase());
    setNotice('Device Unlocked!');
    setTimeout(() => setNotice(''), 3000);
    loadData();
  }

  async function login(e: any) {
    e.preventDefault(); setLoginError('');
    const { error } = await supabase!.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
    if (error) setLoginError(error.message);
  }

  async function logout() { await supabase?.auth.signOut(); setSession(null); }
  function openNew() { setEditing(null); setForm(emptyShop()); setModal(true); }
  function openEdit(s: any) { setEditing(s); setForm({ ...s, custom_links: Array.isArray(s.custom_links) ? s.custom_links : [], cover_photo: s.cover_photo || '' }); setModal(true); }
  function update(k: string, v: any) { setForm((f: any) => ({ ...f, [k]: v, ...(k === 'name' && !editing ? { slug: slugify(v) } : {}) })); }

  async function saveShop(e: any) {
    e.preventDefault(); setBusy(true);
    const payload: any = {
      name: form.name.trim(),
      slug: slugify(form.slug || form.name),
      owner_name: form.owner_name,
      mobile: form.mobile,
      google_review_url: form.google_review_url,
      whatsapp_url: form.whatsapp_url,
      instagram_url: form.instagram_url,
      facebook_url: form.facebook_url,
      youtube_url: form.youtube_url,
      website_url: form.website_url,
      custom_links: Array.isArray(form.custom_links) ? form.custom_links : [],
            cover_photo: form.cover_photo || '',
      shop_category: form.shop_category || 'Kirana / General Store',
      consultation_fee: Number(form.consultation_fee || 0),
      upi_id: form.upi_id || ''
    };
    if (!editing) { payload.created_by_email = userEmail; payload.commission_amount = isAdmin ? 0 : COMMISSION; }
    const { error } = editing ? await supabase!.from('shops').update(payload).eq('id', editing.id) : await supabase!.from('shops').insert(payload);
    setBusy(false);
    if (error) { alert(error.message); return; }
    setModal(false); setAutoCardShop(payload); setActive('card-maker'); setNotice('Saved! Card Ready'); setTimeout(() => setNotice(''), 3000); loadData();
  }
  

  async function deleteShop(s: any) {
    if (!confirm(`Delete ${s.name}?`)) return;
    await supabase!.from('shops').delete().eq('id', s.id);
    loadData();
  }

  const filtered = shops.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.slug.includes(search.toLowerCase()));
  const workerStats: any[] = Object.values(shops.reduce((acc: any, shop: any) => {
    const email = (shop.created_by_email || '').toLowerCase();
    if (!email || email === ADMIN_EMAIL.toLowerCase()) return acc;
    if (!acc[email]) acc[email] = { email, count: 0, commission: 0 };
    acc[email].count += 1; acc[email].commission += Number(shop.commission_amount || COMMISSION);
    return acc;
  }, {}));

  const allWorkerEmails = Array.from(new Set([...workerStats.map(w => w.email), ...lockedDevices]));
    if (window.location.pathname.startsWith('/order') || new URLSearchParams(window.location.search).has('ref')) return <ReferralOrderForm />;
  if (isCatalogPublic) return <PublicCatalogPage slug={catalogSlug} />;
  
  
  if (isPublic) return <PublicPage slug={publicSlug} />;
  if (authLoading) return <div className="center-screen"><div className="spinner" /></div>;
  if (!session) return <Login email={loginEmail} setEmail={setLoginEmail} password={loginPassword} setPassword={setLoginPassword} onSubmit={login} error={loginError} />;
  if (isShopkeeperUser) return <ShopkeeperApp session={session} onLogout={logout} />;
  
  if (!isAdmin) return <WorkerView userEmail={userEmail} shops={shops} commission={COMMISSION} openNew={openNew} openEdit={openEdit} deleteShop={deleteShop} setSelected={setSelected} logout={logout} mobileNav={mobileNav} setMobileNav={setMobileNav} notice={notice} modal={modal} ShopModal={ShopModal} form={form} setForm={setForm} update={update} setModal={setModal} saveShop={saveShop} busy={busy} editing={editing} selected={selected} ShopDetail={ShopDetail} ShopTable={ShopTable} />;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'show' : ''}`}>
        <div className="brand"><div className="brand-mark"><Zap size={22} /></div><div><b>TAPREVIEW <span>PRO</span></b><small>RAVKIRKESH</small></div><button className="icon-btn close-nav" onClick={() => setMobileNav(false)}><X /></button></div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          <NavItem icon={<Activity />} label="Overview" active={active === 'dashboard'} onClick={() => { setActive('dashboard'); setMobileNav(false); }} />
          <NavItem icon={<Award />} label="Workers & Commission" active={active === 'workers'} onClick={() => { setActive('workers'); setMobileNav(false); }} />
          <NavItem icon={<Store />} label="All Shops" active={active === 'shops'} onClick={() => { setActive('shops'); setMobileNav(false); }} />
                    <NavItem icon={<Package />} label="Shopkeeper Stock" active={active === 'stock-admin'} onClick={() => { setActive('stock-admin'); setMobileNav(false); }} />
          
          <NavItem icon={<span>🎨</span>} label="Card Design Maker" active={active === 'card-maker'} onClick={() => { setActive('card-maker'); setMobileNav(false); }} />
                    <NavItem icon={<span>💰</span>} label="Refer & Earn Payouts" active={active === 'referral-admin'} onClick={() => { setActive('referral-admin'); setMobileNav(false); }} />
          <NavItem icon={<span>➕</span>} label="New Referral Order" active={active === 'referral-order'} onClick={() => { setActive('referral-order'); setMobileNav(false); }} />
          
        </nav>
        <div className="sidebar-bottom"><div className="user-row"><div className="avatar">A</div><div className="user-info"><b>Admin</b><small>{session.user.email}</small></div><button className="icon-btn" onClick={logout}><LogOut size={17} /></button></div></div>
      </aside>
      {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
      <main className="main">
        <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu /></button><div className="crumb">Workspace <ChevronRight size={14} /> <b>{active}</b></div></header>
        <div className="content">
          {active === 'dashboard' && <><div className="page-heading"><h1>Welcome back<span className="blue-dot">.</span></h1><button className="primary-btn" onClick={openNew}><Plus size={18} /> Add new shop</button></div><div className="stat-grid"><Stat icon={<Store />} label="Total shops" value={shops.length.toString()} note="Admin + Workers" /><Stat icon={<Award />} label="Active Workers" value={allWorkerEmails.length.toString()} note="Team members" /><Stat icon={<ShieldCheck />} label="Status" value="Ready" note="Online" green /></div><ShopTable shops={shops.slice(0, 5)} onEdit={openEdit} onDelete={deleteShop} onSelect={setSelected} isAdmin={true} /></>}
                  {active === 'card-maker' && <CardMaker shops={shops} autoShop={autoCardShop} />}
                    {active === 'stock-admin' && <AdminShopkeeperManager />}
                    {active === 'referral-admin' && <AdminReferralPanel />}
          {active === 'referral-order' && <ReferralOrderForm />}
          
          
          {active === 'workers' && (
            <>
              <div className="page-heading"><h1>Workers & Commission<span className="blue-dot">.</span></h1></div>
              <div style={{ background: '#fff', padding: '16px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
                <b style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', fontSize: '15px' }}><UserPlus size={17} /> नया लड़का जोड़ें (Create Worker Login)</b>
                <form onSubmit={createWorkerAccount} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <input type="email" placeholder="Worker Email (e.g. rahul@trp.com)" value={newWorkerEmail} onChange={e => setNewWorkerEmail(e.target.value)} required style={{ flex: 1, minWidth: '200px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  <input type="text" placeholder="Password (min 6 chars)" value={newWorkerPass} onChange={e => setNewWorkerPass(e.target.value)} required style={{ flex: 1, minWidth: '160px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  <button className="primary-btn" disabled={creatingWorker}>{creatingWorker ? 'Creating...' : 'Create ID'}</button>
                </form>
              </div>
              <div className="table-card">
                <table>
                  <thead><tr><th>WORKER</th><th>SHOPS</th><th>EARNED</th><th>PHONE LOCK</th></tr></thead>
                  <tbody>
                    {allWorkerEmails.map((email: string) => {
                      const stat = workerStats.find(w => w.email === email) || { count: 0, commission: 0 };
                      const isLocked = lockedDevices.includes(email);
                      return (
                        <tr key={email}>
                          <td><b>{email}</b></td>
                          <td>{stat.count}</td>
                          <td><b style={{ color: '#16a34a' }}>₹{stat.commission}</b></td>
                          <td>
                            {isLocked ? (
                              <button className="outline-btn" onClick={() => resetWorkerDevice(email)} style={{ padding: '4px 10px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#dc2626', borderColor: '#fca5a5' }}>
                                <RotateCcw size={13} /> Unlock Phone
                              </button>
                            ) : (
                              <small style={{ color: '#64748b' }}>Not logged in yet</small>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
{active === 'shops' && <><div className="page-heading"><h1>All shops<span className="blue-dot">.</span></h1><button className="primary-btn" onClick={openNew}><Plus size={18} /> Add new shop</button></div><div className="toolbar"><div className="searchbox"><Search size={17} /><input placeholder="Search shop..." value={search} onChange={e => setSearch(e.target.value)} /></div></div><ShopTable shops={filtered} onEdit={openEdit} onDelete={deleteShop} onSelect={setSelected} isAdmin={true} /></>}
        </div>
      </main>
      {notice && <div className="toast"><Check size={17} />{notice}</div>}
      {modal && <ShopModal form={form} update={update} onClose={() => setModal(false)} onSubmit={saveShop} busy={busy} editing={!!editing} />}
      {selected && <ShopDetail shop={selected} onClose={() => setSelected(null)} />}
    </div>
  );
        }
