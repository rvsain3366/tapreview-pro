import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Activity, Award, Check, ChevronRight, Lock, LogOut, Menu, Plus, Store, Wallet, X, Zap } from 'lucide-react';
import { CardMaker } from './CardMaker';

function getDeviceId() {
  let id = localStorage.getItem('trp_device_id');
  if (!id) {
    id = 'DEV-' + Math.random().toString(36).substring(2, 12) + '-' + Date.now();
    localStorage.setItem('trp_device_id', id);
  }
  return id;
}

export function WorkerView(props: any) {
  const { userEmail, shops, commission, openNew, openEdit, deleteShop, setSelected, logout, mobileNav, setMobileNav, notice, modal, ShopModal, form, setForm, update, addLink, changeLink, setModal, saveShop, busy, editing, selected, ShopDetail, ShopTable } = props;
  const [deviceStatus, setDeviceStatus] = useState<'checking' | 'ok' | 'blocked'>('checking');
  const [tab, setTab] = useState<'dashboard' | 'card-maker'>('dashboard');
  const [autoShop, setAutoShop] = useState<any>(null);

  useEffect(() => {
    if (!userEmail || !supabase) return;
    const myDevice = getDeviceId();
    const cleanEmail = userEmail.toLowerCase().trim();

    supabase.from('worker_devices').select('device_id').eq('email', cleanEmail).maybeSingle()
      .then(async ({ data }) => {
        if (!data) {
          await supabase!.from('worker_devices').insert({ email: cleanEmail, device_id: myDevice });
          setDeviceStatus('ok');
        } else if (data.device_id === myDevice) {
          setDeviceStatus('ok');
        } else {
          setDeviceStatus('blocked');
        }
      });
  }, [userEmail]);

  async function handleWorkerSave(e: any) {
    await saveShop(e);
    if (form?.name) {
      setAutoShop({ ...form });
      setTab('card-maker');
    }
  }

  if (deviceStatus === 'checking') return <div className="center-screen"><div className="spinner" /></div>;

  if (deviceStatus === 'blocked') {
    return (
      <div style={{ minHeight: '100vh', background: '#0f172a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'sans-serif' }}>
        <div style={{ maxWidth: '380px', background: '#1e293b', padding: '28px', borderRadius: '20px', textAlign: 'center', border: '1px solid #ef4444' }}>
          <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'rgba(239,68,68,0.15)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}><Lock size={26} /></div>
          <h2 style={{ margin: '0 0 8px', fontSize: '20px' }}>Device Locked</h2>
          <p style={{ margin: '0 0 18px', fontSize: '14px', color: '#cbd5e1', lineHeight: 1.5 }}>यह आईडी (<b>{userEmail}</b>) पहले से किसी दूसरे मोबाइल में लॉक है।</p>
          <button className="primary-btn" onClick={logout} style={{ width: '100%', justifyContent: 'center' }}><LogOut size={16} /> Logout</button>
        </div>
      </div>
    );
  }

  const myMoney = shops.reduce((sum: number, s: any) => sum + Number(s.commission_amount || commission), 0);
  const initial = userEmail ? userEmail.charAt(0).toUpperCase() : 'W';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'show' : ''}`}>
        <div className="brand"><div className="brand-mark"><Zap size={22} /></div><div><b>TAPREVIEW <span>PRO</span></b><small>WORKER PORTAL</small></div><button className="icon-btn close-nav" onClick={() => setMobileNav(false)}><X /></button></div>
        <div className="workspace"><span className="workspace-dot" /> Field Partner <ChevronRight size={14} /></div>
        <div className="nav-label">MY WORK</div>
        <nav>
          <button className={`nav-item ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => { setTab('dashboard'); setMobileNav(false); }}><Activity /><span>My Dashboard</span>{tab === 'dashboard' && <i />}</button>
          <button className={`nav-item ${tab === 'card-maker' ? 'active' : ''}`} onClick={() => { setTab('card-maker'); setMobileNav(false); }}><span>🎨</span><span>Card Design Maker</span>{tab === 'card-maker' && <i />}</button>
        </nav>
        <div className="sidebar-bottom"><div className="user-row"><div className="avatar">{initial}</div><div className="user-info"><b>Field Worker</b><small>{userEmail}</small></div><button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={17} /></button></div></div>
      </aside>
      {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
      <main className="main">
        <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu /></button><div className="crumb">Worker Portal <ChevronRight size={14} /> <b>{tab === 'card-maker' ? '4×6 Card Design' : 'My Work & Commission'}</b></div><div className="top-actions"><span className="live-pill"><i /> Device Locked & Active</span></div></header>
        <div className="content">
          {tab === 'dashboard' && (
            <>
              <div className="page-heading"><div><div className="eyebrow">PARTNER WORKSPACE</div><h1>Welcome, Partner<span className="blue-dot">.</span></h1><p>Add new shops and track your daily work & commission.</p></div><button className="primary-btn" onClick={openNew}><Plus size={18} /> Add New Shop</button></div>
              <div className="stat-grid">
                <div className="stat-card"><div className="stat-icon"><Store /></div><div className="stat-label">My Total Shops</div><div className="stat-value">{shops.length}</div><div className="stat-note">Shops registered by you</div></div>
                <div className="stat-card"><div className="stat-icon green"><Wallet /></div><div className="stat-label">Total Commission</div><div className="stat-value">₹{myMoney}</div><div className="stat-note">₹{commission} per shop</div></div>
                <div className="stat-card"><div className="stat-icon"><Award /></div><div className="stat-label">Account Status</div><div className="stat-value">Verified</div><div className="stat-note">{userEmail}</div></div>
              </div>
              <div className="section-head"><div><h2>My Registered Shops</h2><p>Only shops added by your account are visible here.</p></div></div>
              <ShopTable shops={shops} onEdit={openEdit} onDelete={deleteShop} onSelect={setSelected} isAdmin={false} />
            </>
          )}
          {tab === 'card-maker' && <CardMaker shops={shops} autoShop={autoShop} />}
        </div>
        <footer className="app-footer">TapReview Pro <span>·</span> Powered By RAVKIRKESH</footer>
      </main>
      {notice && <div className="toast"><Check size={17} />{notice}</div>}
      {modal && <ShopModal form={form} setForm={setForm} update={update} addLink={addLink} changeLink={changeLink} onClose={() => setModal(false)} onSubmit={handleWorkerSave} busy={busy} editing={!!editing} />}
      {selected && <ShopDetail shop={selected} onClose={() => setSelected(null)} onEdit={() => { setSelected(null); openEdit(selected) }} />}
    </div>
  );
}
