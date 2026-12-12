import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { exportPdf, exportPng } from './lib/print';
import { Download, Phone, Store, Wifi, Star, MessageCircle, Instagram, IndianRupee, Youtube, Facebook, ShoppingBag } from 'lucide-react';

export function CardMaker({ shops, autoShop }: { shops: any[]; autoShop?: any }) {
  const [selectedId, setSelectedId] = useState('');
  const [mainTitle, setMainTitle] = useState('');
  const [subTitle, setSubTitle] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [qrLink, setQrLink] = useState('');
  const [activeShop, setActiveShop] = useState<any>(null);
  const [qrImg, setQrImg] = useState('');
  const cardRef = useRef<HTMLDivElement>(null);

  const baseUrl = window.location.origin;

  function fillFromShop(found: any) {
    if (!found) return;
    setSelectedId(String(found.id || 'new'));
    setActiveShop(found);
    const full = (found.name || '').trim();
    const parts = full.split(/\s+/);
    if (parts.length > 1) {
      setMainTitle(parts[0]);
      setSubTitle(parts.slice(1).join(' '));
    } else {
      setMainTitle(full);
      setSubTitle(found.shop_category || '');
    }
    setOwnerName(found.owner_name || '');
    setMobile(found.mobile || '');
    setQrLink(`${baseUrl}/shop/${found.slug}`);
  }

  useEffect(() => {
    if (autoShop) fillFromShop(autoShop);
    else if (shops.length > 0 && !selectedId) fillFromShop(shops[0]);
  }, [autoShop, shops]);

  useEffect(() => {
    QRCode.toDataURL(qrLink.trim() || baseUrl, { width: 700, margin: 1, color: { dark: '#0b1938', light: '#ffffff' } })
      .then(setQrImg)
      .catch(() => {});
  }, [qrLink, baseUrl]);

  const dynamicIcons: { label: string; bg: string; icon: any }[] = [];
  if (activeShop?.whatsapp_url) dynamicIcons.push({ label: 'WhatsApp', bg: '#16a34a', icon: <MessageCircle size={15} /> });
  if (activeShop?.instagram_url) dynamicIcons.push({ label: 'Instagram', bg: '#e11d48', icon: <Instagram size={15} /> });
  if (activeShop?.youtube_url) dynamicIcons.push({ label: 'YouTube', bg: '#dc2626', icon: <Youtube size={15} /> });
  if (activeShop?.facebook_url) dynamicIcons.push({ label: 'Facebook', bg: '#1d4ed8', icon: <Facebook size={15} /> });
  if (activeShop?.website_url) dynamicIcons.push({ label: 'Catalog', bg: '#7c3aed', icon: <ShoppingBag size={15} /> });
  if (mobile || activeShop?.mobile) dynamicIcons.push({ label: 'Call', bg: '#059669', icon: <Phone size={15} /> });
  const hasPay = Array.isArray(activeShop?.custom_links) && activeShop.custom_links.some((c: any) => (c.url || '').startsWith('upi:') || (c.label || '').toLowerCase().includes('pay'));
  if (hasPay) dynamicIcons.push({ label: 'UPI Pay', bg: '#0284c7', icon: <IndianRupee size={15} /> });

  const showIcons = dynamicIcons.length > 0 ? dynamicIcons : [
    { label: 'WhatsApp', bg: '#16a34a', icon: <MessageCircle size={15} /> },
    { label: 'Instagram', bg: '#e11d48', icon: <Instagram size={15} /> },
    { label: 'YouTube', bg: '#dc2626', icon: <Youtube size={15} /> },
    { label: 'Catalog', bg: '#7c3aed', icon: <ShoppingBag size={15} /> },
    { label: 'Call', bg: '#059669', icon: <Phone size={15} /> },
  ];

  const titleSize = mainTitle.length > 14 ? '25px' : mainTitle.length > 10 ? '30px' : '36px';

  return (
    <div style={{ maxWidth: '440px', margin: '0 auto' }}>
      <div style={{ background: '#fff', padding: '10px 12px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Store size={18} color="#2563eb" />
        <select value={selectedId} onChange={(e) => fillFromShop(shops.find((s) => String(s.id) === e.target.value))} style={{ flex: 1, padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #2563eb', background: '#eff6ff', fontWeight: 700, color: '#1e3a8a', fontSize: '13px' }}>
          <option value="">-- दुकान चुनें --</option>
          {shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div style={{ background: '#fff', padding: '12px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ overflowX: 'auto', maxWidth: '100%' }}>
          <div ref={cardRef} style={{ width: '360px', height: '540px', background: '#ffffff', borderRadius: '26px', overflow: 'hidden', border: '3.5px solid #d4af37', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            <div style={{ background: 'linear-gradient(160deg, #07122b 0%, #0f2557 55%, #163375 100%)', padding: '14px 14px 20px', color: '#fff', textAlign: 'center', borderBottomLeftRadius: '28px', borderBottomRightRadius: '28px', borderBottom: '3px solid #d4af37' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '9px' }}>
                <span style={{ border: '1px solid #d4af37', background: 'rgba(212,175,55,0.14)', color: '#fde68a', padding: '3px 10px', borderRadius: '99px', fontSize: '9px', fontWeight: 800, letterSpacing: '0.6px', display: 'inline-flex', alignItems: 'center', height: '20px', boxSizing: 'border-box' }}>
                  ✦ SMART NFC STAND ✦
                </span>
                <span style={{ border: '1px solid #d4af37', background: 'rgba(212,175,55,0.14)', color: '#fde68a', padding: '3px 10px', borderRadius: '99px', fontSize: '9px', fontWeight: 800, letterSpacing: '0.6px', display: 'inline-flex', alignItems: 'center', gap: '4px', height: '20px', boxSizing: 'border-box' }}>
                  TAP NFC <Wifi size={11} style={{ transform: 'rotate(90deg)', color: '#fbbf24' }} />
                </span>
              </div>

              <h2 style={{ margin: 0, fontSize: titleSize, fontWeight: 900, lineHeight: 1.06, letterSpacing: '0.5px', textTransform: 'uppercase', color: '#ffffff' }}>
                {mainTitle || 'SHOP NAME'}
              </h2>

              {subTitle && (
                <div style={{ marginTop: '4px', fontSize: '11.5px', fontWeight: 800, color: '#fcd34d', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                  — {subTitle} —
                </div>
              )}

              {(ownerName || mobile) && (
                <div style={{ marginTop: '5px', fontSize: '11px', color: '#e2e8f0', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  {ownerName && <span>OWNER: {ownerName.toUpperCase()}</span>}
                  {ownerName && mobile && <span style={{ color: '#d4af37' }}>|</span>}
                  {mobile && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#fde68a' }}><Phone size={11} color="#fbbf24" /> {mobile}</span>}
                </div>
              )}
            </div>

            <div style={{ padding: '0 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginTop: '-12px' }}>
              <div style={{ background: '#ffffff', border: '1.5px solid #d4af37', padding: '5px 18px', borderRadius: '99px', display: 'inline-flex', alignItems: 'center', gap: '7px', marginBottom: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                <svg width="15" height="15" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span style={{ fontSize: '13px', fontWeight: 900, color: '#0b1938', letterSpacing: '0.2px' }}>Google Review</span>
              </div>

              <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={18} fill="#f59e0b" color="#b45309" />)}
              </div>

              <div style={{ padding: '6px', background: '#0b1938', borderRadius: '18px', border: '2.5px solid #d4af37' }}>
                <div style={{ background: '#ffffff', padding: '6px', borderRadius: '12px' }}>
                  {qrImg && <img src={qrImg} alt="QR" style={{ width: '156px', height: '156px', display: 'block' }} />}
                </div>
              </div>

              <div style={{ marginTop: '-10px', background: '#0b1938', border: '1.5px solid #d4af37', color: '#fde68a', padding: '3px 16px', borderRadius: '99px', fontSize: '9.5px', fontWeight: 800, letterSpacing: '0.6px' }}>
                ✦ SCAN QR OR TAP PHONE ✦
              </div>

              <p style={{ margin: '7px 0 0', fontSize: '12.5px', fontWeight: 800, color: '#0b1938', lineHeight: 1.25 }}>
                “आपका एक लाइक और रिव्यू हमें और बेहतर बनाता है”
              </p>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-evenly', alignItems: 'center', padding: '0 12px', marginBottom: '8px', textAlign: 'center' }}>
                {showIcons.map((ic) => (
                  <div key={ic.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}>
                                        <span style={{ width: '30px', height: '30px', borderRadius: '50%', background: ic.bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 8px rgba(0,0,0,0.15)' }}>{ic.icon}</span>
                    <span style={{ fontSize: '8.5px', fontWeight: 800, color: '#0f172a' }}>{ic.label}</span>
                  </div>
                ))}
              </div>
              <div style={{ background: 'linear-gradient(90deg, #07122b, #0f2557, #07122b)', borderTop: '2.5px solid #d4af37', color: '#fde68a', padding: '9px', textAlign: 'center', fontSize: '10px', fontWeight: 800, letterSpacing: '1.8px' }}>
                • POWERED BY RAVKIRKESH •
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '14px' }}>
          <button type="button" className="primary-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => cardRef.current && exportPdf(cardRef.current, `${mainTitle || 'standee'}-4x6.pdf`)}>
            <Download size={16} /> Print PDF (4×6)
          </button>
          <button type="button" className="outline-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => cardRef.current && exportPng(cardRef.current, `${mainTitle || 'standee'}-4x6.png`)}>
            <Download size={16} /> Save PNG
          </button>
        </div>
      </div>
    </div>
  );
}
