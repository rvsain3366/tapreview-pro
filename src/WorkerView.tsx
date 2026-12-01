tsx
import { Activity, Award, Check, ChevronRight, LogOut, Menu, Plus, Store, Wallet, X, Zap } from 'lucide-react';

export function WorkerView(props: any) {
  const { userEmail, shops, commission, openNew, openEdit, deleteShop, setSelected, logout, mobileNav, setMobileNav, notice, modal, ShopModal, form, setForm, update, addLink, changeLink, setModal, saveShop, busy, editing, selected, ShopDetail, ShopTable } = props;
  const myMoney = shops.reduce((sum: number, s: any) => sum + Number(s.commission_amount || commission), 0);
  const initial = userEmail ? userEmail.charAt(0).toUpperCase() : 'W';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'show' : ''}`}>
        <div className="brand"><div className="brand-mark"><Zap size={22} /></div><div><b>TAPREVIEW <span>PRO</span></b><small>WORKER PORTAL</small></div><button className="icon-btn close-nav" onClick={() => setMobileNav(false)}><X /></button></div>
        <div className="workspace"><span className="workspace-dot" /> Field Partner <ChevronRight size={14} /></div>
        <div className="nav-label">MY WORK</div>
        <nav><button className="nav-item active" onClick={() => setMobileNav(false)}><Activity /><span>My Dashboard</span><i /></button></nav>
        <div className="sidebar-bottom"><div className="user-row"><div className="avatar">{initial}</div><div className="user-info"><b>Field Worker</b><small>{userEmail}</small></div><button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={17} /></button></div></div>
      </aside>
      {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
      <main className="main">
        <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu /></button><div className="crumb">Worker Portal <ChevronRight size={14} /> <b>My Work & Commission</b></div><div className="top-actions"><span className="live-pill"><i /> Active Partner</span></div></header>
        <div className="content">
          <div className="page-heading"><div><div className="eyebrow">PARTNER WORKSPACE</div><h1>Welcome, Partner<span className="blue-dot">.</span></h1><p>Add new shops and track your daily work & commission.</p></div><button className="primary-btn" onClick={openNew}><Plus size={18} /> Add New Shop</button></div>
          <div className="stat-grid">
            <div className="stat-card"><div className="stat-icon"><Store /></div><div className="stat-label">My Total Shops</div><div className="stat-value">{shops.length}</div><div className="stat-note">Shops registered by you</div></div>
            <div className="stat-card"><div className="stat-icon green"><Wallet /></div><div className="stat-label">Total Commission</div><div className="stat-value">₹{myMoney}</div><div className="stat-note">₹{commission} per shop</div></div>
            <div className="stat-card"><div className="stat-icon"><Award /></div><div className="stat-label">Account Status</div><div className="stat-value">Verified</div><div className="stat-note">{userEmail}</div></div>
          </div>
          <div className="section-head"><div><h2>My Registered Shops</h2><p>Only shops added by your account are visible here.</p></div></div>
          <ShopTable shops={shops} onEdit={openEdit} onDelete={deleteShop} onSelect={setSelected} isAdmin={false} />
        </div>
        <footer className="app-footer">TapReview Pro <span>·</span> Powered By RAVKIRKESH</footer>
      </main>
      {notice && <div className="toast"><Check size={17} />{notice}</div>}
      {modal && <ShopModal form={form} setForm={setForm} update={update} addLink={addLink} changeLink={changeLink} onClose={() => setModal(false)} onSubmit={saveShop} busy={busy} editing={!!editing} />}
      {selected && <ShopDetail shop={selected} onClose={() => setSelected(null)} onEdit={() => { setSelected(null); openEdit(selected) }} />}
    </div>
  );
}
