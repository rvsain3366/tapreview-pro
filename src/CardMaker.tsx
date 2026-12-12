import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { exportPdf, exportPng } from './lib/print';
import { Download, Sparkles, Store, Wifi } from 'lucide-react';

export function CardMaker({ shops }: { shops: any[] }) {
  const [selectedId, setSelectedId] = useState('');
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [qrLink, setQrLink] = useState('');
  const [tagline, setTagline] = useState('TAP PHONE OR SCAN QR FOR GOOGLE REVIEW & LINKS');
  const [theme, setTheme] = useState<'blue' | 'dark' | 'green'>('blue');
  const [qrImg, setQrImg] = useState('');
  const cardRef = useRef<HTMLDivElement>(null);

  const baseUrl = window.location.origin;

  function handleSelectShop(id: string) {
    setSelectedId(id);
    const found = shops.find((s) => String(s.id) === String(id));
    if (found) {
      setShopName(found.name || '');
      setOwnerName(found.owner_name || '');
      setMobile(found.mobile || '');
      setQrLink(`${baseUrl}/shop/${found.slug}`);
    }
  }

  useEffect(() => {
    const target = qrLink.trim() || `${baseUrl}`;
    QRCode.toDataURL(target, { width: 600, margin: 1, color: { dark: '#0f172a', light: '#ffffff' } })
      .then(setQrImg)
      .catch(() => {});
  }, [qrLink, baseUrl]);

  const themes = {
    blue: {
      bg: 'linear-gradient(155deg, #0f172a 0%, #1e3a8a 55%, #2563eb 100%)',
      accent: '#38bdf8',
      badgeBg: '#2563eb',
    },
    dark: {
      bg: 'linear-gradient(155deg, #09090b 0%, #18181b 60%, #27272a 100%)',
      accent: '#fbbf24',
      badgeBg: '#d97706',
    },
    green: {
      bg: 'linear-gradient(155deg, #064e3b 0%, #047857 55%, #059669 100%)',
      accent: '#6ee7b7',
      badgeBg: '#059669',
    },
  };

  const t = themes[theme];

  return (
    <div>
      <div className="page-heading">
        <h1>4×6 Card Design Maker<span className="blue-dot">.</span></h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', alignItems: 'start' }}>
        <div style={{ background: '#fff', padding: '18px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <b style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '15px', color: '#0f172a' }}>
            <Store size={18} color="#2563eb" /> 1. दुकान चुनें या डिटेल डालें (Auto Design)
          </b>

          <select
            value={selectedId}
            onChange={(e) => handleSelectShop(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #2563eb', background: '#eff6ff', fontWeight: 600, color: '#1e3a8a' }}
          >
            <option value="">-- लिस्ट से दुकान चुनें (Auto Fill) --</option>
            {shops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} {s.mobile ? `(${s.mobile})` : ''}
              </option>
            ))}
          </select>

          <label className="field">
            <span>Shop Name (दुकान का नाम) *</span>
            <input placeholder="जैसे: Sharma Kirana Store" value={shopName} onChange={(e) => setShopName(e.target.value)} />
          </label>

          <div style={{ display: 'flex', gap: '10px' }}>
            <label className="field" style={{ flex: 1 }}>
              <span>Owner Name (मालिक)</span>
              <input placeholder="नाम (वैकल्पिक)" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
            </label>
            <label className="field" style={{ flex: 1 }}>
              <span>Mobile Number</span>
              <input placeholder="मोबाइल नंबर" value={mobile} onChange={(e) => setMobile(e.target.value)} />
            </label>
          </div>

          <label className="field">
            <span>QR / NFC Link (अपने आप बनता है)</span>
            <input placeholder="https://..." value={qrLink} onChange={(e) => setQrLink(e.target.value)} />
          </label>

          <label className="field">
            <span>Card Message (कार्ड पर लिखा संदेश)</span>
            <input value={tagline} onChange={(e) => setTagline(e.target.value)} />
          </label>

          <div>
            <small style={{ display: 'block', marginBottom: '6px', fontWeight: 600, color: '#475569' }}>Card Color Theme:</small>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={() => setTheme('blue')} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: theme === 'blue' ? '2px solid #2563eb' : '1px solid #cbd5e1', background: '#eff6ff', fontWeight: 700, color: '#1e3a8a' }}>Royal Blue</button>
              <button type="button" onClick={() => setTheme('dark')} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: theme === 'dark' ? '2px solid #d97706' : '1px solid #cbd5e1', background: '#18181b', fontWeight: 700, color: '#fbbf24' }}>Black Gold</button>
              <button type="button" onClick={() => setTheme('green')} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: theme === 'green' ? '2px solid #059669' : '1px solid #cbd5e1', background: '#ecfdf5', fontWeight: 700, color: '#065f46' }}>Emerald</button>
            </div>
          </div>
        </div>

        <div style={{ background: '#fff', padding: '18px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <b style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '15px', color: '#0f172a' }}>
              <Sparkles size={17} color="#2563eb" /> 2. Live 4×6 Card Preview
            </b>
            <span style={{ fontSize: '11px', background: '#dcfce7', color: '#166534', padding: '3px 8px', borderRadius: '99px', fontWeight: 700 }}>4 × 6 INCH READY</span>
          </div>

          <div style={{ overflowX: 'auto', maxWidth: '100%', padding: '4px' }}>
            <div
              ref={cardRef}
              style={{
                width: '360px',
                height: '540px',
                background: t.bg,
                borderRadius: '22px',
                padding: '24px 20px',
                color: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'center',
                textAlign: 'center',
                boxShadow: '0 20px 40px rgba(15, 23, 42, 0.25)',
                position: 'relative',
                boxSizing: 'border-box',
                fontFamily: 'system-ui, -apple-system, sans-serif',
              }}
            >
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.25)', padding: '4px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 800, letterSpacing: '1px', color: t.accent }}>
                  REVIEW & CONNECT
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 700, color: '#e2e8f0' }}>
                  <Wifi size={15} style={{ transform: 'rotate(90deg)' }} /> NFC ENABLED
                </span>
              </div>

              <div style={{ marginTop: '6px' }}>
                <h2 style={{ margin: 0, fontSize: '26px', fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.5px', color: '#ffffff', textTransform: 'uppercase' }}>
                  {shopName || 'YOUR SHOP NAME'}
                </h2>
                {(ownerName || mobile) && (
                  <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#cbd5e1', fontWeight: 600 }}>
                    {ownerName}{ownerName && mobile ? ' • ' : ''}{mobile}
                  </p>
                )}
              </div>

              <div style={{ background: '#ffffff', padding: '14px', borderRadius: '20px', boxShadow: '0 12px 28px rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {qrImg && <img src={qrImg} alt="Shop QR" style={{ width: '195px', height: '195px', display: 'block' }} />}
                <div style={{ marginTop: '8px', background: t.badgeBg, color: '#fff', padding: '4px 14px', borderRadius: '99px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.8px' }}>
                  SCAN OR TAP HERE
                </div>
              </div>

              <div>
                <div style={{ fontSize: '18px', letterSpacing: '4px', color: '#fbbf24', marginBottom: '4px' }}>★★★★★</div>
                <p style={{ margin: 0, fontSize: '12px', fontWeight: 700, lineHeight: 1.35, color: '#f8fafc', maxWidth: '290px' }}>
                  {tagline}
                </p>
              </div>

              <div style={{ width: '100%', borderTop: '1px solid rgba(255,255,255,0.16)', paddingTop: '8px', fontSize: '10px', fontWeight: 800, letterSpacing: '1.5px', color: t.accent }}>
                POWERED BY RAVKIRKESH
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '16px' }}>
            <button type="button" className="primary-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => cardRef.current && exportPdf(cardRef.current, `${shopName || 'card'}-4x6.pdf`)}>
              <Download size={16} /> Download 4×6 PDF
            </button>
            <button type="button" className="outline-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => cardRef.current && exportPng(cardRef.current, `${shopName || 'card'}-4x6.png`)}>
              <Download size={16} /> Download PNG
            </button>
                </div>
        </div>
      </div>
    </div>
  );
}
