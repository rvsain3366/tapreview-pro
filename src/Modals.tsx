import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { supabase } from './lib/supabase';
import { exportPdf, exportPng } from './lib/print';
import { Check, ChevronRight, Copy, Download, ExternalLink, Facebook, Globe, Image as ImageIcon, IndianRupee, Instagram, Link2, MessageCircle, Pencil, Phone, Plus, QrCode, ShieldCheck, Star, Trash2, X, Youtube } from 'lucide-react';

const baseUrl = () => window.location.origin;
const linkFields = [['google_review_url', 'Google Review'], ['whatsapp_url', 'WhatsApp'], ['instagram_url', 'Instagram'], ['facebook_url', 'Facebook'], ['youtube_url', 'YouTube'], ['website_url', 'Website']] as const;

export function NavItem({ icon, label, active, onClick }: any) { return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>{icon}<span>{label}</span>{active && <i />}</button>; }
export function Stat({ icon, label, value, note, green }: any) { return <div className="stat-card"><div className={`stat-icon ${green ? 'green' : ''}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>; }
export function ShopTable({ shops, onEdit, onDelete, onSelect, isAdmin }: any) { return <div className="table-card"><table><thead><tr><th>SHOP</th><th>MOBILE</th>{isAdmin && <th>BY</th>}<th>PAGE</th><th className="right">ACT</th></tr></thead><tbody>{shops.map((s: any) => <tr key={s.id}><td><b>{s.name}</b><br /><small>/{s.slug}</small></td><td>{s.mobile || '—'}</td>{isAdmin && <td><small>{s.created_by_email || 'Admin'}</small></td>}<td><button className="url-chip" onClick={() => onSelect(s)}><Link2 size={13} /> Open</button></td><td><div className="row-actions"><button className="icon-btn" onClick={() => onSelect(s)}><QrCode size={16} /></button><button className="icon-btn" onClick={() => onEdit(s)}><Pencil size={16} /></button>{isAdmin && <button className="icon-btn danger" onClick={() => onDelete(s)}><Trash2 size={16} /></button>}</div></td></tr>)}</tbody></table></div>; }

export function Login({ email, setEmail, password, setPassword, onSubmit, error }: any) {
  return (
    <div className="login-screen"><div className="login-side" style={{ margin: 'auto' }}><div className="login-box">
      <div className="login-lock"><ShieldCheck /></div><h2>TapReview Pro</h2>
      <form onSubmit={onSubmit}>
        <label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="primary-btn login-submit">Sign in <ChevronRight size={17} /></button>
      </form>
      {error && <div className="error-box">{error}</div>}
    </div></div></div>
  );
}

export function ShopModal({ form, update, onClose, onSubmit, busy, editing }: any) {
  const customLinks = Array.isArray(form.custom_links) ? form.custom_links : [];
  const addCustomLink = () => update('custom_links', [...customLinks, { label: '', url: '' }]);
  const updateCustomLink = (index: number, key: 'label' | 'url', val: string) => update('custom_links', customLinks.map((item: any, i: number) => (i === index ? { ...item, [key]: val } : item)));
  const removeCustomLink = (index: number) => update('custom_links', customLinks.filter((_: any, i: number) => i !== index));

  const handlePhotoUpload = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        update('cover_photo', canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="modal-backdrop"><div className="modal large-modal">
      <div className="modal-head"><h2>{editing ? 'Edit Shop' : 'Add Shop'}</h2><button className="icon-btn" onClick={onClose}><X /></button></div>
      <form onSubmit={onSubmit}>
        <div style={{ marginBottom: '14px', padding: '12px', borderRadius: '12px', background: '#f8fafc', border: '1px dashed #cbd5e1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ImageIcon size={18} color="#7c3aed" />
              <div><b style={{ display: 'block', fontSize: '13px' }}>Shop Banner Photo</b><small style={{ color: '#64748b' }}>गैलरी से दुकान की फोटो चुनें</small></div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <label className="outline-btn" style={{ cursor: 'pointer', padding: '6px 12px', fontSize: '13px', margin: 0 }}>
                {form.cover_photo ? 'Change Photo' : 'Upload Photo'}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
              </label>
              {form.cover_photo && <button type="button" className="icon-btn danger" onClick={() => update('cover_photo', '')}><Trash2 size={15} /></button>}
            </div>
          </div>
          {form.cover_photo && <img src={form.cover_photo} alt="Preview" style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '8px', marginTop: '10px' }} />}
        </div>

        <div className="form-grid">
          <label className="field"><span>Shop Name *</span><input value={form.name} onChange={e => update('name', e.target.value)} required /></label>
          <label className="field"><span>Slug *</span><input value={form.slug} onChange={e => update('slug', e.target.value)} required /></label>
          <label className="field"><span>Owner</span><input value={form.owner_name} onChange={e => update('owner_name', e.target.value)} /></label>
          <label className="field"><span>Mobile</span><input value={form.mobile} onChange={e => update('mobile', e.target.value)} /></label>
          {linkFields.map(([key, label]) => <label className="field" key={key}><span>{label}</span><input type="text" value={form[key] || ''} onChange={e => update(key, e.target.value)} /></label>)}
        </div>        <div style={{ marginTop: '16px', borderTop: '1px solid #e5e7eb', paddingTop: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div><b style={{ display: 'block', fontSize: '14px' }}>Custom links</b><small style={{ color: '#6b7280' }}>Add extra links.</small></div>
            <button type="button" className="outline-btn" onClick={addCustomLink} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px' }}><Plus size={15} /> Add link</button>
          </div>
          {customLinks.map((item: any, idx: number) => (
            <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
              <input placeholder="Title (e.g. Pay Now)" value={item.label || ''} onChange={e => updateCustomLink(idx, 'label', e.target.value)} style={{ flex: 1 }} />
              <input type="text" placeholder="https://... or upi://pay?..." value={item.url || ''} onChange={e => updateCustomLink(idx, 'url', e.target.value)} style={{ flex: 1.5 }} />
              <button type="button" className="icon-btn danger" onClick={() => removeCustomLink(idx)}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button type="button" className="outline-btn" onClick={onClose}>Cancel</button>
          <button className="primary-btn" disabled={busy}>{busy ? 'Saving...' : 'Save Shop'}</button>
        </div>
      </form>
    </div></div>
  );
}

export function ShopDetail({ shop, onClose }: any) {
  const [qr, setQr] = useState('');
  const [tab, setTab] = useState('qr');
  const printRef = useRef<HTMLDivElement>(null);
  const url = `${baseUrl()}/shop/${shop.slug}`;
  useEffect(() => { QRCode.toDataURL(url, { width: 700, margin: 2 }).then(setQr); }, [url]);

  return (
    <div className="modal-backdrop"><div className="modal detail-modal">
      <div className="modal-head"><h2>{shop.name}</h2><button className="icon-btn" onClick={onClose}><X /></button></div>
      <div className="detail-tabs">
        <button className={tab === 'qr' ? 'selected' : ''} onClick={() => setTab('qr')}>QR Code</button>
        <button className={tab === 'print' ? 'selected' : ''} onClick={() => setTab('print')}>Print 8x6</button>
      </div>
      {tab === 'qr' && <div className="qr-panel"><div className="qr-frame">{qr && <img src={qr} />}</div><div className="url-copy"><span>{url}</span><button onClick={() => navigator.clipboard.writeText(url)}><Copy size={15} /> Copy</button></div></div>}
      {tab === 'print' && (
        <div className="print-panel">
          <div className="print-preview-wrap"><div className="stand-design" ref={printRef}>
            <div className="stand-top"><b>{shop.name}</b><span className="stand-badge">REVIEW US</span></div>
            <div className="stand-middle"><div className="stand-copy"><strong>TAP OR SCAN</strong></div><div className="stand-qr">{qr && <img src={qr} />}</div></div>
            <div className="stand-footer">POWERED BY RAVKIRKESH</div>
          </div></div>
          <div className="print-actions">
            <button className="primary-btn" onClick={() => printRef.current && exportPdf(printRef.current, `${shop.slug}.pdf`)}><Download size={16} /> PDF</button>
            <button className="outline-btn" onClick={() => printRef.current && exportPng(printRef.current, `${shop.slug}.png`)}><Download size={16} /> PNG</button>
          </div>
        </div>
      )}
    </div></div>
  );
}

function getBrand(title: string, url: string) {
  const t = (title || '').toLowerCase();
  const u = (url || '').toLowerCase();
  if (u.startsWith('tel:') || t.includes('call')) return { bg: '#059669', icon: <Phone size={18} /> };
  if (t.includes('google') || t.includes('review')) return { bg: '#2563eb', icon: <Star size={18} /> };
  if (t.includes('whatsapp') || u.includes('wa.me')) return { bg: '#16a34a', icon: <MessageCircle size={18} /> };
  if (t.includes('instagram')) return { bg: '#e11d48', icon: <Instagram size={18} /> };
  if (t.includes('facebook')) return { bg: '#1d4ed8', icon: <Facebook size={18} /> };
  if (t.includes('youtube')) return { bg: '#dc2626', icon: <Youtube size={18} /> };
  if (t.includes('pay') || u.startsWith('upi:')) return { bg: '#0284c7', icon: <IndianRupee size={18} /> };
  if (t.includes('website')) return { bg: '#4f46e5', icon: <Globe size={18} /> };
  return { bg: 'linear-gradient(135deg, #9333ea, #c084fc)', icon: <ExternalLink size={18} /> };
}

export function PublicPage({ slug }: any) {
  const [shop, setShop] = useState<any>(null);
  const [status, setStatus] = useState('Loading...');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => { if (active) setStatus('Network slow — कृपया पेज Refresh करें'); }, 6000);
    supabase!.from('shops').select('name, slug, owner_name, mobile, cover_photo, google_review_url, whatsapp_url, instagram_url, facebook_url, youtube_url, website_url, custom_links').eq('slug', slug).maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        clearTimeout(timer);
        if (error) setStatus('Error: ' + error.message);
        else if (!data) setStatus('Shop not found');
        else setShop(data);
      });
    return () => { active = false; clearTimeout(timer); };
  }, [slug]);

  if (!shop) return <div style={{ minHeight: '100vh', background: '#160d2c', color: '#f3e8ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', padding: '20px', textAlign: 'center' }}>{status}</div>;

  const customLinks = Array.isArray(shop.custom_links) ? shop.custom_links : [];
  const allLinks: { title: string; url: string }[] = [];
  if (shop.mobile) allLinks.push({ title: 'Call Now', url: `tel:${shop.mobile}` });
  linkFields.forEach(([k, title]) => { if (shop[k]) allLinks.push({ title, url: shop[k] }); });
  customLinks.forEach((item: any) => { if (item?.url) allLinks.push({ title: item.label || 'Link', url: item.url }); });

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #120924 0%, #241247 55%, #160c2e 100%)', color: '#ffffff', display: 'flex', justifyContent: 'center', padding: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <main style={{ width: '100%', maxWidth: '420px', background: 'rgba(30, 16, 58, 0.92)', borderRadius: '28px', overflow: 'hidden', border: '1px solid rgba(192, 132, 252, 0.25)', boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)', alignSelf: 'flex-start' }}>
        <div style={{ position: 'relative', height: '190px', background: 'linear-gradient(135deg, #4c1d95, #7c3aed, #db2777)' }}>
          {shop.cover_photo && <img src={shop.cover_photo} alt={shop.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(30, 16, 58, 1) 5%, rgba(30, 16, 58, 0.25) 60%, transparent 100%)' }} />
        </div>
        <div style={{ padding: '0 22px 26px', marginTop: '-28px', position: 'relative', textAlign: 'center' }}>
          <h1 style={{ margin: '0 0 6px', fontSize: '26px', fontWeight: 800, color: '#ffffff' }}>{shop.name}</h1>
          {shop.owner_name && <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#d8b4fe' }}>{shop.owner_name}</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginTop: '16px' }}>
            {allLinks.map((item, idx) => {
              const b = getBrand(item.title, item.url);
              return (
                <a key={idx} href={item.url} target={item.url.startsWith('tel:') ? '_self' : '_blank'} rel="noreferrer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '16px 10px', borderRadius: '18px', background: 'rgba(255, 255, 255, 0.07)', border: '1px solid rgba(216, 180, 254, 0.22)', color: '#ffffff', textDecoration: 'none', fontWeight: 600, fontSize: '14px' }}>
                  <span style={{ width: '38px', height: '38px', borderRadius: '50%', background: b.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>{b.icon}</span>
                  <span style={{ textAlign: 'center', lineHeight: 1.2 }}>{item.title}</span>
                </a>
              );
            })}
          </div>
          <div style={{ marginTop: '24px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '11px', letterSpacing: '1px', color: '#a855f7', fontWeight: 700 }}>POWERED BY RAVKIRKESH</div>
        </div>
      </main>
    </div>
  );
}

export function SettingsPage() { return <div className="setup-banner"><b>TapReview Pro Settings</b></div>; }
