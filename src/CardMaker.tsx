import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { exportPdf, exportPng } from './lib/print';
import { Download, Phone, Sparkles, Store, Wifi, Star, MessageCircle, Instagram, IndianRupee, Youtube, ShoppingBag } from 'lucide-react';

export function CardMaker({ shops }: { shops: any[] }) {
  const [selectedId, setSelectedId] = useState('');
  const [mainTitle, setMainTitle] = useState('');
  const [subTitle, setSubTitle] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [qrLink, setQrLink] = useState('');
  const [tagline, setTagline] = useState('TAP YOUR PHONE OR SCAN QR TO REVIEW & CONNECT');
  const [qrImg, setQrImg] = useState('');
  const cardRef = useRef<HTMLDivElement>(null);

  const baseUrl = window.location.origin;

  function handleSelectShop(id: string) {
    setSelectedId(id);
    const found = shops.find((s) => String(s.id) === String(id));
    if (found) {
      const parts = (found.name || '').trim().split(/\s+/);
      setMainTitle(parts[0] || '');
      setSubTitle(parts.slice(1).join(' '));
      setOwnerName(found.owner_name || '');
      setMobile(found.mobile || '');
      setQrLink(`${baseUrl}/shop/${found.slug}`);
    }
  }

  useEffect(() => {
    QRCode.toDataURL(qrLink.trim() || baseUrl, { width: 700, margin: 1, color: { dark: '#0b1938', light: '#ffffff' } })
      .then(setQrImg)
      .catch(() => {});
  }, [qrLink, baseUrl]);

  const icons = [
    { label: 'WhatsApp', bg: '#16a34a', icon: <MessageCircle size={13} /> },
    { label: 'Instagram', bg: '#e11d48', icon: <Instagram size={13} /> },
    { label: 'YouTube', bg: '#dc2626', icon: <Youtube size={13} /> },
    { label: 'Catalog', bg: '#7c3aed', icon: <ShoppingBag size={13} /> },
    { label: 'Call', bg: '#059669', icon: <Phone size={13} /> },
    { label: 'UPI Pay', bg: '#2563eb', icon: <IndianRupee size={13} /> },
  ];

  return (
    <div>
      <div className="page-heading">
        <h1>Royal 4×6 Standee Maker<span className="blue-dot">.</span></h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', alignItems: 'start' }}>
        <div style={{ background: '#fff', padding: '18px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <b style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '15px' }}>
            <Store size={18} color="#2563eb" /> 1. दुकान चुनें (Auto Design)
          </b>

          <select value={selectedId} onChange={(e) => handleSelectShop(e.target.value)} style={{ padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #2563eb', background: '#eff6ff', fontWeight: 700, color: '#1e3a8a' }}>
            <option value="">-- लिस्ट से दुकान चुनें --</option>
            {shops.map((s) => (
              <option key={s.id} value={s.id}>{s.name} {s.mobile ? `(${s.mobile})` : ''}</option>
            ))}
          </select>

          <label className="field"><span>Main Shop Name (बड़ा नाम) *</span><input placeholder="जैसे: SHARMA" value={mainTitle} onChange={(e) => setMainTitle(e.target.value)} /></label>
          <label className="field"><span>Category / Subtitle (छोटा नाम)</span><input placeholder="जैसे: KIRANA & MEDICAL STORE" value={subTitle} onChange={(e) => setSubTitle(e.target.value)} /></label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <label className="field" style={{ flex: 1 }}><span>Owner</span><input placeholder="मालिक" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} /></label>
            <label className="field" style={{ flex: 1 }}><span>Mobile</span><input placeholder="मोबाइल" value={mobile} onChange={(e) => setMobile(e.target.value)} /></label>
          </div>
          <label className="field"><span>QR Link</span><input value={qrLink} onChange={(e) => setQrLink(e.target.value)} /></label>
          <label className="field"><span>Bottom Text</span><input value={tagline} onChange={(e) => setTagline(e.target.value)} /></label>
        </div>

        <div style={{ background: '#fff', padding: '18px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <b style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '15px' }}><Sparkles size={17} color="#d97706" /> 2. Royal 4×6 Standee</b>
            <span style={{ fontSize: '11px', background: '#fef3c7', color: '#92400e', padding: '3px 9px', borderRadius: '99px', fontWeight: 800 }}>4 × 6 INCH</span>
          </div>

          <div style={{ overflowX: 'auto', maxWidth: '100%', padding: '4px' }}>
            <div ref={cardRef} style={{ width: '380px', height: '570px', background: '#ffffff', borderRadius: '26px', overflow: 'hidden', border: '3px solid #d4af37', boxShadow: '0 16px 36px rgba(11,25,56,0.18)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box', fontFamily: 'system-ui, sans-serif' }}>
              <div style={{ background: 'linear-gradient(160deg, #07122b, #0f2557, #163375)', padding: '16px 16px 26px', color: '#fff', textAlign: 'center', borderBottomLeftRadius: '34px', borderBottomRightRadius: '34px', borderBottom: '3.5px solid #d4af37' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ border: '1px solid #d4af37', color: '#fde68a', padding: '2px 9px', borderRadius: '99px', fontSize: '9.5px', fontWeight: 800 }}>✦ SMART NFC STAND ✦</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', border: '1px solid #d4af37', color: '#fde68a', padding: '2px 9px', borderRadius: '99px', fontSize: '9.5px', fontWeight: 800 }}>
                    TAP NFC <Wifi size={11} style={{ transform: 'rotate(90deg)', color: '#fbbf24' }} />
                  </span>
                </div>
                <h2 style={{ margin: 0, fontSize: '30px', fontWeight: 900, lineHeight: 1.08, textTransform: 'uppercase' }}>{mainTitle || 'SHOP NAME'}</h2>
                {subTitle && <div style={{ marginTop: '4px', fontSize: '13px', fontWeight: 800, color: '#fcd34d', textTransform: 'uppercase' }}>— {subTitle} —</div>}
                {(ownerName || mobile) && <div style={{ marginTop: '5px', fontSize: '11px', color: '#e2e8f0' }}>{ownerName ? `OWNER: ${ownerName.toUpperCase()}` : ''}{ownerName && mobile ? ' | ' : ''}{mobile ? `📞 ${mobile}` : ''}</div>}
              </div>

              <div style={{ padding: '0 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginTop: '-16px' }}>
                <div style={{ background: 'linear-gradient(135deg, #fffbeb, #fde68a)', border: '1.5px solid #d4af37', padding: '5px 16px', borderRadius: '99px', display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '7px' }}>
                  <b style={{ fontSize: '16px', color: '#2563eb' }}>G</b>
                  <span style={{ fontSize: '11.5px', fontWeight: 900, color: '#0b1938' }}>REVIEW US ON GOOGLE</span>
                </div>

                <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                  {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={18} fill="#f59e0b" color="#b45309" />)}
                </div>

                <div style={{ padding: '8px', background: '#0b1938', borderRadius: '20px', border: '2.5px solid #d4af37' }}>
                  <div style={{ background: '#ffffff', padding: '8px', borderRadius: '13px' }}>
                    {qrImg && <img src={qrImg} alt="QR" style={{ width: '172px', height: '172px', display: 'block' }} />}
                  </div>
                </div>

                <div style={{ marginTop: '-11px', background: '#0b1938', border: '1.5px solid #d4af37', color: '#fde68a', padding: '4px 16px', borderRadius: '99px', fontSize: '10px', fontWeight: 800 }}>
                  ✦ SCAN QR OR TAP PHONE ✦
                </div>

                <p style={{ margin: '8px 0 0', fontSize: '11px', fontWeight: 800, color: '#0b1938', maxWidth: '285px' }}>{tagline}</p>
              </div>

              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px', padding: '0 10px', marginBottom: '8px', textAlign: 'center' }}>
                  {icons.map((ic) => (
                    <div key={ic.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}>
                      <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: ic.bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ic.icon}</span>
                      <span style={{ fontSize: '8px', fontWeight: 800, color: '#1e293b' }}>{ic.label}</span>
                    </div>
                  ))}
                </div>
                <div style={{ background: '#07122b', borderTop: '2.5px solid #d4af37', color: '#fde68a', padding: '8px', textAlign: 'center', fontSize: '10px', fontWeight: 800, letterSpacing: '1.8px' }}>
                  • POWERED BY RAVKIRKESH •
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '16px' }}>
            <button type="button" className="primary-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => cardRef.current && exportPdf(cardRef.current, `${mainTitle || 'standee'}-4x6.pdf`)}>
              <Download size={16} /> Print PDF (4×6)
            </button>
                        <button type="button" className="outline-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => cardRef.current && exportPng(cardRef.current, `${mainTitle || 'standee'}-4x6.png`)}>
              <Download size={16} /> Save PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
