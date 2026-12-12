import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { supabase } from './lib/supabase';
import { SHOP_CATEGORIES } from './lib/types';
import { exportPdf, exportPng } from './lib/print';
import { Check, ChevronRight, Copy, Download, ExternalLink, Facebook, Globe, Image as ImageIcon, IndianRupee, Instagram, Link2, MessageCircle, Pencil, Phone, Plus, QrCode, ShieldCheck, Star, Trash2, X, Youtube } from 'lucide-react';

const baseUrl = () => window.location.origin;
const linkFields = [['google_review_url', 'Google Review'], ['whatsapp_url', 'WhatsApp'], ['instagram_url', 'Instagram'], ['facebook_url', 'Facebook'], ['youtube_url', 'YouTube'], ['website_url', 'Website']] as const;

export function isConsultCategory(cat?: string) {
  const c = (cat || '').toLowerCase();
  return c.includes('advocate') || c.includes('lawyer') || c.includes('doctor') || c.includes('clinic') || c.includes('ca ') || c.includes('tax') || c.includes('consultation');
}

export function NavItem({ icon, label, active, onClick }: any) { return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>{icon}<span>{label}</span>{active && <i />}</button>; }
export function Stat({ icon, label, value, note, green }: any) { return <div className="stat-card"><div className={`stat-icon ${green ? 'green' : ''}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>; }

export function ShopTable({ shops, onEdit, onDelete, onSelect, isAdmin }: any) {
  return (
    <div className="table-card">
      <table>
        <thead><tr><th>SHOP & CATEGORY</th><th>MOBILE</th>{isAdmin && <th>BY</th>}<th>PAGE</th><th className="right">ACT</th></tr></thead>
        <tbody>
          {shops.map((s: any) => (
            <tr key={s.id}>
              <td>
                <b>{s.name}</b>
                {s.shop_category && <span style={{ display: 'inline-block', marginLeft: '6px', padding: '2px 7px', borderRadius: '99px', fontSize: '10px', fontWeight: 700, background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>{s.shop_category}</span>}
                <br /><small>/{s.slug}</small>
              </td>
              <td>{s.mobile || '—'}</td>
              {isAdmin && <td><small>{s.created_by_email || 'Admin'}</small></td>}
              <td><button className="url-chip" onClick={() => onSelect(s)}><Link2 size={13} /> Open</button></td>
              <td><div className="row-actions"><button className="icon-btn" onClick={() => onSelect(s)}><QrCode size={16} /></button><button className="icon-btn" onClick={() => onEdit(s)}><Pencil size={16} /></button>{isAdmin && <button className="icon-btn danger" onClick={() => onDelete(s)}><Trash2 size={16} /></button>}</div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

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
  const [customMode, setCustomMode] = useState(false);
  const customLinks = Array.isArray(form.custom_links) ? form.custom_links : [];
  const addCustomLink = () => update('custom_links', [...customLinks, { label: '', url: '' }]);
  const updateCustomLink = (index: number, key: 'label' | 'url', val: string) => update('custom_links', customLinks.map((item: any, i: number) => (i === index ? { ...item, [key]: val } : item)));
  const removeCustomLink = (index: number) => update('custom_links', customLinks.filter((_: any, i: number) => i !== index));

  const currentCat = form.shop_category || 'Kirana / General Store';
  const isCustomVal = !SHOP_CATEGORIES.includes(currentCat);
  const showConsult = isConsultCategory(currentCat);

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
        update('cover_photo', canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="modal-backdrop"><div className="modal large-modal">
      <div className="modal-head"><h2>{editing ? 'Edit Shop' : 'Add Shop'}</h2><button className="icon-btn" onClick={onClose}><X /></button></div>
      <form onSubmit={onSubmit}>
        <div style={{ marginBottom: '12px', padding: '12px', borderRadius: '12px', background: '#eff6ff', border: '1.5px solid #93c5fd' }}>
          <b style={{ display: 'block', fontSize: '13px', color: '#1e3a8a', marginBottom: '6px' }}>1. किस तरह की दुकान / प्रोफेशन है? (Shop Category) *</b>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select
              value={customMode || isCustomVal ? '__custom__' : currentCat}
              onChange={(e) => {
                if (e.target.value === '__custom__') { setCustomMode(true); update('shop_category', ''); }
                else { setCustomMode(false); update('shop_category', e.target.value); }
              }}
              style={{ flex: 1, minWidth: '200px', padding: '9px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontWeight: 700 }}
            >
              {SHOP_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              <option value="__custom__">➕ अन्य (खुद नई कैटेगरी लिखें)</option>
            </select>
            {(customMode || isCustomVal) && (
              <input
                placeholder="नई कैटेगरी का नाम लिखें (जैसे: Bartan Store)"
                value={form.shop_category || ''}
                onChange={(e) => update('shop_category', e.target.value)}
                required
                style={{ flex: 1, minWidth: '180px', padding: '9px 10px', borderRadius: '8px', border: '1.5px solid #2563eb' }}
              />
            )}
          </div>

          {showConsult && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #93c5fd' }}>
              <label className="field" style={{ flex: 1, minWidth: '140px' }}>
                <span style={{ color: '#1e3a8a', fontWeight: 700 }}>सलाह की फीस (Consultation Fee ₹)</span>
                <input type="number" placeholder="जैसे: 200 या 500" value={form.consultation_fee || ''} onChange={e => update('consultation_fee', e.target.value)} />
              </label>
              <label className="field" style={{ flex: 1, minWidth: '160px' }}>
                <span style={{ color: '#1e3a8a', fontWeight: 700 }}>UPI ID (फीस पेमेंट के लिए)</span>
                <input placeholder="जैसे: mobile@ybl या name@okaxis" value={form.upi_id || ''} onChange={e => update('upi_id', e.target.value)} />
              </label>
            </div>
          )}
        </div>

        <div style={{ marginBottom: '14px', padding: '12px', borderRadius: '12px', background: '#f8fafc', border: '1px dashed #cbd5e1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ImageIcon size={18} color="#7c3aed" />
              <div><b style={{ display: 'block', fontSize: '13px' }}>Shop / Owner Photo</b><small style={{ color: '#64748b' }}>दुकान या दुकानदार की पूरी फ़ोटो चुनें</small></div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <label className="outline-btn" style={{ cursor: 'pointer', padding: '6px 12px', fontSize: '13px', margin: 0 }}>
                {form.cover_photo ? 'Change Photo' : 'Upload Photo'}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
              </label>
              {form.cover_photo && <button type="button" className="icon-btn danger" onClick={() => update('cover_photo', '')}><Trash2 size={15} /></button>}
            </div>
          </div>
          {form.cover_photo && <img src={form.cover_photo} alt="Preview" style={{ width: '100%', maxHeight: '150px', objectFit: 'contain', background: '#0f172a', borderRadius: '8px', marginTop: '10px' }} />}
        </div>

        <div className="form-grid">
          <label className="field"><span>Shop / Chamber Name *</span><input value={form.name} onChange={e => update('name', e.target.value)} required /></label>
          <label className="field"><span>Slug *</span><input value={form.slug} onChange={e => update('slug', e.target.value)} required /></label>
          <label className="field"><span>Owner / Doctor / Adv. Name</span><input value={form.owner_name} onChange={e => update('owner_name', e.target.value)} /></label>
                    <label className="field"><span>Mobile Number</span><input value={form.mobile} onChange={e => update('mobile', e.target.value)} /></label>
          {linkFields.map(([key, label]) => <label className="field" key={key}><span>{label}</span><input type="text" value={form[key] || ''} onChange={e => update(key, e.target.value)} /></label>)}
        </div>

        <div style={{ marginTop: '16px', borderTop: '1px solid #e5e7eb', paddingTop: '12px' }}>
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
      {tab === 'qr' && <div className="qr-panel"><div className="qr-frame">{qr && <img src={qr} alt="QR" />}</div><div className="url-copy"><span>{url}</span><button onClick={() => navigator.clipboard.writeText(url)}><Copy size={15} /> Copy</button></div></div>}
      {tab === 'print' && (
        <div className="print-panel">
          <div className="print-preview-wrap"><div className="stand-design" ref={printRef}>
            <div className="stand-top"><b>{shop.name}</b><span className="stand-badge">REVIEW US</span></div>
            <div className="stand-middle"><div className="stand-copy"><strong>TAP OR SCAN</strong></div><div className="stand-qr">{qr && <img src={qr} alt="QR" />}</div></div>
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
  const [clientName, setClientName] = useState('');
  const [paidDone, setPaidDone] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => { if (active) setStatus('Network slow — कृपया पेज Refresh करें'); }, 6000);
    supabase!.from('shops').select('*').eq('slug', slug).maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        clearTimeout(timer);
        if (error) setStatus('Error: ' + error.message);
        else if (!data) setStatus('Shop not found');
        else setShop(data);
      });
    return () => { active = false; clearTimeout(timer); };
  }, [slug]);

  if (!shop) return <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', padding: '20px', textAlign: 'center' }}>{status}</div>;

  const customLinks = Array.isArray(shop.custom_links) ? shop.custom_links : [];
  const allLinks: { title: string; url: string }[] = [];
  if (shop.mobile) allLinks.push({ title: 'Call Now', url: `tel:${shop.mobile}` });
  linkFields.forEach(([k, title]) => { if (shop[k]) allLinks.push({ title, url: shop[k] }); });
  customLinks.forEach((item: any) => { if (item?.url) allLinks.push({ title: item.label || 'Link', url: item.url }); });

  const consultMode = isConsultCategory(shop.shop_category) && Number(shop.consultation_fee) > 0;
  const upiLink = shop.upi_id ? `upi://pay?pa=${encodeURIComponent(shop.upi_id)}&pn=${encodeURIComponent(shop.name)}&am=${shop.consultation_fee}&cu=INR` : '';

  return (
        <div style={{ minHeight: '100vh', width: '100%', background: 'linear-gradient(160deg, #07122b 0%, #162447 55%, #0f172a 100%)', color: '#ffffff', display: 'flex', justifyContent: 'center', alignItems: 'stretch', padding: '8px', boxSizing: 'border-box', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <main style={{ width: '100%', maxWidth: '520px', margin: '0 auto', background: 'rgba(15, 23, 42, 0.96)', borderRadius: '24px', overflow: 'hidden', border: '2px solid rgba(212, 175, 55, 0.65)', boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        
        {shop.cover_photo ? (
          <div style={{ background: '#07122b', padding: '12px 12px 0', textAlign: 'center' }}>
            <img src={shop.cover_photo} alt={shop.name} style={{ width: '100%', maxHeight: '240px', objectFit: 'contain', borderRadius: '16px', display: 'block', margin: '0 auto', background: '#0b1938' }} />
          </div>
        ) : (
          <div style={{ height: '14px', background: 'linear-gradient(90deg, #d4af37, #fde68a, #d4af37)' }} />
        )}

        <div style={{ padding: '18px 20px 24px', textAlign: 'center' }}>
          {shop.shop_category && (
            <span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 800, background: 'rgba(212, 175, 55, 0.16)', border: '1px solid #d4af37', color: '#fde68a', marginBottom: '8px', letterSpacing: '0.5px' }}>
              {shop.shop_category.toUpperCase()}
            </span>
          )}

          <h1 style={{ margin: '0 0 6px', fontSize: '26px', fontWeight: 900, color: '#ffffff', lineHeight: 1.15 }}>{shop.name}</h1>

          {(shop.owner_name || shop.mobile) && (
            <div style={{ margin: '0 0 16px', fontSize: '14px', color: '#cbd5e1', fontWeight: 600 }}>
              {shop.owner_name && <span>{shop.owner_name}</span>}
              {shop.owner_name && shop.mobile && <span> • </span>}
              {shop.mobile && <a href={`tel:${shop.mobile}`} style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 700 }}>📞 {shop.mobile}</a>}
            </div>
          )}

          {consultMode && (
            <div style={{ background: 'rgba(254, 243, 199, 0.1)', border: '1.5px solid #d4af37', borderRadius: '18px', padding: '14px', marginBottom: '16px', textAlign: 'center' }}>
              <b style={{ display: 'block', fontSize: '14px', color: '#fde68a', marginBottom: '4px' }}>⚡ सलाह / अप्वाइंटमेंट के लिए तुरंत फीस पे करें</b>
              <div style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', marginBottom: '10px' }}>Consultation Fee: ₹{shop.consultation_fee}</div>
              <input placeholder="अपना नाम लिखें (आपका नाम)" value={clientName} onChange={e => setClientName(e.target.value)} style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1px solid #d4af37', background: '#0f172a', color: '#fff', marginBottom: '10px', boxSizing: 'border-box', fontSize: '13px' }} />
              {upiLink ? (
                <a href={upiLink} onClick={() => setPaidDone(true)} style={{ display: 'block', padding: '11px', borderRadius: '12px', background: 'linear-gradient(90deg, #16a34a, #22c55e)', color: '#fff', fontWeight: 800, fontSize: '14px', textDecoration: 'none', marginBottom: '8px' }}>
                  💳 Pay ₹{shop.consultation_fee} Now (UPI / GPay / PhonePe)
                              </a>
              ) : (
                <button type="button" onClick={() => setPaidDone(true)} style={{ width: '100%', padding: '11px', borderRadius: '12px', background: '#16a34a', color: '#fff', border: 'none', fontWeight: 800, fontSize: '14px', marginBottom: '8px' }}>
                  ✅ फीस जमा कन्फर्म करें (₹{shop.consultation_fee})
                </button>
              )}
              {paidDone && shop.mobile && (
                <a href={`tel:${shop.mobile}`} style={{ display: 'block', padding: '11px', borderRadius: '12px', background: '#2563eb', color: '#fff', fontWeight: 800, fontSize: '14px', textDecoration: 'none' }}>
                  📞 पेमेंट हो गया — अभी बात करें (Call Now)
                </a>
              )}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginTop: '10px' }}>
            {allLinks.map((item, idx) => {
              const b = getBrand(item.title, item.url);
              return (
                <a key={idx} href={item.url} target={item.url.startsWith('tel:') ? '_self' : '_blank'} rel="noreferrer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '15px 10px', borderRadius: '18px', background: 'rgba(255, 255, 255, 0.07)', border: '1px solid rgba(212, 175, 55, 0.3)', color: '#ffffff', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}>
                  <span style={{ width: '38px', height: '38px', borderRadius: '50%', background: b.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>{b.icon}</span>
                  <span style={{ textAlign: 'center', lineHeight: 1.2 }}>{item.title}</span>
                </a>
              );
            })}
          </div>

          <div style={{ marginTop: '22px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.12)', fontSize: '11px', letterSpacing: '1.4px', color: '#fde68a', fontWeight: 800 }}>
            • POWERED BY RAVKIRKESH •
          </div>
        </div>
      </main>
    </div>
  );
}

export function SettingsPage() { return <div className="setup-banner"><b>TapReview Pro Settings</b></div>; }
