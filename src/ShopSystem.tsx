// @ts-nocheck
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { slugify, SHOP_CATEGORIES } from './lib/types';
import { isConsultCategory } from './Modals';
 import { Camera, Check, Copy, ExternalLink, KeyRound, LogOut, Search, Store, UserPlus, AlertTriangle, TrendingUp, Lock, ShoppingCart, Scale, Calendar, FolderOpen, FileText } from 'lucide-react';
import VehicleManager from './VehicleManager';
import AdvocateCitations from './AdvocateCitations';
import LegalDraftGenerator from './LegalDraftGenerator';
import IndiaPostTracker from './IndiaPostTracker';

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

async function compressTo120KB(file: File): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX = 1100;
      let w = img.width, h = img.height;
      if (w > h && w > MAX) { h *= MAX / w; w = MAX; }
      else if (h > MAX) { w *= MAX / h; h = MAX; }
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d')?.drawImage(img, 0, 0, w, h);
      let q = 0.82;
      const attempt = () => {
        const dataUrl = canvas.toDataURL('image/jpeg', q);
        const sizeKB = Math.round((dataUrl.length * 3) / 4 / 1024);
        if (sizeKB <= 120 || q <= 0.25) resolve(dataUrl);
        else { q -= 0.08; attempt(); }
      };
      attempt();
    };
  });
}


function getDefaultSizes(cat?: string): string[] {
  const c = (cat || '').toLowerCase();
  if (c.includes('shoe') || c.includes('footwear')) return ['5', '6', '7', '8', '9', '10', '11'];
  if (c.includes('general') || c.includes('cosmetic')) return ['50 ML', '100 ML', '200 ML', '500 ML', 'PC', 'Size S', 'Size M', 'Size L', 'Size XL', '32', '34', '36'];
  if (c.includes('kapde') || c.includes('garment') || c.includes('saree')) return ['Free Size', 'S', 'M', 'L', 'XL', 'XXL', '32', '34', '36'];
  if (c.includes('kirana') || c.includes('sweet') || c.includes('fruit') || c.includes('confectionery')) return ['100 GM', '250 GM', '500 GM', '1 KG', '5 KG', 'Packet', 'PC'];
  if (c.includes('paint') || c.includes('tile')) return ['1 Litre', '4 Litre', '10 Litre', '20 Litre', 'Box', 'Sq.Ft'];
  if (c.includes('burger') || c.includes('momos') || c.includes('samosa') || c.includes('dhaba') || c.includes('hotel')) return ['Half Plate', 'Full Plate', 'Regular', 'Large', 'Piece'];
  if (c.includes('salon') || c.includes('parlour')) return ['Basic', 'Premium', 'Package'];
  return ['Standard', 'Small', 'Medium', 'Large', 'Box', 'Piece'];
}

function smartDetectUnit(name: string, cat?: string): string {
  const n = name.toLowerCase();
  if (n.includes('cream') || n.includes('oil') || n.includes('shampoo') || n.includes('lotion') || n.includes('facewash') || n.includes('ml')) return '100 ML';
  if (n.includes('bra') || n.includes('panty') || n.includes('under') || n.includes('shirt') || n.includes('size')) return 'Size M (32/34)';
  if (n.includes('masala') || n.includes('tea') || n.includes('chai') || n.includes('gm')) return '250 GM';
  if (n.includes('aata') || n.includes('atta') || n.includes('sugar') || n.includes('chini') || n.includes('dal') || n.includes('rice') || n.includes('chawal') || n.includes('kg')) return '1 KG';
  const c = (cat || '').toLowerCase();
  if (c.includes('general')) return 'PC';
  if (c.includes('kirana')) return '1 KG';
  return '';
}

function SupportBanner() {
  return (
    <div style={{ background: '#1e3a8a', color: '#fff', fontSize: '11px', padding: '7px 12px', borderRadius: '10px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px' }}>
      <span>🛠️ किसी भी समस्या या मदद के लिए संपर्क करें:</span>
      <span><b>Mail:</b> rvsaini35184@gmail.com | <b>Call:</b> 9467235184, 8708463650</span>
    </div>
  );
}

export function AdminShopkeeperManager() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [shopName, setShopName] = useState('');
  const [shopCat, setShopCat] = useState('Kirana Store (किराना)');
  const [customCat, setCustomCat] = useState('');
  const [upiId, setUpiId] = useState('');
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
    const finalCat = shopCat === '__custom__' ? customCat.trim() : shopCat;
    if (!shopName || !finalCat || !email || password.length < 6) { alert('दुकान का नाम, कैटेगरी, सही ईमेल और कम से कम 6 अक्षरों का पासवर्ड डालें'); return; }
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
          shop_category: finalCat,
          upi_id: upiId.trim(),
          owner_email: cleanEmail
        });
        if (dbErr) throw dbErr;
        alert('दुकानदार / प्रोफेशनल अकाउंट और UPI सेट हो गया!');
        setShopName(''); setCustomCat(''); setUpiId(''); setEmail(''); setPassword('');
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

  async function updateShopUpi(acc: any) {
    const newUpi = prompt(`${acc.shop_name} की UPI ID डालें (जैसे: mobile@ybl):`, acc.upi_id || '');
    if (newUpi === null) return;
    await supabase!.from('shop_accounts').update({ upi_id: newUpi.trim() }).eq('id', acc.id);
    alert('✅ UPI ID अपडेट हो गई!');
    loadAccounts();
  }

  const baseUrl = window.location.origin;

  return (
    <div>
      <SupportBanner />
      <div className="page-heading"><h1>Shopkeeper Stock & Catalog<span className="blue-dot">.</span></h1></div>
      <div style={{ background: '#fff', padding: '16px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
        <b style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px', fontSize: '15px' }}><UserPlus size={17} /> नया दुकानदार / Advocate / Doctor अकाउंट बनाएं</b>
        <form onSubmit={createShopkeeper} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input placeholder="Shop / Chamber Name *" value={shopName} onChange={e => setShopName(e.target.value)} required style={{ flex: 1, minWidth: '170px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <select value={shopCat} onChange={e => setShopCat(e.target.value)} style={{ flex: 1, minWidth: '180px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 600 }}>
            {SHOP_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            <option value="__custom__">➕ अन्य (नई कैटेगरी लिखें)</option>
          </select>
          {shopCat === '__custom__' && (
            <input placeholder="नई कैटेगरी लिखें..." value={customCat} onChange={e => setCustomCat(e.target.value)} required style={{ flex: 1, minWidth: '160px', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #2563eb' }} />
          )}
          <input placeholder="दुकानदार UPI ID (जैसे: 9876543210@ybl)" value={upiId} onChange={e => setUpiId(e.target.value)} style={{ flex: 1, minWidth: '180px', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #16a34a' }} />
          <input type="email" placeholder="Login Email *" value={email} onChange={e => setEmail(e.target.value)} required style={{ flex: 1, minWidth: '170px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <input type="text" placeholder="Password (min 6 chars) *" value={password} onChange={e => setPassword(e.target.value)} required style={{ flex: 1, minWidth: '150px', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <button className="primary-btn" disabled={busy}>{busy ? 'Creating...' : 'Create Account'}</button>
        </form>
        <small style={{ display: 'block', marginTop: '8px', color: '#64748b' }}>लॉगिन लिंक: <b>{baseUrl}</b> (दुकानदार और उसके सभी लड़के इसी Email/Password से अपने फोन में लॉगिन कर सकते हैं)</small>
      </div>

      <div className="table-card">
        <table>
          <thead><tr><th>SHOP & CATEGORY</th><th>UPI & CATALOG</th></tr></thead>
          <tbody>
            {accounts.map(acc => {
              const catUrl = `${baseUrl}/catalog/${acc.shop_slug}`;
              return (
                <tr key={acc.id}>
                  <td>
                    <b>{acc.shop_name}</b>
                                        {acc.shop_category && <span style={{ display: 'inline-block', marginLeft: '6px', padding: '2px 7px', borderRadius: '99px', fontSize: '10px', fontWeight: 700, background: '#eff6ff', color: '#1d4ed8' }}>{acc.shop_category}</span>}
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{acc.owner_email} | UPI: <b>{acc.upi_id || 'Not Set'}</b></div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <a href={catUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '4px 8px', border: '1px solid #bfdbfe', borderRadius: '6px' }}>Open <ExternalLink size={12} /></a>
                      <button className="outline-btn" onClick={() => copyLink(catUrl)} style={{ padding: '4px 8px', fontSize: '12px' }}>
                        {copied === catUrl ? <Check size={12} /> : <Copy size={12} />} Copy
                      </button>
                      <button className="outline-btn" onClick={() => updateShopUpi(acc)} style={{ padding: '4px 8px', fontSize: '12px', color: '#16a34a', borderColor: '#86efac' }}>
                        UPI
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
  const [sales, setSales] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
 
  const [tab, setTab] = useState<'stock' | 'add' | 'bill' | 'sales' | 'ledger' | 'vehicle'>('stock');
  const [saleUnlocked, setSaleUnlocked] = useState(false);
  const [pName, setPName] = useState('');
  const [itemSize, setItemSize] = useState('');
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

  const [billCart, setBillCart] = useState<any[]>([]);
  const [lessAmt, setLessAmt] = useState<number>(0);
  const [custName, setCustName] = useState('');
  const [takenBy, setTakenBy] = useState('');
  const [custPaidNow, setCustPaidNow] = useState('');

    const [consultFee, setConsultFee] = useState('');
  const [upiId, setUpiId] = useState('');
  const [clientName, setClientName] = useState('');
  const [caseNote, setCaseNote] = useState('');
  const [nextDate, setNextDate] = useState('');
  const [receivedFee, setReceivedFee] = useState('');

  // एडवोकेट केस फाइल, 120KB डॉक्यूमेंट्स और मुंशी सिंक स्टेट
  const [isMunshi, setIsMunshi] = useState(false);
  const [courtName, setCourtName] = useState('');
  const [caseNo, setCaseNo] = useState('');
  const [prevDate, setPrevDate] = useState('');
  const [totalCaseFee, setTotalCaseFee] = useState('');
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [caseDocs, setCaseDocs] = useState<any[]>([]);
  const [docTitle, setDocTitle] = useState('');
  const [docBy, setDocBy] = useState('Self (Advocate)');
  const [docDate, setDocDate] = useState(new Date().toISOString().slice(0, 10));
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [munshiEmail, setMunshiEmail] = useState('');
  const [munshiPass, setMunshiPass] = useState('');

  useEffect(() => { loadShopData(); }, [session]);

  async function loadShopData() {
    if (!supabase || !session?.user) return;
    let { data: sData } = await supabase.from('shop_accounts').select('*').eq('owner_user_id', session.user.id).maybeSingle();
    let munshiMode = false;
    if (!sData) {
      const { data: mData } = await supabase.from('shop_accounts').select('*').eq('munshi_user_id', session.user.id).maybeSingle();
      if (mData) {
        sData = mData;
        munshiMode = true;
      }
    }
    setIsMunshi(munshiMode);
    setShop(sData);
    if (sData) {
      setConsultFee(String(sData.consultation_fee || ''));
      setUpiId(sData.upi_id || '');
      const ownerId = sData.owner_user_id;
      const { data: pData } = await supabase.from('shop_products').select('*').eq('shop_owner_id', ownerId).order('created_at', { ascending: false });
      setProducts(pData || []);
      const { data: purData } = await supabase.from('stock_purchases').select('*').eq('shop_owner_id', ownerId).order('purchase_date', { ascending: false });
      setPurchases(purData || []);
      const { data: sList } = await supabase.from('shop_daily_sales').select('*').eq('shop_owner_id', ownerId).order('created_at', { ascending: false }).limit(150);
      setSales(sList || []);
    }
    setLoading(false);
  }


  async function handleCamera(e: any) {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressTo10KB(file);
    setImgData(compressed);
  }

  function handleNameInput(val: string) {
    setPName(val);
    if (!itemSize) {
      const detected = smartDetectUnit(val, shop?.shop_category);
      if (detected) setItemSize(detected);
    }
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
      item_size: itemSize.trim(),
      image_url: imgData,
      mrp: Number(mrp || sellPrice || 0),
      selling_price: Number(sellPrice || 0),
      purchase_rate: bRate,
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
      setPName(''); setItemSize(''); setImgData(''); setMrp(''); setSellPrice(''); setQty(''); setBuyRate(''); setSupplier(''); setMfd(''); setExp(''); setPaidAmt('');
      alert('सामान और स्टॉक जुड़ गया!');
      setTab('stock');
      loadShopData();
    } else {
      alert(pErr?.message || 'Error');
    }
    setSaving(false);
  }

  function addToCounterBill(prod: any) {
    if (Number(prod.current_stock) <= 0) { alert('स्टॉक 0 है!'); return; }
    const exists = billCart.find(i => i.id === prod.id);
    const pur = purchases.find(x => x.product_id === prod.id);
    const costRate = Number(prod.purchase_rate || pur?.purchase_rate || 0);
    if (exists) {
      setBillCart(billCart.map(i => i.id === prod.id ? { ...i, billQty: i.billQty + 1 } : i));
    } else {
      setBillCart([...billCart, { ...prod, billQty: 1, costRate }]);
    }
  }

  async function finalizeCounterBill(mode: 'ONLINE' | 'CASH' | 'UDHAR') {
    if (billCart.length === 0) { alert('पहले बिल में सामान जोड़ें!'); return; }
    if (mode === 'UDHAR' && !custName.trim()) { alert('उधार लिखने के लिए ग्राहक का नाम डालें!'); return; }

    const subtotal = billCart.reduce((s, i) => s + Number(i.selling_price || 0) * i.billQty, 0);
    const finalAmt = Math.max(0, subtotal - Number(lessAmt || 0));
    const totalCost = billCart.reduce((s, i) => s + Number(i.costRate || 0) * i.billQty, 0);
    const profit = finalAmt - totalCost;
    const paidNowNum = mode === 'UDHAR' ? Number(custPaidNow || 0) : finalAmt;
    const pendingNum = mode === 'UDHAR' ? Math.max(0, finalAmt - paidNowNum) : 0;

    for (const item of billCart) {
      const newQty = Math.max(0, Number(item.current_stock) - item.billQty);
      await supabase!.from('shop_products').update({ current_stock: newQty }).eq('id', item.id);
    }

    const itemsDesc = billCart.map(i => `${i.product_name} (${i.billQty} x ${i.item_size || 'PC'})`).join(', ');
    await supabase!.from('shop_daily_sales').insert({
      shop_owner_id: session.user.id,
      item_name: itemsDesc,
      item_size: mode,
      qty: billCart.reduce((s, i) => s + i.billQty, 0),
      amount: finalAmt,
      discount_less: Number(lessAmt || 0),
      profit_amount: profit,
      payment_mode: mode,
      customer_name: custName.trim(),
      taken_by_optional: takenBy.trim(),
      paid_amount: paidNowNum,
      pending_amount: pendingNum
    });

    setBillCart([]); setLessAmt(0); setCustName(''); setTakenBy(''); setCustPaidNow('');
    alert(mode === 'UDHAR' ? '📒 उधार खाते में दर्ज हो गया और स्टॉक कम हो गया!' : '✅ बिल बन गया और स्टॉक अपडेट हो गया!');
    loadShopData();
  }

  async function sellOneItem(prod: any) {
    if (Number(prod.current_stock) <= 0) { alert('स्टॉक 0 है!'); return; }
    const pur = purchases.find(x => x.product_id === prod.id);
    const profit = Number(prod.selling_price || 0) - Number(prod.purchase_rate || pur?.purchase_rate || 0);
    const newQty = Math.max(0, Number(prod.current_stock) - 1);
    await supabase!.from('shop_products').update({ current_stock: newQty }).eq('id', prod.id);
    await supabase!.from('shop_daily_sales').insert({
      shop_owner_id: session.user.id,
      product_id: prod.id,
      item_name: prod.product_name,
      item_size: prod.item_size || '',
      qty: 1,
      amount: Number(prod.selling_price || 0),
      profit_amount: profit,
      payment_mode: 'CASH'
    });
    loadShopData();
  }

  async function updateStockQty(prod: any, newQty: number) {
    await supabase!.from('shop_products').update({ current_stock: Math.max(0, newQty) }).eq('id', prod.id);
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

  async function clearCustomerUdhar(saleRow: any) {
    const payMore = prompt(`${saleRow.customer_name} का बकाया: ₹${saleRow.pending_amount} — अभी कितना जमा किया?`, saleRow.pending_amount);
    if (payMore === null || isNaN(Number(payMore))) return;
    const newPaid = Number(saleRow.paid_amount || 0) + Number(payMore);
    const newPending = Math.max(0, Number(saleRow.amount || 0) - newPaid);
    await supabase!.from('shop_daily_sales').update({ paid_amount: newPaid, pending_amount: newPending }).eq('id', saleRow.id);
    loadShopData();
  }

  async function saveConsultSettings(e: any) {
    e.preventDefault();
    await supabase!.from('shop_accounts').update({ consultation_fee: Number(consultFee || 0), upi_id: upiId.trim() }).eq('id', shop.id);
    alert('✅ सलाह फीस और UPI सेव हो गया!');
    loadShopData();
  }

  async function addPaidClientEntry(e: any) {
    e.preventDefault();
    if (!clientName) return;
    const fee = Number(receivedFee || 0);
    await supabase!.from('shop_products').insert({
      shop_owner_id: session.user.id,
      shop_slug: shop.shop_slug,
      product_name: clientName.trim(),
      item_size: `${caseNote.trim()}${nextDate ? ` | Next: ${nextDate}` : ''}`,
      mrp: fee,
      selling_price: fee,
      current_stock: 1,
      is_active: false
    });
    if (fee > 0) {
      await supabase!.from('shop_daily_sales').insert({
        shop_owner_id: session.user.id,
        item_name: clientName.trim(),
        item_size: caseNote.trim() || 'Consultation / Fee',
        qty: 1,
        amount: fee
      });
    }
    setClientName(''); setCaseNote(''); setNextDate(''); setReceivedFee('');
    alert('✅ क्लाइंट और पेमेंट दर्ज हो गया!');
    loadShopData();
  }

  if (loading) return <div className="center-screen"><div className="spinner" /></div>;
  if (!shop) return <div style={{ padding: '30px', textAlign: 'center' }}>इस ईमेल से कोई दुकान जुड़ी नहीं है। <button onClick={onLogout}>Logout</button></div>;

  const todayStr = new Date().toISOString().slice(0, 10);
  const todaySales = sales.filter(s => (s.sale_date || s.created_at || '').slice(0, 10) === todayStr);
  const todayTotal = todaySales.reduce((sum, s) => sum + Number(s.amount || 0), 0);
  const todayProfit = todaySales.reduce((sum, s) => sum + Number(s.profit_amount || 0), 0);
  const customerUdharList = sales.filter(s => s.payment_mode === 'UDHAR' || Number(s.pending_amount || 0) > 0);
  const totalCustomerUdhar = customerUdharList.reduce((sum, s) => sum + Number(s.pending_amount || 0), 0);

  const isProMode = isConsultCategory(shop.shop_category);
  const catalogUrl = `${window.location.origin}/catalog/${shop.shop_slug}`;
  const myShopRefCode = 'TRP-' + (shop.shop_name || 'SHP').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().padEnd(3, 'X').slice(0, 3) + String(shop.id || '0000').replace(/[^0-9a-zA-Z]/g, '').toUpperCase().slice(-4);
  const myRefLink = `${window.location.origin}/?ref=${myShopRefCode}`;
  const myRefWaText = encodeURIComponent(`नमस्ते! मैंने अपनी दुकान *${shop.shop_name}* के लिए *Tag Review Pro* का स्मार्ट Google रिव्यू QR लगवाया है। आप भी नीचे दिए लिंक से ऑर्डर करें:\n${myRefLink}\nमेरा रेफरल कोड: *${myShopRefCode}*`);
  const myRefShareUrl = ['https:/', 'api' + '.whatsapp.com', 'send?text=' + myRefWaText].join('/');
  const isAdvocateMode = (shop.shop_category || '').toLowerCase().includes('advocate') || (shop.shop_category || '').toLowerCase().includes('lawyer');

  if (isAdvocateMode) {
    const todayCases = products.filter(c => c.next_date === todayStr);

    async function addAdvocateCase(e: any) {
      e.preventDefault();
      if (!clientName.trim()) return;
      const totFee = Number(totalCaseFee || 0);
      const paidNow = Number(receivedFee || 0);
      await supabase!.from('shop_products').insert({
        shop_owner_id: shop.owner_user_id,
        shop_slug: shop.shop_slug,
        product_name: clientName.trim(),
        court_name: courtName.trim(),
        case_number: caseNo.trim(),
        prev_date: prevDate,
        next_date: nextDate,
        case_purpose: caseNote.trim(),
        item_size: `${courtName.trim()} | ${caseNo.trim()}`,
        mrp: totFee,
        selling_price: totFee,
        paid_fee: paidNow,
        current_stock: 1,
        is_active: false
      });
      if (paidNow > 0) {
        await supabase!.from('shop_daily_sales').insert({
          shop_owner_id: shop.owner_user_id,
          item_name: `${clientName.trim()} (${caseNo.trim() || 'Case'})`,
          item_size: 'Advocate Case Fee',
          qty: 1,
          amount: paidNow
        });
      }
      setClientName(''); setCourtName(''); setCaseNo(''); setPrevDate(''); setNextDate(''); setCaseNote(''); setTotalCaseFee(''); setReceivedFee('');
      alert('✅ नया केस फाइल में जुड़ गया!');
      loadShopData();
    }

    async function openCaseFile(c: any) {
      setSelectedCase(c);
      if (!isMunshi && supabase) {
        const { data } = await supabase.from('advocate_case_docs').select('*').eq('case_id', c.id).order('created_at', { ascending: false });
        setCaseDocs(data || []);
      }
    }

    async function handleDocUpload(e: any) {
      const file = e.target.files?.[0];
      if (!file || !selectedCase || isMunshi) return;
      setUploadingDoc(true);
      try {
        const img120 = await compressTo120KB(file);
        await supabase!.from('advocate_case_docs').insert({
          shop_owner_id: shop.owner_user_id,
          case_id: selectedCase.id,
          doc_title: docTitle.trim() || `दस्तावेज़ #${caseDocs.length + 1}`,
          submitted_by: docBy,
          doc_date: docDate,
          image_data: img120
        });
        setDocTitle('');
        const { data } = await supabase!.from('advocate_case_docs').select('*').eq('case_id', selectedCase.id).order('created_at', { ascending: false });
        setCaseDocs(data || []);
        alert('✅ 120KB दस्तावेज़ केस फाइल में जुड़ गया!');
      } catch (err: any) {
        alert(err?.message || 'Upload Error');
      }
      setUploadingDoc(false);
    }

    async function updateHearingByMunshiOrAdvocate(e: any) {
      e.preventDefault();
      if (!selectedCase) return;
      await supabase!.from('shop_products').update({
        prev_date: selectedCase.next_date || selectedCase.prev_date || '',
        next_date: selectedCase.newNextDate ?? selectedCase.next_date,
        case_purpose: selectedCase.newPurpose ?? selectedCase.case_purpose
      }).eq('id', selectedCase.id);
      alert('✅ अगली तारीख और Purpose अपडेट हो गया (एडवोकेट व मुंशी दोनों में सिंक)!');
      setSelectedCase(null);
      loadShopData();
    }

    async function createMunshiAccount(e: any) {
      e.preventDefault();
      if (!munshiEmail || munshiPass.length < 6) { alert('मुंशी की सही Email और कम से कम 6 अक्षरों का पासवर्ड डालें'); return; }
      try {
        const url = (import.meta as any).env.VITE_SUPABASE_URL;
        const key = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;
        const tempClient = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
        const cleanM = munshiEmail.trim().toLowerCase();
        const { data: mAuth, error: mErr } = await tempClient.auth.signUp({ email: cleanM, password: munshiPass });
        if (mErr) throw mErr;
        if (mAuth?.user) {
          await supabase!.from('shop_accounts').update({ munshi_email: cleanM, munshi_user_id: mAuth.user.id }).eq('id', shop.id);
          alert('✅ मुंशी का अकाउंट बन गया! अब मुंशी अपनी ID/Pass से सिर्फ तारीख और Position देख व अपडेट कर सकेगा।');
          setMunshiEmail(''); setMunshiPass('');
          loadShopData();
        }
      } catch (err: any) {
        alert(err?.message || 'Error');
      }
    }
        return (
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '14px', fontFamily: 'sans-serif' }}>
        <SupportBanner />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: '#fff', padding: '14px', borderRadius: '14px', marginBottom: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Scale size={18} color="#fde047" />
              <b style={{ fontSize: '17px' }}>{shop.shop_name}</b>
              <span style={{ background: isMunshi ? '#ea580c' : '#16a34a', padding: '2px 8px', borderRadius: '99px', fontSize: '10px', fontWeight: 700 }}>
                {isMunshi ? '👤 मुंशी लॉगिन (Fees & Docs Hidden)' : '⚖️ Advocate Chamber'}
              </span>
            </div>
            {!isMunshi && (
              <div style={{ fontSize: '12px', color: '#fde68a', marginTop: '3px' }}>
                कुल केस: <b>{products.length}</b> • आज की सुनवाई: <b style={{ color: '#4ade80' }}>{todayCases.length}</b> • आज की फीस: <b style={{ color: '#4ade80' }}>₹{todayTotal}</b>
              </div>
            )}
          </div>
          <button onClick={onLogout} style={{ background: '#1e293b', color: '#fff', border: 'none', padding: '8px 10px', borderRadius: '8px' }}><LogOut size={16} /></button>
        </div>
        {!isMunshi && (
          <details style={{ background: '#f0fdf4', border: '1.5px solid #16a34a', borderRadius: '12px', padding: '10px', marginBottom: '12px' }}>
            <summary style={{ fontWeight: 800, color: '#166534', cursor: 'pointer', fontSize: '14px' }}>
              📚 All India Citation & Case Law Search (खोलने के लिए यहाँ क्लिक करें ▾)
            </summary>
            <div style={{ marginTop: '10px' }}>
              <AdvocateCitations ownerUserId={shop.owner_user_id} />
            </div>
          </details>
        )}
       
        {todayCases.length > 0 && !selectedCase && (
          <div style={{ background: '#fefce8', border: '1.5px solid #facc15', padding: '10px 12px', borderRadius: '12px', marginBottom: '12px' }}>
            <b style={{ fontSize: '13px', color: '#854d0e', display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar size={15} /> आज की कोर्ट तारीख ({todayCases.length} केस):</b>
            {todayCases.map(tc => (
              <div key={tc.id} onClick={() => openCaseFile(tc)} style={{ fontSize: '12px', padding: '5px 0', borderBottom: '1px solid #fef08a', cursor: 'pointer', color: '#1e293b' }}>
                👉 <b>{tc.product_name}</b> ({tc.court_name || 'Court'}) — Position: <b>{tc.case_purpose || 'Hearing'}</b>
              </div>
            ))}
          </div>
        )}

        {selectedCase ? (
          <div style={{ background: '#fff', padding: '16px', borderRadius: '14px', border: '2px solid #2563eb', marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
              <div>
                <b style={{ fontSize: '17px', color: '#1e3a8a' }}>📂 {selectedCase.product_name}</b>
                <div style={{ fontSize: '12px', color: '#475569' }}>कोर्ट: <b>{selectedCase.court_name || '-'}</b> | केस नं: <b>{selectedCase.case_number || '-'}</b></div>
              </div>
              <button onClick={() => setSelectedCase(null)} style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '8px', fontWeight: 700, fontSize: '12px' }}>← वापस लिस्ट</button>
            </div>

            {!isMunshi && (
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', padding: '10px', borderRadius: '10px', marginBottom: '12px', fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>
                <span>कुल तय फीस: <b>₹{selectedCase.selling_price || 0}</b></span>
                <span>जमा फीस: <b style={{ color: '#16a34a' }}>₹{selectedCase.paid_fee || 0}</b></span>
                <span>बाकी: <b style={{ color: '#dc2626' }}>₹{Math.max(0, Number(selectedCase.selling_price || 0) - Number(selectedCase.paid_fee || 0))}</b></span>
              </div>
            )}

            <form onSubmit={updateHearingByMunshiOrAdvocate} style={{ background: '#eff6ff', padding: '12px', borderRadius: '10px', marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <b style={{ fontSize: '13px', color: '#1e3a8a' }}>📅 तारीख और केस Position / Purpose अपडेट करें:</b>
              <div style={{ fontSize: '12px', color: '#334155' }}>पिछली तारीख: <b>{selectedCase.prev_date || '-'}</b> | वर्तमान तारीख: <b>{selectedCase.next_date || '-'}</b></div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '140px' }}>
                  <small>अगली तारीख (Next Date):</small>
                  <input type="date" value={selectedCase.newNextDate ?? selectedCase.next_date ?? ''} onChange={e => setSelectedCase({ ...selectedCase, newNextDate: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #93c5fd', boxSizing: 'border-box' }} />
                </div>
                <div style={{ flex: 1.5, minWidth: '160px' }}>
                  <small>Position / Purpose (जैसे: Evidence, Reply, Argument):</small>
                  <input value={selectedCase.newPurpose ?? selectedCase.case_purpose ?? ''} onChange={e => setSelectedCase({ ...selectedCase, newPurpose: e.target.value })} placeholder="केस की स्थिति लिखें..." style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #93c5fd', boxSizing: 'border-box' }} />
                </div>
              </div>
              <button className="primary-btn" style={{ padding: '9px' }}>💾 तारीख और Position सेव करें</button>
            </form>

            {!isMunshi && (
              <div style={{ borderTop: '1.5px solid #e2e8f0', paddingTop: '12px' }}>
                <b style={{ fontSize: '14px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}><FileText size={16} /> केस के दस्तावेज़ (120KB HD Scan — 1-by-1 लगाएं):</b>
                <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                  <input placeholder="दस्तावेज़ का नाम/विवरण (जैसे: विपक्षी जवाब दावा / सबूत)" value={docTitle} onChange={e => setDocTitle(e.target.value)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <select value={docBy} onChange={e => setDocBy(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 600 }}>
                      <option value="Self (Advocate)">अपने द्वारा लगाया (Self)</option>
                      <option value="Opposite Party / Advocate">विपक्षी वकील द्वारा लगाया</option>
                      <option value="Court Order / Notice">कोर्ट ऑर्डर / नोटिस</option>
                    </select>
                    <input type="date" value={docDate} onChange={e => setDocDate(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
                  </div>
                  <label style={{ background: '#2563eb', color: '#fff', padding: '10px', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', fontWeight: 700, fontSize: '13px' }}>
                    <Camera size={16} style={{ display: 'inline', marginRight: '6px' }} />
                    {uploadingDoc ? '⏳ 120KB में सेव हो रहा है...' : '📸 कैमरा / गैलरी से दस्तावेज़ जोड़ें (120KB)'}
                    <input type="file" accept="image/*" capture="environment" onChange={handleDocUpload} disabled={uploadingDoc} style={{ display: 'none' }} />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {caseDocs.map(d => (
                    <div key={d.id} style={{ border: '1px solid #cbd5e1', borderRadius: '10px', overflow: 'hidden', background: '#fff' }}>
                      <a href={d.image_data} target="_blank" rel="noreferrer">
                        <img src={d.image_data} alt={d.doc_title} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                      </a>
                      <div style={{ padding: '7px', fontSize: '11px' }}>
                        <b style={{ display: 'block', color: '#0f172a' }}>{d.doc_title}</b>
                        <span style={{ color: d.submitted_by.includes('Opposite') ? '#dc2626' : '#16a34a', fontWeight: 700 }}>{d.submitted_by}</span>
                        <div style={{ color: '#64748b' }}>तारीख: {d.doc_date || '-'}</div>
                      </div>
                    </div>
                  ))}
                </div>
                {caseDocs.length === 0 && <div style={{ fontSize: '12px', color: '#64748b', textAlign: 'center', padding: '10px' }}>अभी इस केस में कोई दस्तावेज़ अपलोड नहीं किया गया है।</div>}
              </div>
            )}
          </div>
        ) : (
          <>
            {!isMunshi && (
              <form onSubmit={addAdvocateCase} style={{ background: '#fff', padding: '14px', borderRadius: '14px', border: '1px solid #cbd5e1', marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <b style={{ fontSize: '14px', color: '#1e3a8a' }}>➕ नया केस और मुवक्किल जोड़ें</b>
                <input placeholder="मुवक्किल / पार्टी का नाम *" value={clientName} onChange={e => setClientName(e.target.value)} required style={{ padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input placeholder="कोर्ट का नाम (जैसे: District Court)" value={courtName} onChange={e => setCourtName(e.target.value)} style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  <input placeholder="केस नंबर / धारा" value={caseNo} onChange={e => setCaseNo(e.target.value)} style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                </div>
                                <div style={{ display: 'flex', gap: '8px' }}>
                  <div style={{ flex: 1 }}><small>लगाई तारीख (Date):</small><input type="date" value={prevDate} onChange={e => setPrevDate(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} /></div>
                  <div style={{ flex: 1 }}><small>अगली तारीख (Next Date):</small><input type="date" value={nextDate} onChange={e => setNextDate(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} /></div>
                </div>
                <input placeholder="Position / Purpose (जैसे: Notice, Reply, Evidence, Argument)" value={caseNote} onChange={e => setCaseNote(e.target.value)} style={{ padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="number" placeholder="कुल तय फीस (₹)" value={totalCaseFee} onChange={e => setTotalCaseFee(e.target.value)} style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  <input type="number" placeholder="अभी मिली फीस (₹)" value={receivedFee} onChange={e => setReceivedFee(e.target.value)} style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                </div>
                <button className="primary-btn" style={{ padding: '10px' }}>✅ केस फाइल सेव करें</button>
              </form>
            )}

            {!isMunshi && (
              <form onSubmit={createMunshiAccount} style={{ background: '#fff7ed', padding: '12px', borderRadius: '12px', border: '1px solid #fed7aa', marginBottom: '12px' }}>
                <b style={{ fontSize: '13px', color: '#9a3412', display: 'block', marginBottom: '6px' }}>👤 मुंशी (Clerk) की अलग ID बनाएं (सिर्फ तारीख व Position दिखेगी, फीस व दस्तावेज़ गुप्त रहेंगे):</b>
                {shop.munshi_email && <div style={{ fontSize: '11px', color: '#166534', marginBottom: '6px' }}>✅ जुड़ा हुआ मुंशी Email: <b>{shop.munshi_email}</b></div>}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <input type="email" placeholder="मुंशी Email ID" value={munshiEmail} onChange={e => setMunshiEmail(e.target.value)} style={{ flex: 1, minWidth: '150px', padding: '8px', borderRadius: '8px', border: '1px solid #fdba74', fontSize: '12px' }} />
                  <input type="text" placeholder="Password (6+ chars)" value={munshiPass} onChange={e => setMunshiPass(e.target.value)} style={{ flex: 1, minWidth: '120px', padding: '8px', borderRadius: '8px', border: '1px solid #fdba74', fontSize: '12px' }} />
                  <button className="primary-btn" style={{ padding: '8px 12px', fontSize: '12px', background: '#ea580c' }}>Create Munshi ID</button>
                </div>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <b style={{ fontSize: '14px' }}>⚖️ सभी केस फाइलें ({products.length}) — खोलने के लिए किसी भी केस पर क्लिक करें:</b>
              {products.map(c => (
                <div key={c.id} onClick={() => openCaseFile(c)} style={{ background: '#fff', padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <b style={{ fontSize: '15px', color: '#1e3a8a' }}><FolderOpen size={15} style={{ display: 'inline', marginRight: '5px' }} />{c.product_name}</b>
                    <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{c.court_name || 'Court'} • केस नं: {c.case_number || '-'}</div>
                    <div style={{ fontSize: '12px', color: '#0f172a', marginTop: '3px' }}>
                      तारीख: <b>{c.prev_date || '-'}</b> → अगली तारीख: <b style={{ color: '#dc2626' }}>{c.next_date || 'Not Set'}</b> | Position: <b style={{ color: '#2563eb' }}>{c.case_purpose || '-'}</b>
                    </div>
                  </div>
                  {!isMunshi && (
                    <div style={{ textAlign: 'right' }}>
                      <b style={{ color: '#16a34a', fontSize: '14px' }}>₹{c.paid_fee || 0}</b>
                      <div style={{ fontSize: '10px', color: '#64748b' }}>कुल: ₹{c.selling_price || 0}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
                       <LegalDraftGenerator advocateName={shop?.shop_name} />

        <IndiaPostTracker />

        {/* Refer & Earn ₹50 (एडवोकेट के लिए भी) */}
        <div style={{ background: '#eff6ff', border: '1.5px solid #93c5fd', padding: '12px', borderRadius: '12px', marginTop: '12px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <b style={{ fontSize: '13px', color: '#1e3a8a' }}>🎁 Refer & Earn ₹50 / दुकान या चैंबर</b>
            <span style={{ background: '#1e3a8a', color: '#fff', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>
              Code: {shop?.referral_code || shop?.shop_slug}
            </span>
          </div>
          <div style={{ fontSize: '11px', color: '#334155', marginBottom: '8px' }}>
            5 दुकानें या एडवोकेट चैंबर जोड़ने और उनके QR एक्टिव होने पर ₹250 सीधे खाते में!
          </div>
          <a
            href={"https://wa.me" + "/?text=" + encodeURIComponent("Namaste! Advocate Digital Case File System (Powered by Ravkirkesh) - Referral Code: " + (shop?.referral_code || shop?.shop_slug || ""))}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block',
              textAlign: 'center',
              background: '#16a34a',
              color: '#fff',
              padding: '9px',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '12.5px',
              textDecoration: 'none',
            }}
          >
            📲 WhatsApp पर आगे शेयर करें (₹50 कमाएं)
          </a>
        </div>

        {/* वाहन / चालान Pay / सरकारी बीमा / PUC (एडवोकेट के लिए भी) */}
        <div style={{ marginBottom: '14px' }}>
          <button
            type="button"
            onClick={() => setTab(tab === 'vehicle' ? 'stock' : 'vehicle')}
            style={{
              width: '100%',
              padding: '11px',
              borderRadius: '10px',
              border: '1.5px solid #2563eb',
              background: tab === 'vehicle' ? '#1e3a8a' : '#eff6ff',
              color: tab === 'vehicle' ? '#fff' : '#1e3a8a',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            🚗 वाहन / चालान Pay / सरकारी बीमा / PUC {tab === 'vehicle' ? '▲ बंद करें' : '▼ खोलें'}
          </button>
          {tab === 'vehicle' && <VehicleManager {...({ shopId: shop.id, shopName: shop.shop_name, ownerUserId: shop.owner_user_id } as any)} />}
         
         
         
        </div>
         
       
      </div>
    );
                      }
  
  if (isProMode) {
    const shareText = encodeURIComponent(`नमस्ते! ${shop.shop_name} से सलाह / अप्वाइंटमेंट के लिए पहले फीस (₹${consultFee || 0}) जमा करें और तुरंत बात करें:\n${catalogUrl}`);
    return (
      <div style={{ maxWidth: '650px', margin: '0 auto', padding: '14px', fontFamily: 'sans-serif' }}>
        <SupportBanner />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: '#fff', padding: '14px', borderRadius: '14px', marginBottom: '12px' }}>
          <div>
            <b style={{ fontSize: '17px' }}>{shop.shop_name}</b>
            <div style={{ fontSize: '12px', color: '#fde68a' }}>{shop.shop_category} • आज की कमाई: <b style={{ color: '#4ade80' }}>₹{todayTotal}</b></div>
          </div>
          <button onClick={onLogout} style={{ background: '#1e293b', color: '#fff', border: 'none', padding: '8px 10px', borderRadius: '8px' }}><LogOut size={16} /></button>
        </div>

        <form onSubmit={saveConsultSettings} style={{ background: '#eff6ff', padding: '14px', borderRadius: '14px', border: '1.5px solid #93c5fd', marginBottom: '12px' }}>
          <b style={{ display: 'block', fontSize: '14px', color: '#1e3a8a', marginBottom: '8px' }}>⚡ कॉल सलाह / अप्वाइंटमेंट फीस लिंक सेट करें</b>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <input type="number" placeholder="Consultation Fee (₹)" value={consultFee} onChange={e => setConsultFee(e.target.value)} style={{ flex: 1, minWidth: '130px', padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            <input placeholder="आपकी UPI ID (जैसे: mobile@ybl)" value={upiId} onChange={e => setUpiId(e.target.value)} style={{ flex: 1.5, minWidth: '160px', padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            <button className="primary-btn" style={{ padding: '9px 14px' }}>Save</button>
          </div>
          <a href={`https://wa.me{shareText}`} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', padding: '10px', borderRadius: '10px', background: '#16a34a', color: '#fff', fontWeight: 700, fontSize: '13px', textDecoration: 'none' }}>
            📲 क्लाइंट को WhatsApp पर पेमेंट & कॉल लिंक भेजें
          </a>
        </form>

        <form onSubmit={addPaidClientEntry} style={{ background: '#fff', padding: '14px', borderRadius: '14px', border: '1px solid #cbd5e1', marginBottom: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <b style={{ fontSize: '14px' }}>➕ नया क्लाइंट / केस & प्राप्त पेमेंट लिखें (कोई उधार नहीं)</b>
          <input placeholder="क्लाइंट का नाम *" value={clientName} onChange={e => setClientName(e.target.value)} required style={{ padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <input placeholder="केस / काम की डिटेल" value={caseNote} onChange={e => setCaseNote(e.target.value)} style={{ flex: 2, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            <input type="number" placeholder="मिली फीस (₹)" value={receivedFee} onChange={e => setReceivedFee(e.target.value)} style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <small>अगली तारीख:</small>
            <input type="date" value={nextDate} onChange={e => setNextDate(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            <button className="primary-btn">✅ सेव करें</button>
          </div>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <b style={{ fontSize: '14px' }}>📋 क्लाइंट लिस्ट और मिली हुई फीस ({products.length})</b>
          {products.map(c => (
            <div key={c.id} style={{ background: '#fff', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <b>{c.product_name}</b>
                <div style={{ fontSize: '12px', color: '#475569' }}>{c.item_size || 'Consultation'}</div>
              </div>
              <b style={{ color: '#16a34a', fontSize: '15px' }}>₹{c.selling_price}</b>
            </div>
          ))}
        </div>
      </div>
    );
        }
    const totalPending = purchases.reduce((sum, p) => sum + Number(p.pending_amount || 0), 0);
  const sizeSuggestions = getDefaultSizes(shop.shop_category);

  const billSubtotal = billCart.reduce((s, i) => s + Number(i.selling_price || 0) * i.billQty, 0);
  const billFinalAmt = Math.max(0, billSubtotal - Number(lessAmt || 0));
  const upiPayUri = shop.upi_id && billFinalAmt > 0
    ? `upi://pay?pa=${shop.upi_id}&pn=${encodeURIComponent(shop.shop_name)}&am=${billFinalAmt}&cu=INR`
    : '';
  const qrImageUrl = upiPayUri
    ? `https://qrserver.com{encodeURIComponent(upiPayUri)}`
    : '';

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto', padding: '14px', fontFamily: 'sans-serif' }}>
      <SupportBanner />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', color: '#fff', padding: '14px', borderRadius: '14px', marginBottom: '12px' }}>
        <div>
          <b style={{ fontSize: '17px' }}>{shop.shop_name}</b>
          <div style={{ fontSize: '11px', color: '#38bdf8' }}>{shop.shop_category}</div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
            उधार बाकी: <b style={{ color: '#f87171' }}>₹{totalCustomerUdhar + totalPending}</b> | UPI: <b style={{ color: '#4ade80' }}>{shop.upi_id || 'Not Set'}</b>
          </div>
        </div>
        <button onClick={onLogout} style={{ background: '#1e293b', color: '#fff', border: 'none', padding: '8px 10px', borderRadius: '8px' }}><LogOut size={16} /></button>
      </div>

      <div style={{ background: '#eff6ff', border: '1.5px solid #93c5fd', padding: '12px', borderRadius: '12px', marginBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
          <b style={{ fontSize: '13px', color: '#1e3a8a' }}>🎁 Refer & Earn ₹50 / दुकान</b>
          <span style={{ background: '#1e3a8a', color: '#fff', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>{myShopRefCode}</span>
        </div>
        <div style={{ fontSize: '11px', color: '#334155', marginBottom: '8px' }}>5 दुकानें जोड़ने और उनके QR एक्टिवेट होने पर ₹250+ सीधे आपकी UPI पर मिलेंगे।</div>
        <a href={myRefShareUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textAlign: 'center', background: '#16a34a', color: '#fff', padding: '8px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, textDecoration: 'none' }}>
          📲 WhatsApp पर आगे दुकान जोड़ें (₹50 कमाएं)
        </a>
      </div>

      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' }}>
        <button onClick={() => setTab('stock')} style={{ flex: 1, minWidth: '75px', padding: '9px 6px', borderRadius: '10px', border: 'none', fontWeight: 700, fontSize: '12px', background: tab === 'stock' ? '#2563eb' : '#e2e8f0', color: tab === 'stock' ? '#fff' : '#1e293b' }}>📦 स्टॉक ({products.length})</button>
        <button onClick={() => setTab('add')} style={{ flex: 1, minWidth: '75px', padding: '9px 6px', borderRadius: '10px', border: 'none', fontWeight: 700, fontSize: '12px', background: tab === 'add' ? '#2563eb' : '#e2e8f0', color: tab === 'add' ? '#fff' : '#1e293b' }}>➕ नया माल</button>
        <button onClick={() => setTab('bill')} style={{ flex: 1, minWidth: '85px', padding: '9px 6px', borderRadius: '10px', border: 'none', fontWeight: 700, fontSize: '12px', background: tab === 'bill' ? '#16a34a' : '#dcfce7', color: tab === 'bill' ? '#fff' : '#166534' }}>🧾 बिल / QR ({billCart.length})</button>
        <button onClick={() => setTab('ledger')} style={{ flex: 1, minWidth: '80px', padding: '9px 6px', borderRadius: '10px', border: 'none', fontWeight: 700, fontSize: '12px', background: tab === 'ledger' ? '#2563eb' : '#e2e8f0', color: tab === 'ledger' ? '#fff' : '#1e293b' }}>📒 उधार / EXP</button>
        <button
          onClick={() => {
            if (!saleUnlocked) {
              const p = prompt('🔒 गुप्त Sale & मुनाफा देखने के लिए PIN डालें (Default: 1234):');
              if (p === (shop.secret_pin || '1234')) {
                setSaleUnlocked(true);
                setTab('sales');
              } else if (p !== null) {
                alert('❌ गलत PIN!');
              }
            } else {
              setTab('sales');
            }
          }}
          style={{ flex: 1, minWidth: '90px', padding: '9px 6px', borderRadius: '10px', border: '1px solid #cbd5e1', fontWeight: 700, fontSize: '12px', background: tab === 'sales' ? '#0f172a' : '#f8fafc', color: tab === 'sales' ? '#fff' : '#334155' }}
        >
          {saleUnlocked ? '📈 Sale (Open)' : '🔒 गुप्त Sale'}
        </button>
      </div>
      <button onClick={() => setTab('vehicle')} style={{ width: '100%', marginBottom: '12px', padding: '10px', borderRadius: '10px', border: '1px solid #0284c7', fontWeight: 700, fontSize: '13px', background: tab === 'vehicle' ? '#0284c7' : '#e0f2fe', color: tab === 'vehicle' ? '#fff' : '#0369a1' }}>
        🚗 वाहन / चालान Pay / सरकारी बीमा / PUC
      </button>

      {tab === 'vehicle' && <VehicleManager ownerUserId={shop.owner_user_id} />}
     
      {tab === 'add' && (
        <form onSubmit={saveNewStock} style={{ background: '#fff', padding: '16px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label style={{ background: '#eff6ff', border: '2px dashed #3b82f6', padding: '14px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', color: '#1d4ed8', fontWeight: 700 }}>
            <Camera size={22} style={{ display: 'inline', marginRight: '8px' }} />
            {imgData ? '✅ फोटो तैयार (10KB)!' : '📸 कैमरा खोलकर फोटो खींचें (10KB)'}
            <input type="file" accept="image/*" capture="environment" onChange={handleCamera} style={{ display: 'none' }} />
          </label>
          {imgData && <img src={imgData} alt="preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '10px', margin: '0 auto' }} />}
          <input placeholder="सामान का नाम (उदा. आटा, Cream, Bra/Panty) *" value={pName} onChange={e => handleNameInput(e.target.value)} required style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <div>
            <small style={{ display: 'block', marginBottom: '4px', color: '#475569' }}>साइज / वजन चुनें या लिखें (GM / ML / KG / PC / Size):</small>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
              {sizeSuggestions.map(sz => (
                <button type="button" key={sz} onClick={() => setItemSize(sz)} style={{ padding: '4px 10px', borderRadius: '99px', border: itemSize === sz ? '1.5px solid #2563eb' : '1px solid #cbd5e1', background: itemSize === sz ? '#eff6ff' : '#f8fafc', fontSize: '12px', fontWeight: 600 }}>{sz}</button>
              ))}
            </div>
            <input placeholder="Size / Weight (जैसे: 500 GM, 100 ML, 1 KG, Size 34)" value={itemSize} onChange={e => setItemSize(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input type="number" placeholder="पैकेट MRP (₹) *" value={mrp} onChange={e => setMrp(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            <input type="number" placeholder="ग्राहक रेट (₹) *" value={sellPrice} onChange={e => setSellPrice(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input type="number" placeholder="कितने पीस / मात्रा आए (Qty) *" value={qty} onChange={e => setQty(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            <input type="number" placeholder="किस रेट आया (खरीद ₹ - गुप्त) *" value={buyRate} onChange={e => setBuyRate(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #fca5a5', background: '#fef2f2' }} />
          </div>
          <input placeholder="कहाँ से लिया (Supplier / पार्टी का नाम)" value={supplier} onChange={e => setSupplier(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <div style={{ flex: 1 }}><small>MFD Date:</small><input type="date" value={mfd} onChange={e => setMfd(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} /></div>
            <div style={{ flex: 1 }}><small>EXP Date:</small><input type="date" value={exp} onChange={e => setExp(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} /></div>
          </div>
          <input type="number" placeholder="सप्लायर को कितनी रकम दी (Paid ₹)" value={paidAmt} onChange={e => setPaidAmt(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <button className="primary-btn" disabled={saving} style={{ padding: '12px', fontSize: '15px' }}>{saving ? 'Saving...' : '✅ स्टॉक में सेव करें'}</button>
        </form>
      )}
            {tab === 'stock' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
            <span>ग्राहक कैटलॉग लिंक:</span>
            <a href={catalogUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontWeight: 700 }}>कैटलॉग देखें ↗</a>
          </div>
          {products.map(p => {
            const lastPur = purchases.find(x => x.product_id === p.id);
            const daysAgo = lastPur ? Math.floor((Date.now() - new Date(lastPur.purchase_date).getTime()) / 86400000) : null;
            return (
              <div key={p.id} style={{ background: '#fff', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', gap: '10px', alignItems: 'center' }}>
                {p.image_url ? <img src={p.image_url} alt="" style={{ width: '60px', height: '60px', borderRadius: '10px', objectFit: 'cover' }} /> : <div style={{ width: '60px', height: '60px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Store size={24} color="#94a3b8" /></div>}
                <div style={{ flex: 1 }}>
                  <b style={{ fontSize: '15px' }}>{p.product_name}</b>
                  {p.item_size && <span style={{ marginLeft: '6px', padding: '2px 7px', borderRadius: '6px', fontSize: '11px', background: '#eff6ff', color: '#1d4ed8', fontWeight: 700 }}>{p.item_size}</span>}
                  <div style={{ fontSize: '13px', color: '#475569' }}>MRP: ₹{p.mrp} | ग्राहक रेट: <b style={{ color: '#16a34a' }} onClick={() => updatePrice(p)}>₹{p.selling_price} ✎</b></div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>बचा स्टॉक: <b style={{ color: Number(p.current_stock) < 5 ? '#dc2626' : '#0f172a' }}>{p.current_stock}</b> {daysAgo !== null && `• ${daysAgo} दिन पुराना`}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <button onClick={() => addToCounterBill(p)} style={{ padding: '6px 10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: '12px' }}>+ बिल में</button>
                  <button onClick={() => sellOneItem(p)} style={{ padding: '5px 10px', borderRadius: '8px', border: 'none', background: '#16a34a', color: '#fff', fontWeight: 700, fontSize: '11px' }}>-1 बिका</button>
                  <button onClick={() => updateStockQty(p, Number(p.current_stock) + 1)} style={{ padding: '4px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: '11px' }}>+1 स्टॉक</button>
                </div>
              </div>
            );
          })}

          {sales.length > 0 && (
            <div style={{ background: '#fff', padding: '12px', borderRadius: '12px', border: '1.5px solid #bbf7d0', marginTop: '8px' }}>
              <b style={{ fontSize: '13px', color: '#166534', display: 'block', marginBottom: '6px' }}>🔔 हालिया ग्राहक ऑर्डर और पेमेंट रसीद (सामान व मात्रा)</b>
              {sales.slice(0, 5).map(s => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div>
                    <b>{s.item_name}</b> {s.item_size && <span style={{ color: '#2563eb' }}>({s.item_size})</span>}
                    <div style={{ fontSize: '11px', color: '#64748b' }}>Qty: {s.qty} • {s.payment_mode || 'CASH'} {s.customer_name && `• ${s.customer_name}`}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <b style={{ color: '#16a34a' }}>₹{s.amount}</b>
                    {Number(s.discount_less || 0) > 0 && <div style={{ fontSize: '10px', color: '#dc2626' }}>Less: ₹{s.discount_less}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'bill' && (
        <div style={{ background: '#fff', padding: '16px', borderRadius: '14px', border: '1px solid #cbd5e1' }}>
          <b style={{ fontSize: '15px', display: 'block', marginBottom: '10px' }}>🧾 ग्राहक का बिल बनाएं और QR पेमेंट लें</b>

          <select
            onChange={(e) => {
              const p = products.find(x => x.id === e.target.value);
              if (p) addToCounterBill(p);
              e.target.value = '';
            }}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #93c5fd', marginBottom: '10px', fontWeight: 600 }}
          >
            <option value="">➕ लिस्ट से सामान चुनें...</option>
            {products.filter(p => Number(p.current_stock) > 0).map(p => (
              <option key={p.id} value={p.id}>{p.product_name} ({p.item_size || 'PC'}) — ₹{p.selling_price} [स्टॉक: {p.current_stock}]</option>
            ))}
          </select>

                    {billCart.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #e2e8f0', fontSize: '13px' }}>
              <div>
                <b>{item.product_name}</b> <small>({item.item_size || 'PC'})</small>
                <div style={{ fontSize: '11px', color: '#64748b' }}>₹{item.selling_price} x {item.billQty}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button onClick={() => setBillCart(billCart.map(i => i.id === item.id ? { ...i, billQty: Math.max(0.1, Number((i.billQty - 0.5).toFixed(2))) } : i))} style={{ padding: '2px 7px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>-</button>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={item.billQty}
                  onChange={e => setBillCart(billCart.map(i => i.id === item.id ? { ...i, billQty: Math.max(0, Number(e.target.value)) } : i))}
                  style={{ width: '48px', padding: '3px', borderRadius: '6px', border: '1px solid #2563eb', textAlign: 'center', fontWeight: 700, fontSize: '12px' }}
                />
                <button onClick={() => setBillCart(billCart.map(i => i.id === item.id ? { ...i, billQty: Number((i.billQty + 0.5).toFixed(2)) } : i))} style={{ padding: '2px 7px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>+</button>
                <b style={{ marginLeft: '4px' }}>₹{Math.round(item.selling_price * item.billQty * 100) / 100}</b>
                <button onClick={() => setBillCart(billCart.filter(i => i.id !== item.id))} style={{ color: '#dc2626', border: 'none', background: 'none', fontWeight: 700 }}>✕</button>
              </div>
            </div>
          ))}

          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span>कुल टोटल:</span>
              <b>₹{billSubtotal}</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fefce8', padding: '8px 10px', borderRadius: '8px', border: '1px solid #fde047' }}>
              <b style={{ fontSize: '13px', color: '#854d0e' }}>Less / ग्राहक को छूट (₹):</b>
              <input
                type="number"
                value={lessAmt || ''}
                placeholder="0"
                onChange={e => setLessAmt(Number(e.target.value))}
                style={{ width: '90px', padding: '6px', borderRadius: '6px', border: '1px solid #ca8a04', textAlign: 'right', fontWeight: 700 }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 800, color: '#16a34a', borderTop: '1px solid #cbd5e1', paddingTop: '8px' }}>
              <span>फाइनल अमाउंट:</span>
              <span>₹{billFinalAmt}</span>
            </div>
          </div>

          {billFinalAmt > 0 && (
            <div style={{ marginTop: '12px', textAlign: 'center', background: '#f8fafc', padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
              {qrImageUrl ? (
                <>
                  <img src={qrImageUrl} alt="Payment QR" style={{ width: '160px', height: '160px', margin: '0 auto', borderRadius: '8px' }} />
                  <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '6px', color: '#0f172a' }}>स्कैन करके ₹{billFinalAmt} पे करें</div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>UPI: {shop.upi_id}</div>
                </>
              ) : (
                <div style={{ fontSize: '12px', color: '#dc2626' }}>⚠️ UPI ID सेट नहीं है। एडमिन पैनल से दुकान की UPI ID जुड़वाएं।</div>
              )}
            </div>
          )}

          <div style={{ marginTop: '12px', background: '#fff7ed', padding: '10px', borderRadius: '10px', border: '1px solid #fed7aa', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <b style={{ fontSize: '12px', color: '#9a3412' }}>📒 यदि उधार है तो ग्राहक का नाम लिखें (लेने वाले का नाम Optional):</b>
            <input placeholder="ग्राहक का नाम (उधार के लिए जरूरी)" value={custName} onChange={e => setCustName(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #fdba74', fontSize: '12px' }} />
            <div style={{ display: 'flex', gap: '6px' }}>
              <input placeholder="सामान लेने कौन आया (Optional)" value={takenBy} onChange={e => setTakenBy(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #fdba74', fontSize: '12px' }} />
              <input type="number" placeholder="अभी जमा किया (₹)" value={custPaidNow} onChange={e => setCustPaidNow(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #fdba74', fontSize: '12px' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '6px', marginTop: '12px' }}>
                      <button onClick={() => finalizeCounterBill('ONLINE')} style={{ flex: 1, padding: '11px 6px', borderRadius: '10px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: '12px' }}>✅ Online Paid</button>
            <button onClick={() => finalizeCounterBill('CASH')} style={{ flex: 1, padding: '11px 6px', borderRadius: '10px', border: 'none', background: '#16a34a', color: '#fff', fontWeight: 700, fontSize: '12px' }}>💵 Cash Paid</button>
            <button onClick={() => finalizeCounterBill('UDHAR')} style={{ flex: 1, padding: '11px 6px', borderRadius: '10px', border: 'none', background: '#ea580c', color: '#fff', fontWeight: 700, fontSize: '12px' }}>📒 उधार लिखें</button>
          </div>
        </div>
      )}

      {tab === 'sales' && saleUnlocked && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: '#fff', padding: '16px', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <small style={{ opacity: 0.9 }}>आज की कुल बिक्री (Today's Sale)</small>
              <div style={{ fontSize: '26px', fontWeight: 900 }}>₹{todayTotal}</div>
              <div style={{ fontSize: '13px', color: '#fde047', fontWeight: 700, marginTop: '2px' }}>असली मुनाफा (Net Profit): ₹{todayProfit}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <TrendingUp size={32} />
              <button onClick={() => { setSaleUnlocked(false); setTab('stock'); }} style={{ display: 'block', marginTop: '6px', background: 'rgba(0,0,0,0.3)', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '6px', fontSize: '11px' }}>
                <Lock size={11} style={{ display: 'inline' }} /> Hide
              </button>
            </div>
          </div>
          {sales.map(s => (
            <div key={s.id} style={{ background: '#fff', padding: '11px 14px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <b>{s.item_name}</b> {s.item_size && <small style={{ color: '#2563eb' }}>({s.item_size})</small>}
                <div style={{ fontSize: '11px', color: '#64748b' }}>तारीख: {(s.sale_date || s.created_at || '').slice(0, 10)} • Qty: {s.qty} • {s.payment_mode || 'CASH'}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <b style={{ color: '#16a34a', fontSize: '15px' }}>+₹{s.amount}</b>
                {Number(s.profit_amount || 0) !== 0 && <div style={{ fontSize: '11px', color: '#4f46e5', fontWeight: 700 }}>Profit: ₹{s.profit_amount}</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'ledger' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <b style={{ fontSize: '14px', color: '#9a3412' }}>📒 ग्राहकों का उधार खाता (जमा व बाकी हिसाब)</b>
          {customerUdharList.length === 0 && <div style={{ fontSize: '12px', color: '#64748b', background: '#fff', padding: '10px', borderRadius: '10px' }}>अभी किसी ग्राहक पर उधार बाकी नहीं है।</div>}
          {customerUdharList.map(u => (
            <div key={u.id} style={{ background: '#fff7ed', padding: '12px', borderRadius: '12px', border: '1px solid #fed7aa' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <b>{u.customer_name} {u.taken_by_optional && <small style={{ color: '#64748b' }}>(लेने आया: {u.taken_by_optional})</small>}</b>
                <span style={{ fontSize: '12px', color: '#64748b' }}>{(u.sale_date || u.created_at || '').slice(0, 10)}</span>
              </div>
              <div style={{ fontSize: '12px', color: '#334155', marginTop: '4px' }}>सामान: {u.item_name}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #fed7aa', fontSize: '13px' }}>
                <span>कुल: ₹{u.amount} | जमा: ₹{u.paid_amount || 0} | <b style={{ color: '#dc2626' }}>बाकी: ₹{u.pending_amount}</b></span>
                {Number(u.pending_amount) > 0 && <button onClick={() => clearCustomerUdhar(u)} style={{ padding: '4px 10px', borderRadius: '6px', border: 'none', background: '#16a34a', color: '#fff', fontSize: '12px', fontWeight: 700 }}>जमा करें</button>}
              </div>
            </div>
          ))}

          <b style={{ fontSize: '14px', color: '#1e293b', marginTop: '6px' }}>🏭 सप्लायर खरीद व EXP डेट रजिस्टर</b>
          {purchases.map(pur => {
            const prod = products.find(x => x.id === pur.product_id);
            const isExpiring = pur.exp_date && (new Date(pur.exp_date).getTime() - Date.now()) < 30 * 86400000;
            return (
              <div key={pur.id} style={{ background: '#fff', padding: '12px', borderRadius: '12px', border: isExpiring ? '1.5px solid #dc2626' : '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <b>{prod?.product_name || 'Item'} ({pur.quantity_added} पीस)</b>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>{pur.purchase_date}</span>
                </div>
                <div style={{ fontSize: '13px', marginTop: '4px' }}>पार्टी: <b>{pur.supplier_name}</b> | खरीद रेट: ₹{pur.purchase_rate}</div>
                {(pur.mfd_date || pur.exp_date) && (
                  <div style={{ fontSize: '12px', marginTop: '4px', color: isExpiring ? '#dc2626' : '#475569', fontWeight: isExpiring ? 700 : 400 }}>
                    {isExpiring && <AlertTriangle size={12} style={{ display: 'inline' }} />} MFD: {pur.mfd_date || '-'} | EXP: {pur.exp_date || '-'}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f1f5f9', fontSize: '13px' }}>
                  <span>कुल: ₹{pur.total_amount} | दिया: ₹{pur.paid_amount} | <b style={{ color: pur.pending_amount > 0 ? '#dc2626' : '#16a34a' }}>बाकी: ₹{pur.pending_amount}</b></span>
                  {pur.pending_amount > 0 && <button onClick={() => clearPending(pur)} style={{ padding: '4px 10px', borderRadius: '6px', border: 'none', background: '#16a34a', color: '#fff', fontSize: '12px', fontWeight: 700 }}>जमा करें</button>}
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
  const [clientName, setClientName] = useState('');
  const [paidDone, setPaidDone] = useState(false);

  const [custCart, setCustCart] = useState<any[]>([]);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      if (!supabase) return;
      const { data: s } = await supabase.from('shop_accounts').select('*').eq('shop_slug', slug).single();
      setShop(s);
      if (s) {
        const { data: p } = await supabase.from('shop_products').select('*').eq('shop_owner_id', s.owner_user_id).eq('is_active', true).order('product_name');
        setProducts(p || []);
      }
      setLoading(false);
    }
    load();
  }, [slug]);

  if (loading) return <div className="center-screen"><div className="spinner" /></div>;
  if (!shop) return <div style={{ padding: '40px', textAlign: 'center' }}><h3>यह कैटलॉग उपलब्ध नहीं है</h3></div>;

  if (isConsultCategory(shop.shop_category)) {
    const fee = Number(shop.consultation_fee || 0);
    const upiLink = shop.upi_id && fee > 0 ? `upi://pay?pa=${encodeURIComponent(shop.upi_id)}&pn=${encodeURIComponent(shop.shop_name)}&am=${fee}&cu=INR` : '';
    async function confirmConsultPay() {
      setPaidDone(true);
      if (fee > 0 && supabase) {
        await supabase.from('shop_daily_sales').insert({
          shop_owner_id: shop.owner_user_id,
          item_name: clientName.trim() || 'Online Client',
          item_size: 'Paid Consultation Link',
          qty: 1,
          amount: fee
        });
      }
    }
    return (
      <div style={{ maxWidth: '460px', margin: '0 auto', padding: '18px', fontFamily: 'sans-serif', background: '#0f172a', minHeight: '100vh', color: '#fff' }}>
        <SupportBanner />
        <div style={{ width: '100%', background: '#1e293b', padding: '22px', borderRadius: '22px', border: '1px solid #334155', textAlign: 'center' }}>
          <span style={{ padding: '3px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 800, background: '#1d4ed8', color: '#fff' }}>{shop.shop_category}</span>
          <h2 style={{ margin: '10px 0 6px', fontSize: '24px' }}>{shop.shop_name}</h2>
          <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#cbd5e1' }}>सलाह / अप्वाइंटमेंट के लिए फीस जमा करें</p>
          <div style={{ fontSize: '26px', fontWeight: 900, color: '#4ade80', marginBottom: '12px' }}>Fee: ₹{fee}</div>
          <input placeholder="अपना नाम लिखें *" value={clientName} onChange={e => setClientName(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #475569', marginBottom: '10px', boxSizing: 'border-box' }} />
          {upiLink ? (
            <a href={upiLink} onClick={confirmConsultPay} style={{ display: 'block', padding: '12px', borderRadius: '12px', background: '#16a34a', color: '#fff', fontWeight: 800, textDecoration: 'none' }}>
              💳 Pay ₹{fee} Now (UPI / GPay / PhonePe)
            </a>
          ) : (
            <button onClick={confirmConsultPay} style={{ width: '100%', padding: '12px', borderRadius: '12px', background: '#16a34a', color: '#fff', fontWeight: 800, border: 'none' }}>
              ✅ पेमेंट कन्फर्म करें (₹{fee})
            </button>
          )}
          {paidDone && (
            <div style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid #22c55e', padding: '12px', borderRadius: '12px', marginTop: '12px' }}>
              <b style={{ display: 'block', color: '#4ade80', marginBottom: '6px' }}>✅ फीस दर्ज हो गई है! अब नीचे कॉल करें:</b>
              {shop.owner_mobile && <a href={`tel:${shop.owner_mobile}`} style={{ display: 'inline-flex', padding: '8px 16px', borderRadius: '8px', background: '#2563eb', color: '#fff', textDecoration: 'none', fontWeight: 700 }}>📞 Call Now</a>}
            </div>
          )}
        </div>
      </div>
    );
  }

  const list = products.filter(p => p.product_name.toLowerCase().includes(q.toLowerCase()));
  const cartTotal = custCart.reduce((s, i) => s + Number(i.selling_price || 0) * i.orderQty, 0);
  const custUpiUri = shop.upi_id && cartTotal > 0 ? `upi://pay?pa=${shop.upi_id}&pn=${encodeURIComponent(shop.shop_name)}&am=${cartTotal}&cu=INR` : '';
  const custQrImg = custUpiUri ? `https://qrserver.com{encodeURIComponent(custUpiUri)}` : '';

  async function placeCustomerOnlineOrder() {
    if (custCart.length === 0 || !supabase) return;
    for (const item of custCart) {
      const updatedStock = Math.max(0, Number(item.current_stock) - item.orderQty);
      await supabase.from('shop_products').update({ current_stock: updatedStock }).eq('id', item.id);
    }
    const orderSummary = custCart.map(i => `${i.product_name} (${i.orderQty} x ${i.item_size || 'PC'})`).join(', ');
    await supabase.from('shop_daily_sales').insert({
      shop_owner_id: shop.owner_user_id,
      item_name: orderSummary,
      item_size: 'Online Link Order',
      qty: custCart.reduce((s, i) => s + i.orderQty, 0),
      amount: cartTotal,
      payment_mode: 'ONLINE',
      customer_name: clientName.trim() || 'Online Customer'
    });
    setOrderSuccess(true);
    setCustCart([]);
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '14px', fontFamily: 'sans-serif', background: '#f8fafc', minHeight: '100vh' }}>
      <SupportBanner />
      <div style={{ background: '#0f172a', color: '#fff', padding: '18px', borderRadius: '16px', textAlign: 'center', marginBottom: '14px' }}>
        <Store size={28} style={{ margin: '0 auto 6px', color: '#38bdf8' }} />
        <h2 style={{ margin: 0, fontSize: '20px' }}>{shop.shop_name}</h2>
        <small style={{ color: '#94a3b8' }}>{shop.shop_category} • डिजिटल रेट लिस्ट और ऑर्डर</small>
      </div>

      <div style={{ position: 'relative', marginBottom: '14px' }}>
        <Search size={17} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
        <input placeholder="सामान का नाम खोजें..." value={q} onChange={e => setQ(e.target.value)} style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
      </div>

      {custCart.length > 0 && (
        <div style={{ background: '#fff', padding: '14px', borderRadius: '14px', border: '2px solid #2563eb', marginBottom: '14px' }}>
          <b style={{ fontSize: '14px', color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '6px' }}><ShoppingCart size={16} /> आपका चुना हुआ सामान ({custCart.length})</b>
          {custCart.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span>{item.product_name} ({item.item_size || 'PC'}) x {item.orderQty}</span>
              <b>₹{item.selling_price * item.orderQty}</b>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 800, color: '#16a34a', marginTop: '8px' }}>
            <span>कुल पेमेंट अमाउंट:</span>
            <span>₹{cartTotal}</span>
          </div>
          <input placeholder="आपका नाम (Optional)" value={clientName} onChange={e => setClientName(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', marginTop: '8px', boxSizing: 'border-box', fontSize: '12px' }} />
          {custQrImg && (
            <div style={{ textAlign: 'center', marginTop: '10px', background: '#f8fafc', padding: '10px', borderRadius: '10px' }}>
              <img src={custQrImg} alt="UPI QR" style={{ width: '150px', height: '150px', margin: '0 auto' }} />
              <div style={{ fontSize: '12px', fontWeight: 700, marginTop: '4px' }}>QR स्कैन करें या नीचे बटन से ₹{cartTotal} पे करें</div>
            </div>
          )}
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
            {custUpiUri && (
              <a href={custUpiUri} onClick={placeCustomerOnlineOrder} style={{ flex: 1, textAlign: 'center', background: '#16a34a', color: '#fff', padding: '10px', borderRadius: '10px', fontWeight: 700, fontSize: '13px', textDecoration: 'none' }}>
                💳 UPI से ₹{cartTotal} पे करें
              </a>
            )}
            <button onClick={placeCustomerOnlineOrder} style={{ flex: 1, background: '#2563eb', color: '#fff', padding: '10px', borderRadius: '10px', fontWeight: 700, fontSize: '13px', border: 'none' }}>
              ✅ ऑर्डर कन्फर्म करें
            </button>
          </div>
        </div>
      )}

      {orderSuccess && (
        <div style={{ background: '#dcfce7', border: '1px solid #16a34a', color: '#166534', padding: '12px', borderRadius: '12px', marginBottom: '14px', fontSize: '13px', fontWeight: 700 }}>
          ✅ आपका ऑर्डर और सामान की लिस्ट दुकानदार को भेज दी गई है!
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        {list.map(p => {
          const inStock = Number(p.current_stock) > 0;
          const hasDiscount = Number(p.mrp) > Number(p.selling_price);
          return (
            <div key={p.id} style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {p.image_url && <img src={p.image_url} alt={p.product_name} style={{ width: '100%', height: '120px', objectFit: 'cover' }} />}
              <div style={{ padding: '10px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <b style={{ fontSize: '14px', color: '#0f172a' }}>{p.product_name}</b>
                             {p.item_size && <div style={{ fontSize: '11px', color: '#2563eb', fontWeight: 700, marginTop: '2px' }}>{p.item_size}</div>}
                </div>
                <div style={{ marginTop: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '6px' }}>
                    <b style={{ fontSize: '16px', color: '#16a34a' }}>₹{p.selling_price}</b>
                    {hasDiscount && <small style={{ textDecoration: 'line-through', color: '#94a3b8' }}>₹{p.mrp}</small>}
                  </div>
                  {inStock ? (
                    <button
                      onClick={() => {
                        setOrderSuccess(false);
                        const ex = custCart.find(c => c.id === p.id);
                        if (ex) setCustCart(custCart.map(c => c.id === p.id ? { ...c, orderQty: c.orderQty + 1 } : c));
                        else setCustCart([...custCart, { ...p, orderQty: 1 }]);
                      }}
                      style={{ width: '100%', padding: '6px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '12px', fontWeight: 700 }}
                    >
                      + ऑर्डर में जोड़ें
                    </button>
                  ) : (
                    <span style={{ display: 'inline-block', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', background: '#fee2e2', color: '#dc2626', fontWeight: 700 }}>Out of Stock</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
