import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { exportPdf, exportPng } from './lib/print';
import { Download, Phone, Store, Wifi, Star, MessageCircle, Instagram, IndianRupee, Youtube, Facebook, Globe, ShoppingBag } from 'lucide-react';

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
    const parts = (found.name || '').trim().split(/\s+/);
    setMainTitle(parts[0] || '');
    setSubTitle(parts.slice(1).join(' '));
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
  if (activeShop?.whatsapp_url) dynamicIcons.push({ label: 'WhatsApp', bg: '#16a34a', icon: <MessageCircle size={13} /> });
  if (activeShop?.instagram_url) dynamicIcons.push({ label: 'Instagram', bg: '#e11d48', icon: <Instagram size={13} /> });
  if (activeShop?.youtube_url) dynamicIcons.push({ label: 'YouTube', bg: '#dc2626', icon: <Youtube size={13} /> });
  if (activeShop?.facebook_url) dynamicIcons.push({ label: 'Facebook', bg: '#1d4ed8', icon: <Facebook size={13} /> });
  if (activeShop?.website_url) dynamicIcons.push({ label: 'Catalog', bg: '#7c3aed', icon: <ShoppingBag size={13} /> });
  if (mobile || activeShop?.mobile) dynamicIcons.push({ label: 'Call', bg: '#059669', icon: <Phone size={13} /> });
  const hasPay = Array.isArray(activeShop?.custom_links) && activeShop.custom_links.some((c: any) => (c.url || '').startsWith('upi:') || (c.label || '').toLowerCase().includes('pay'));
  if (hasPay) dynamicIcons.push({ label: 'UPI Pay', bg: '#0284c7', icon: <IndianRupee size={13} /> });

  const showIcons = dynamicIcons.length > 0 ? dynamicIcons : [
    { label: 'WhatsApp', bg: '#16a34a', icon: <MessageCircle size={13} /> },
    { label: 'Instagram', bg: '#e11d48', icon: <Instagram size={13} /> },
    { label: 'YouTube', bg: '#dc2626', icon: <Youtube size={13} /> },
    { label: 'Catalog', bg: '#7c3aed', icon: <Globe size={13} /> },
    { label: 'Call', bg: '#059669', icon: <Phone size={13} /> },
  ];

  return (
    <div style={{ maxWidth: '460px', margin: '0 auto' }}>
      <div style={{ background: '#fff', padding: '12px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Store size={18} color="#2563eb" />
        <select value={selectedId} onChange={(e) => fillFromShop(shops.find((s) => String(s.id) === e.target.value))} style={{ flex: 1, padding: '8px 10px', borderRadius: '8px', border: '1.5px solid #2563eb', background: '#eff6ff', fontWeight: 700, color: '#1e3a8a', fontSize: '13px' }}>
          <option value="">-- दूसरी दुकान चुनें --</option>
          {shops.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div style={{ background: '#fff', padding: '12px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div ref={cardRef} style={{ width: '100%', maxWidth: '350px', minHeight: '525px', background: '#ffffff', borderRadius: '24px', overflow: 'hidden', border: '3px solid #d4af37', boxShadow: '0 14px 32px rgba(11,25,56,0.16)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ background: 'linear-gradient(160deg, #07122b, #0f2557, #163375)', padding: '14px 12px 24px', color: '#fff', textAlign: 'center', borderBottomLeftRadius: '30px', borderBottomRightRadius: '30px', borderBottom: '3.5px solid #d4af37' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '6px' }}>
              <span style={{ border: '1px solid #d4af37', color: '#fde68a', padding: '2px 8px', borderRadius: '99px', fontSize: '8.5px', fontWeight: 800 }}>✦ SMART NFC STAND ✦</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '3px', border: '1px solid #d4af37', color: '#fde68a', padding: '2px 8px', borderRadius: '99px', fontSize: '8.5px', fontWeight: 800 }}>
                TAP NFC <Wifi size={10} style={{ transform: 'rotate(90deg)', color: '#fbbf24' }} />
              </span>
            </div>
            <h2 style={{ margin: 0, fontSize: '27px', fontWeight: 900, lineHeight: 1.08, textTransform: 'uppercase', wordBreak: 'break-word' }}>{mainTitle || 'SHOP NAME'}</h2>
            {subTitle && <div style={{ marginTop: '4px', fontSize: '12px', fontWeight: 800, color: '#fcd34d', textTransform: 'uppercase' }}>— {subTitle} —</div>}
            {(ownerName || mobile) && <div style={{ marginTop: '5px', fontSize: '10.5px', color: '#e2e8f0' }}>{ownerName ? `OWNER: ${ownerName.toUpperCase()}` : ''}{ownerName && mobile ? ' | ' : ''}{mobile ? `📞 ${mobile}` : ''}</div>}
          </div>

          <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginTop: '-15px' }}>
            <div style={{ background: 'linear-gradient(135deg, #fffbeb, #fde68a)', border: '1.5px solid #d4af37', padding: '5px 16px', borderRadius: '99px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', boxShadow: '0 4px 10px rgba(0,0,0,0.08)' }}>
              <span style={{ fontSize: '13px', fontWeight: 900, color: '#1d4ed8', letterSpacing: '0.3px' }}>Google Review</span>
            </div>

            <div style={{ display: 'flex', gap: '4px', marginBottom: '7px' }}>
              {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={17} fill="#f59e0b" color="#b45309" />)}
            </div>

            <div style={{ padding: '7px', background: '#0b1938', borderRadius: '18px', border: '2.5px solid #d4af37' }}>
              <div style={{ background: '#ffffff', padding: '7px', borderRadius: '12px' }}>
                {qrImg && <img src={qrImg} alt="QR" style={{ width: '160px', height: '160px', display: 'block' }} />}
              </div>
            </div>

            <div style={{ marginTop: '-10px', background: '#0b1938', border: '1.5px solid #d4af37', color: '#fde68a', padding: '3px 14px', borderRadius: '99px', fontSize: '9.5px', fontWeight: 800 }}>
              ✦ SCAN QR OR TAP PHONE ✦
            </div>

            <p style={{ margin: '9px 0 0', fontSize: '13px', fontWeight: 800, color: '#0b1938', lineHeight: 1.35, padding: '0 6px' }}>
              “आपका एक लाइक और रिव्यू हमें और बेहतर बनाता है”
            </p>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '10px', padding: '0 10px', marginBottom: '8px', textAlign: 'center' }}>
              {showIcons.map((ic) => (
                <div key={ic.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ width: '26px', height: '26px', borderRadius: '50%', background: ic.bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ic.icon}</span>
                  <span style={{ fontSize: '8px', fontWeight: 800, color: '#1e293b' }}>{ic.label}</span>
                </div>
              ))}
            </div>
            <div style={{ background: '#07122b', borderTop: '2.5px solid #d4af37', color: '#fde68a', padding: '7px', textAlign: 'center', fontSize: '9.5px', fontWeight: 800, letterSpacing: '1.6px' }}>
              • POWERED BY RAVKIRKESH •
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
