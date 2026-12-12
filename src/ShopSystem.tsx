import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { slugify } from './lib/types';
import { Camera, Check, Copy, ExternalLink, KeyRound, LogOut, Package, Search, Store, UserPlus, AlertTriangle } from 'lucide-react';

async function compressTo10KB(file: File): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX = 260;
      let w = img.width, h = img.height;
      if (w > h && w > MAX) { h *= MAX / w; w = MAX; }
      else if (h > MAX) { w *= MAX / h; h = MAX; }
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d')?.drawImage(img, 0, 0, w, h);
      let q = 0.6;
      const attempt = () => {
        const dataUrl = canvas.toDataURL('image/webp', q);
        const sizeKB = Math.round((dataUrl.length * 3) / 4 / 1024);
        if (sizeKB <= 10 || q <= 0.15) resolve(dataUrl);
        else { q -= 0.1; attempt(); }
      };
      attempt();
    };
  });
}

export function AdminShopkeeperManager() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');

  useEffect(() => { loadAccounts(); }, []);

  async function loadAccounts() {
    if (!supabase) return;
    const { data } = await supabase.from('shop_accounts').select('*').order('created_at', { ascending: false });
    setAccounts(data || []);
  }

  async function createShopkeeper(e: any) {
    e.preventDefault();
    if (!shopName || !email || password.length < 6) { alert('दुकान का नाम, सही ईमेल और कम से कम 6 अक्षरों का पासवर्ड डालें'); return; }
    setBusy(true);
    try {
      const url = (import.meta as any).env.VITE_SUPABASE_URL;
      const key = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;
      const tempClient = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
      const cleanEmail = email.trim().toLowerCase();
      const { data: authData, error: authErr } = await tempClient.auth.signUp({ email: cleanEmail, password });
      if (authErr) throw authErr;
      if (authData?.user) {
        const slug = slugify(shopName) + '-' + Math.floor(100 + Math.random() * 900);
        const { error: dbErr } = await supabase!.from('shop_accounts').insert({
          owner_user_id: authData.user.id,
          shop_name: shopName.trim(),
          shop_slug: slug,
          owner_email: cleanEmail
        });
        if (dbErr) throw dbErr;
        alert('दुकानदार अकाउंट बन गया!');
        setShopName(''); setEmail(''); setPassword('');
        loadAccounts();
      }
    } catch (err: any) {
      alert(err?.message || 'Error');
    }
    setBusy(false);
  }

  function copyLink(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(''), 2000);
  }

  async function resetShopkeeperPass(acc: any) {
    const newPass = prompt(`${acc.shop_name} का नया पासवर्ड डालें (कम से कम 6 अक्षर):`);
    if (!newPass || newPass.length < 6) { alert('कम से कम 6 अक्षरों का पासवर्ड डालें'); return; }
    const { error } = await supabase!.rpc('admin_reset_shopkeeper_password', { target_user_id: acc.owner_user_id, new_password: newPass });
    if (error) alert(error.message);
    else alert('✅ नया पासवर्ड सेव हो गया: ' + newPass);
  }

  const baseUrl = window.location.origin;

  return (
    <div>
      <div className="page-heading"><h1>Shopkeeper Stock & Catalog<span className="blue-dot">.</span></h1></div>
      <div style={{ background: '#fff', padding: '16px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
        <b style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px', fontSize: '15px' }}><UserPlus size={17} /> नया दुकानदार अकाउंट बनाएं (Email & Password)</b>
        <form onSubmit={createShopkeeper} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input placeholder="Shop Name (e.g. Sharma Kirana)" value={shopName} onChange={e => setShopName(e.target.value)} required style={{ flex: 1, minWidth: '180px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <input type="email" placeholder="Shopkeeper Email" value={email} onChange={e => setEmail(e.target.value)} required style={{ flex: 1, minWidth: '180px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <input type="text" placeholder="Password (min 6 chars)" value={password} onChange={e => setPassword(e.target.value)} required style={{ flex: 1, minWidth: '150px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <button className="primary-btn" disabled={busy}>{busy ? 'Creating...' : 'Create Account'}</button>
        </form>
        <small style={{ display: 'block', marginTop: '8px', color: '#64748b' }}>दुकानदार लॉगिन लिंक: <b>{baseUrl}</b> (इसी वेबसाइट पर अपनी Email/Password से लॉगिन करें)</small>
      </div>

      <div className="table-card">
        <table>
          <thead><tr><th>SHOP & EMAIL</th><th>CATALOG & PASSWORD</th></tr></thead>
          <tbody>
            {accounts.map(acc => {
              const catUrl = `${baseUrl}/catalog/${acc.shop_slug}`;
              return (
                <tr key={acc.id}>
                  <td>
                    <b>{acc.shop_name}</b>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{acc.owner_email}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <a href={catUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '4px 8px', border: '1px solid #bfdbfe', borderRadius: '6px' }}>Open <ExternalLink size={12} /></a>
                      <button className="outline-btn" onClick={() => copyLink(catUrl)} style={{ padding: '4px 8px', fontSize: '12px' }}>
                        {copied === catUrl ? <Check size={12} /> : <Copy size={12} />} Copy
                      </button>
                      <button className="outline-btn" onClick={() => resetShopkeeperPass(acc)} style={{ padding: '4px 8px', fontSize: '12px', color: '#dc2626', borderColor: '#fca5a5', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <KeyRound size={12} /> Pass
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ShopkeeperApp({ session, onLogout }: { session: any; onLogout: () => void }) {
  const [shop, setShop] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [tab, setTab] = useState<'stock' | 'add' | 'ledger'>('stock');
  const [loading, setLoading] = useState(true);

  const [pName, setPName] = useState('');
  const [imgData, setImgData] = useState('');
  const [mrp, setMrp] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [qty, setQty] = useState('');
  const [buyRate, setBuyRate] = useState('');
  const [supplier, setSupplier] = useState('');
  const [mfd, setMfd] = useState('');
  const [exp, setExp] = useState('');
  const [paidAmt, setPaidAmt] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadShopData(); }, [session]);

  async function loadShopData() {
    if (!supabase || !session?.user) return;
    const { data: sData } = await supabase.from('shop_accounts').select('*').eq('owner_user_id', session.user.id).single();
    setShop(sData);
    if (sData) {
      const { data: pData } = await supabase.from('shop_products').select('*').eq('shop_owner_id', session.user.id).order('created_at', { ascending: false });
      setProducts(pData || []);
      const { data: purData } = await supabase.from('stock_purchases').select('*').eq('shop_owner_id', session.user.id).order('purchase_date', { ascending: false });
      setPurchases(purData || []);
    }
    setLoading(false);
  }

  async function handleCamera(e: any) {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressTo10KB(file);
    setImgData(compressed);
  }

  async function saveNewStock(e: any) {
    e.preventDefault();
    if (!shop || !pName) return;
    setSaving(true);
    const qNum = Number(qty || 0);
    const bRate = Number(buyRate || 0);
    const total = qNum * bRate;
    const paid = Number(paidAmt || 0);
    const pending = Math.max(0, total - paid);

    const { data: prod, error: pErr } = await supabase!.from('shop_products').insert({
      shop_owner_id: session.user.id,
      shop_slug: shop.shop_slug,
      product_name: pName.trim(),
      image_url: imgData,
      mrp: Number(mrp || sellPrice || 0),
      selling_price: Number(sellPrice || 0),
      current_stock: qNum,
      is_active: true
    }).select().single();

    if (!pErr && prod) {
      await supabase!.from('stock_purchases').insert({
        shop_owner_id: session.user.id,
        product_id: prod.id,
        supplier_name: supplier.trim() || 'Direct / Cash',
        mfd_date: mfd || null,
        exp_date: exp || null,
        quantity_added: qNum,
        purchase_rate: bRate,
        total_amount: total,
        paid_amount: paid,
                pending_amount: pending
      });
      
              setPName(''); setImgData(''); setMrp(''); setSellPrice(''); setQty(''); setBuyRate(''); setSupplier(''); setMfd(''); setExp(''); setPaidAmt('');
      alert('सामान और स्टॉक जुड़ गया!');
      setTab('stock');
      loadShopData();
    } else {
      alert(pErr?.message || 'Error');
    }
    setSaving(false);
  }

  async function updateStockQty(prod: any, newQty: number) {
    const safeQty = Math.max(0, newQty);
    await supabase!.from('shop_products').update({ current_stock: safeQty }).eq('id', prod.id);
    loadShopData();
  }

  async function updatePrice(prod: any) {
    const newRate = prompt(`${prod.product_name} का नया ग्राहक रेट डालें (MRP: ₹${prod.mrp}):`, prod.selling_price);
    if (newRate === null || isNaN(Number(newRate))) return;
    await supabase!.from('shop_products').update({ selling_price: Number(newRate) }).eq('id', prod.id);
    loadShopData();
  }

  async function clearPending(pur: any) {
    const payMore = prompt(`कुल बकाया: ₹${pur.pending_amount} — अभी कितनी रकम दी?`, pur.pending_amount);
    if (payMore === null || isNaN(Number(payMore))) return;
    const newPaid = Number(pur.paid_amount) + Number(payMore);
    const newPending = Math.max(0, Number(pur.total_amount) - newPaid);
    await supabase!.from('stock_purchases').update({ paid_amount: newPaid, pending_amount: newPending }).eq('id', pur.id);
    loadShopData();
  }

  if (loading) return <div className="center-screen"><div className="spinner" /></div>;
  if (!shop) return <div style={{ padding: '30px', textAlign: 'center' }}>इस ईमेल से कोई दुकान जुड़ी नहीं है। <button onClick={onLogout}>Logout</button></div>;

  const totalPending = purchases.reduce((sum, p) => sum + Number(p.pending_amount || 0), 0);
  const catalogUrl = `${window.location.origin}/catalog/${shop.shop_slug}`;

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto', padding: '14px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: '#fff', padding: '14px', borderRadius: '14px', marginBottom: '12px' }}>
        <div>
          <b style={{ fontSize: '17px' }}>{shop.shop_name}</b>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>बकाया उधार: <b style={{ color: '#f87171' }}>₹{totalPending}</b> | आइटम: {products.length}</div>
        </div>
        <button onClick={onLogout} style={{ background: '#1e293b', color: '#fff', border: 'none', padding: '8px 10px', borderRadius: '8px', cursor: 'pointer' }}><LogOut size={16} /></button>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <button onClick={() => setTab('stock')} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', fontWeight: 'bold', background: tab === 'stock' ? '#2563eb' : '#e2e8f0', color: tab === 'stock' ? '#fff' : '#1e293b' }}>📦 स्टॉक ({products.length})</button>
        <button onClick={() => setTab('add')} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', fontWeight: 'bold', background: tab === 'add' ? '#16a34a' : '#e2e8f0', color: tab === 'add' ? '#fff' : '#1e293b' }}>➕ नया माल</button>
        <button onClick={() => setTab('ledger')} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', fontWeight: 'bold', background: tab === 'ledger' ? '#dc2626' : '#e2e8f0', color: tab === 'ledger' ? '#fff' : '#1e293b' }}>📒 उधार / EXP</button>
      </div>

      {tab === 'add' && (
        <form onSubmit={saveNewStock} style={{ background: '#fff', padding: '16px', borderRadius: '14px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label style={{ background: '#eff6ff', border: '2px dashed #3b82f6', padding: '14px', borderRadius: '10px', textAlign: 'center', color: '#1d4ed8', fontWeight: 'bold', cursor: 'pointer' }}>
            <Camera size={22} style={{ display: 'inline', marginRight: '6px' }} />
            {imgData ? '✅ फ़ोटो तैयार (10KB) - बदलने के लिए दबाएं' : '📸 सीधा कैमरा खोलकर फ़ोटो खींचें (10KB)'}
            <input type="file" accept="image/*" capture="environment" onChange={handleCamera} style={{ display: 'none' }} />
          </label>
          {imgData && <img src={imgData} alt="preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', margin: '0 auto' }} />}
          <input placeholder="सामान का नाम (Product Name) *" value={pName} onChange={e => setPName(e.target.value)} required style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <input type="number" placeholder="पैकेट MRP (₹) *" value={mrp} onChange={e => setMrp(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            <input type="number" placeholder="ग्राहक रेट (₹) *" value={sellPrice} onChange={e => setSellPrice(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input type="number" placeholder="कितने पीस आए (Qty) *" value={qty} onChange={e => setQty(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            <input type="number" placeholder="किस रेट आया (खरीद ₹)" value={buyRate} onChange={e => setBuyRate(e.target.value)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          </div>
          <input placeholder="कहाँ से लिया (Supplier / पार्टी का नाम)" value={supplier} onChange={e => setSupplier(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ flex: 1 }}><small>MFD Date:</small><input type="date" value={mfd} onChange={e => setMfd(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} /></div>
            <div style={{ flex: 1 }}><small>EXP Date:</small><input type="date" value={exp} onChange={e => setExp(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} /></div>
          </div>
          <input type="number" placeholder="सप्लायर को कितनी रकम दी (Paid ₹)" value={paidAmt} onChange={e => setPaidAmt(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <button className="primary-btn" disabled={saving} style={{ padding: '12px', fontSize: '15px' }}>{saving ? 'Saving...' : '✅ स्टॉक और कैटलॉग में सेव करें'}</button>
        </form>
      )}

      {tab === 'stock' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>ग्राहक कैटलॉग लिंक:</span>
            <a href={catalogUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontWeight: 'bold' }}>कैटलॉग देखें ↗</a>
          </div>
          {products.map(p => {
            const lastPur = purchases.find(x => x.product_id === p.id);
            const daysAgo = lastPur ? Math.floor((Date.now() - new Date(lastPur.purchase_date).getTime()) / 86400000) : 0;
            return (
              <div key={p.id} style={{ background: '#fff', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', gap: '12px', alignItems: 'center' }}>
                {p.image_url ? <img src={p.image_url} alt="" style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} /> : <div style={{ width: '60px', height: '60px', background: '#f1f5f9', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Package size={24} color="#94a3b8" /></div>}
                <div style={{ flex: 1 }}>
                  <b style={{ fontSize: '15px' }}>{p.product_name}</b>
                  <div style={{ fontSize: '13px', color: '#475569' }}>MRP: ₹{p.mrp} | ग्राहक रेट: <b style={{ color: '#16a34a' }}>₹{p.selling_price}</b> <button onClick={() => updatePrice(p)} style={{ fontSize: '11px', marginLeft: '6px', padding: '2px 6px', borderRadius: '4px', border: '1px solid #cbd5e1' }}>रेट बदलें</button></div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>बचा स्टॉक: <b style={{ color: p.current_stock > 0 ? '#0f172a' : '#dc2626' }}>{p.current_stock} पीस</b> • {daysAgo} दिन पहले आया</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <button onClick={() => updateStockQty(p, p.current_stock - 1)} style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 'bold' }}>-1 बिका</button>
                  <button onClick={() => updateStockQty(p, 0)} style={{ padding: '4px 8px', borderRadius: '6px', border: 'none', background: '#fee2e2', color: '#dc2626', fontSize: '11px', fontWeight: 'bold' }}>Out of Stock</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'ledger' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {purchases.map(pur => {
            const prod = products.find(x => x.id === pur.product_id);
            const isExpiring = pur.exp_date && (new Date(pur.exp_date).getTime() - Date.now()) < 30 * 86400000;
            return (
              <div key={pur.id} style={{ background: '#fff', padding: '12px', borderRadius: '12px', border: isExpiring ? '1.5px solid #ef4444' : '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <b>{prod?.product_name || 'Item'} ({pur.quantity_added} पीस)</b>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>{pur.purchase_date}</span>
                </div>
                <div style={{ fontSize: '13px', marginTop: '4px' }}>पार्टी: <b>{pur.supplier_name}</b> | खरीद रेट: ₹{pur.purchase_rate}</div>
                {(pur.mfd_date || pur.exp_date) && (
                  <div style={{ fontSize: '12px', marginTop: '4px', color: isExpiring ? '#dc2626' : '#475569', fontWeight: isExpiring ? 'bold' : 'normal' }}>
                    {isExpiring && <AlertTriangle size={12} style={{ display: 'inline' }} />} MFD: {pur.mfd_date || '-'} | EXP: {pur.exp_date || '-'}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0', fontSize: '13px' }}>
                  <span>कुल: ₹{pur.total_amount} | दिया: ₹{pur.paid_amount} | <b style={{ color: pur.pending_amount > 0 ? '#dc2626' : '#16a34a' }}>बकाया: ₹{pur.pending_amount}</b></span>
                  {pur.pending_amount > 0 && <button onClick={() => clearPending(pur)} style={{ padding: '4px 10px', borderRadius: '6px', background: '#16a34a', color: '#fff', border: 'none', fontSize: '12px' }}>जमा करें</button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PublicCatalogPage({ slug }: { slug: string }) {
  const [shop, setShop] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!supabase) return;
      const { data: s } = await supabase.from('shop_accounts').select('*').eq('shop_slug', slug).single();
      setShop(s);
      const { data: p } = await supabase.from('shop_products').select('*').eq('shop_slug', slug).eq('is_active', true).order('created_at', { ascending: false });
      setProducts(p || []);
      setLoading(false);
    }
    load();
  }, [slug]);

  if (loading) return <div className="center-screen"><div className="spinner" /></div>;
  if (!shop) return <div style={{ padding: '40px', textAlign: 'center' }}><h3>यह कैटलॉग उपलब्ध नहीं है।</h3></div>;

  const list = products.filter(p => p.product_name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '14px', fontFamily: 'sans-serif', background: '#f8fafc', minHeight: '100vh' }}>
      <div style={{ background: '#0f172a', color: '#fff', padding: '18px', borderRadius: '16px', textAlign: 'center', marginBottom: '14px' }}>
        <Store size={28} style={{ margin: '0 auto 6px', color: '#38bdf8' }} />
        <h2 style={{ margin: 0, fontSize: '20px' }}>{shop.shop_name}</h2>
        <small style={{ color: '#94a3b8' }}>डिजिटल रेट लिस्ट और स्टॉक स्थिति</small>
      </div>

      <div style={{ position: 'relative', marginBottom: '14px' }}>
        <Search size={17} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
        <input placeholder="सामान का नाम खोजें..." value={q} onChange={e => setQ(e.target.value)} style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        {list.map(p => {
          const inStock = Number(p.current_stock) > 0;
          const hasDiscount = Number(p.mrp) > Number(p.selling_price);
          return (
            <div key={p.id} style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {p.image_url ? <img src={p.image_url} alt={p.product_name} style={{ width: '100%', height: '130px', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '130px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Package size={32} color="#94a3b8" /></div>}
              <div style={{ padding: '10px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <b style={{ fontSize: '14px', color: '#0f172a', marginBottom: '6px' }}>{p.product_name}</b>
                <div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '6px' }}>
                    <b style={{ fontSize: '16px', color: '#16a34a' }}>₹{p.selling_price}</b>
                    {hasDiscount && <small style={{ textDecoration: 'line-through', color: '#94a3b8' }}>₹{p.mrp}</small>}
                  </div>
                  <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', background: inStock ? '#dcfce7' : '#fee2e2', color: inStock ? '#166534' : '#991b1b' }}>
                    {inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
              }

      });
    
