import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { supabase } from './lib/supabase';
import { exportPdf, exportPng } from './lib/print';
import { Check, ChevronRight, Copy, Download, ExternalLink, Link2, Pencil, QrCode, ShieldCheck, Store, Trash2, X } from 'lucide-react';

const baseUrl = () => window.location.origin;
const linkFields = [['google_review_url', 'Google Review'], ['whatsapp_url', 'WhatsApp'], ['instagram_url', 'Instagram'], ['facebook_url', 'Facebook'], ['youtube_url', 'YouTube'], ['website_url', 'Website']] as const;

export function NavItem({ icon, label, active, onClick }: any) { return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>{icon}<span>{label}</span>{active && <i />}</button>; }
export function Stat({ icon, label, value, note, green }: any) { return <div className="stat-card"><div className={`stat-icon ${green ? 'green' : ''}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>; }
export function ShopTable({ shops, onEdit, onDelete, onSelect, isAdmin }: any) { return <div className="table-card"><table><thead><tr><th>SHOP</th><th>MOBILE</th>{isAdmin && <th>BY</th>}<th>PAGE</th><th className="right">ACT</th></tr></thead><tbody>{shops.map((s: any) => <tr key={s.id}><td><b>{s.name}</b><br /><small>/{s.slug}</small></td><td>{s.mobile || '—'}</td>{isAdmin && <td><small>{s.created_by_email || 'Admin'}</small></td>}<td><button className="url-chip" onClick={() => onSelect(s)}><Link2 size={13} /> Open</button></td><td><div className="row-actions"><button className="icon-btn" onClick={() => onSelect(s)}><QrCode size={16} /></button><button className="icon-btn" onClick={() => onEdit(s)}><Pencil size={16} /></button>{isAdmin && <button className="icon-btn danger" onClick={() => onDelete(s)}><Trash2 size={16} /></button>}</div></td></tr>)}</tbody></table></div>; }export function Login({
  email, setEmail, password, setPassword, onSubmit, error
}: any) {
  return (
    <div className="login-screen">
      <div className="login-side" style={{ margin: 'auto' }}>
        <div className="login-box">
          <div className="login-lock"><ShieldCheck /></div>
          <h2>TapReview Pro</h2>
          <form onSubmit={onSubmit}>
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
            <button className="primary-btn login-submit">
              Sign in <ChevronRight size={17} />
            </button>
          </form>
          {error && <div className="error-box">{error}</div>}
        </div>
      </div>
    </div>
  );
}

export function ShopModal({
  form, update, onClose, onSubmit, busy, editing
}: any) {
  return (
    <div className="modal-backdrop">
      <div className="modal large-modal">
        <div className="modal-head">
          <h2>{editing ? 'Edit Shop' : 'Add Shop'}</h2>
          <button className="icon-btn" onClick={onClose}>
            <X />
          </button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <label className="field">
              <span>Shop Name *</span>
              <input
                value={form.name}
                onChange={e => update('name', e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Slug *</span>
              <input
                value={form.slug}
                onChange={e => update('slug', e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Owner</span>
              <input
                value={form.owner_name}
                onChange={e => update('owner_name', e.target.value)}
              />
            </label>
            <label className="field">
              <span>Mobile</span>
              <input
                value={form.mobile}
                onChange={e => update('mobile', e.target.value)}
              />
            </label>
            {linkFields.map(([key, label]) => (
              <label className="field" key={key}>
                <span>{label}</span>
                <input
                  type="url"
                  value={form[key]}
                  onChange={e => update(key, e.target.value)}
                />
              </label>
            ))}
          </div>
          <div className="modal-actions">
            <button
              type="button"
              className="outline-btn"
              onClick={onClose}
            >
              Cancel
            </button>
            <button className="primary-btn" disabled={busy}>
              {busy ? 'Saving...' : 'Save Shop'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ShopDetail({ shop, onClose }: any) {
  const [qr, setQr] = useState('');
  const [tab, setTab] = useState('qr');
  const printRef = useRef<HTMLDivElement>(null);
  const url = `${baseUrl()}/shop/${shop.slug}`;

  useEffect(() => {
    QRCode.toDataURL(url, { width: 700, margin: 2 }).then(setQr);
  }, [url]);

  return (
    <div className="modal-backdrop">
      <div className="modal detail-modal">
        <div className="modal-head">
          <h2>{shop.name}</h2>
          <button className="icon-btn" onClick={onClose}>
            <X />
          </button>
        </div>
        <div className="detail-tabs">
          <button
            className={tab === 'qr' ? 'selected' : ''}
            onClick={() => setTab('qr')}
          >
            QR Code
          </button>
          <button
            className={tab === 'print' ? 'selected' : ''}
            onClick={() => setTab('print')}
          >
            Print 8x6
          </button>
        </div>
        {tab === 'qr' && (
          <div className="qr-panel">
            <div className="qr-frame">
              {qr && <img src={qr} />}
            </div>
            <div className="url-copy">
              <span>{url}</span>
              <button
                onClick={() => navigator.clipboard.writeText(url)}
              >
                <Copy size={15} /> Copy
              </button>
            </div>
          </div>
        )}
        {tab === 'print' && (
          <div className="print-panel">
            <div className="print-preview-wrap">
              <div className="stand-design" ref={printRef}>
                <div className="stand-top">
                  <b>{shop.name}</b>
                  <span className="stand-badge">REVIEW US</span>
                </div>
                <div className="stand-middle">
                  <div className="stand-copy">
                    <strong>TAP OR SCAN</strong>
                  </div>
                  <div className="stand-qr">
                    {qr && <img src={qr} />}
                  </div>
                </div>
                <div className="stand-footer">
                  POWERED BY RAVKIRKESH
                </div>
              </div>
            </div>
            <div className="print-actions">
              <button
                className="primary-btn"
                onClick={() =>
                  printRef.current &&
                  exportPdf(printRef.current, `${shop.slug}.pdf`)
                }
              >
                <Download size={16} /> PDF
              </button>
              <button
                className="outline-btn"
                onClick={() =>
                  printRef.current &&
                  exportPng(printRef.current, `${shop.slug}.png`)
                }
              >
                <Download size={16} /> PNG
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function PublicPage({ slug }: any) {
  const [shop, setShop] = useState<any>(null);
  useEffect(() => {
    supabase!
      .from('shops')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data }) => setShop(data));
  }, [slug]);

  if (!shop) return <div className="public-loading">Loading...</div>;
  return (
    <div className="public-page">
      <main className="public-card">
        <h1>{shop.name}</h1>
        <div className="public-links">
          {linkFields.map(([k, title]) =>
            shop[k] ? (
              <a key={k} href={shop[k]} target="_blank">
                <b>{title}</b>
                <ExternalLink size={16} />
              </a>
            ) : null
          )}
        </div>
      </main>
    </div>
  );
}

export function SettingsPage() {
  return (
    <div className="setup-banner">
      <b>TapReview Pro Settings</b>
    </div>
  );
}
