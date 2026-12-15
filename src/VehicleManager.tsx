import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Car, ShieldCheck, AlertTriangle, ExternalLink, Search, MessageCircle, Trash2 } from 'lucide-react';

export default function VehicleManager({ ownerUserId }: { ownerUserId: string }) {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerMobile, setOwnerMobile] = useState('');
  const [rcDetails, setRcDetails] = useState('');
  const [insType, setInsType] = useState('Full / Comprehensive');
  const [insExpiry, setInsExpiry] = useState('');
  const [pucExpiry, setPucExpiry] = useState('');
  const [challanAmt, setChallanAmt] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadVehicles();
  }, [ownerUserId]);

  async function loadVehicles() {
    if (!supabase || !ownerUserId) return;
    const { data } = await supabase
      .from('shop_vehicles')
      .select('*')
      .eq('shop_owner_id', ownerUserId)
      .order('created_at', { ascending: false });
    setVehicles(data || []);
  }

  async function addVehicle(e: any) {
    e.preventDefault();
    if (!vehicleNo.trim() || !ownerName.trim() || !supabase) return;
    setSaving(true);
    await supabase.from('shop_vehicles').insert({
      shop_owner_id: ownerUserId,
      vehicle_no: vehicleNo.trim().toUpperCase(),
      owner_name: ownerName.trim(),
      owner_mobile: ownerMobile.trim(),
      rc_details: rcDetails.trim(),
      insurance_type: insType,
      insurance_expiry: insExpiry,
      pollution_expiry: pucExpiry,
      pending_challan_amt: Number(challanAmt || 0),
    });
    setVehicleNo('');
    setOwnerName('');
    setOwnerMobile('');
    setRcDetails('');
    setInsExpiry('');
    setPucExpiry('');
    setChallanAmt('');
    setSaving(false);
    alert('✅ वाहन और RC / बीमा / PUC रिकॉर्ड सेव हो गया!');
    loadVehicles();
  }

  async function deleteVehicle(id: string) {
    if (!confirm('क्या आप इस वाहन का रिकॉर्ड हटाना चाहते हैं?')) return;
    await supabase!.from('shop_vehicles').delete().eq('id', id);
    loadVehicles();
  }

  function copyAndOpen(vNo: string, url: string, msg: string) {
    navigator.clipboard?.writeText(vNo);
    alert(`गाड़ी नंबर ${vNo} कॉपी हो गया है! ${msg}`);
    window.open(url, '_blank');
  }

  const filtered = vehicles.filter(
    (v) =>
      v.vehicle_no.toLowerCase().includes(search.toLowerCase()) ||
      v.owner_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* सरकारी पोर्टल शॉर्टकट बार */}
      <div style={{ background: '#0f172a', color: '#fff', padding: '12px', borderRadius: '12px' }}>
        <b style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', color: '#38bdf8' }}>
          <Car size={17} /> RTO सेवा केंद्र: चालान Pay, सरकारी बीमा व PUC
        </b>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <a href="https://parivahan.gov.in" target="_blank" rel="noreferrer" style={{ flex: 1, minWidth: '120px', textAlign: 'center', background: '#dc2626', color: '#fff', padding: '8px', borderRadius: '8px', fontSize: '11px', fontWeight: 700, textDecoration: 'none' }}>
            🚨 e-Challan Check & Pay ↗
          </a>
          <a href="https://parivahan.gov.in" target="_blank" rel="noreferrer" style={{ flex: 1, minWidth: '120px', textAlign: 'center', background: '#16a34a', color: '#fff', padding: '8px', borderRadius: '8px', fontSize: '11px', fontWeight: 700, textDecoration: 'none' }}>
            🌫️ Pollution (PUC) Status ↗
          </a>
          <a href="https://parivahan.gov.in" target="_blank" rel="noreferrer" style={{ flex: 1, minWidth: '120px', textAlign: 'center', background: '#2563eb', color: '#fff', padding: '8px', borderRadius: '8px', fontSize: '11px', fontWeight: 700, textDecoration: 'none' }}>
            🪪 RC मालिक स्टेटस ↗
          </a>
        </div>

        {/* चारों सरकारी बीमा कंपनियाँ (Full & 3rd Party) */}
        <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #334155' }}>
          <small style={{ color: '#fde047', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
            🛡️ सरकारी बीमा कंपनियाँ (Full / Comprehensive & 3rd Party):
          </small>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            <a href="https://nic.co.in" target="_blank" rel="noreferrer" style={{ background: '#1e293b', color: '#fff', padding: '6px 8px', borderRadius: '6px', fontSize: '11px', textDecoration: 'none', border: '1px solid #475569' }}>
              🏛️ National Insurance ↗
            </a>
            <a href="https://newindia.co.in" target="_blank" rel="noreferrer" style={{ background: '#1e293b', color: '#fff', padding: '6px 8px', borderRadius: '6px', fontSize: '11px', textDecoration: 'none', border: '1px solid #475569' }}>
              🏛️ New India Assurance ↗
            </a>
            <a href="https://orientalinsurance.org.in" target="_blank" rel="noreferrer" style={{ background: '#1e293b', color: '#fff', padding: '6px 8px', borderRadius: '6px', fontSize: '11px', textDecoration: 'none', border: '1px solid #475569' }}>
              🏛️ Oriental Insurance ↗
            </a>
            <a href="https://uiic.co.in" target="_blank" rel="noreferrer" style={{ background: '#1e293b', color: '#fff', padding: '6px 8px', borderRadius: '6px', fontSize: '11px', textDecoration: 'none', border: '1px solid #475569' }}>
              🏛️ United India Insurance ↗
            </a>
          </div>
        </div>
      </div>

      {/* नया वाहन जोड़ने का फॉर्म */}
      <form onSubmit={addVehicle} style={{ background: '#fff', padding: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <b style={{ fontSize: '14px', color: '#1e3a8a' }}>➕ नया वाहन (RC, बीमा, प्रदूषण व चालान) जोड़ें</b>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input placeholder="गाड़ी नंबर (उदा. HR24AB1234) *" value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value)} required style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1', textTransform: 'uppercase', fontWeight: 700 }} />
          <input placeholder="RC मालिक का नाम *" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input placeholder="मालिक मोबाइल नं" value={ownerMobile} onChange={(e) => setOwnerMobile(e.target.value)} style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
          <input placeholder="वाहन मॉडल / RC विवरण" value={rcDetails} onChange={(e) => setRcDetails(e.target.value)} style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select value={insType} onChange={(e) => setInsType(e.target.value)} style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1', fontWeight: 600 }}>
            <option value="Full / Comprehensive">Full (Comprehensive) बीमा</option>
            <option value="3rd Party Only">3rd Party बीमा</option>
          </select>
          <input type="number" placeholder="पेंडिंग चालान (₹)" value={challanAmt} onChange={(e) => setChallanAmt(e.target.value)} style={{ flex: 1, padding: '9px', borderRadius: '8px', border: '1px solid #fca5a5' }} />
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ flex: 1 }}>
            <small>बीमा (Insurance) Expiry:</small>
            <input type="date" value={insExpiry} onChange={(e) => setInsExpiry(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
          </div>
          <div style={{ flex: 1 }}>
            <small>प्रदूषण (Pollution) Expiry:</small>
            <input type="date" value={pucExpiry} onChange={(e) => setPucExpiry(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
          </div>
        </div>
        <button className="primary-btn" disabled={saving} style={{ padding: '10px' }}>
          {saving ? 'Saving...' : '✅ वाहन रिकॉर्ड सेव करें'}
        </button>
      </form>

      {/* सर्च बॉक्स */}
      <div style={{ position: 'relative' }}>
        <Search size={16} style={{ position: 'absolute', left: '10px', top: '11px', color: '#94a3b8' }} />
        <input placeholder="गाड़ी नंबर या मालिक के नाम से खोजें..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: '9px 10px 9px 32px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
      </div>

      {/* सेव किए गए वाहनों की लिस्ट */}
      {filtered.map((v) => {
        const waMsg = encodeURIComponent(
          `नमस्ते ${v.owner_name} जी! आपकी गाड़ी *${v.vehicle_no}* की जानकारी:\n• बीमा (${v.insurance_type}) Expiry: ${v.insurance_expiry || 'Check करें'}\n• प्रदूषण (PUC) Expiry: ${v.pollution_expiry || 'Check करें'}${Number(v.pending_challan_amt) > 0 ? `\n• पेंडिंग चालान: ₹${v.pending_challan_amt}` : ''}\nरिन्यू या चालान भरने के लिए संपर्क करें।`
        );
        return (
          <div key={v.id} style={{ background: '#fff', padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                 <div>
                <b style={{ fontSize: '16px', color: '#0f172a', background: '#fef08a', padding: '2px 8px', borderRadius: '6px' }}>{v.vehicle_no}</b>
                <span style={{ marginLeft: '8px', fontWeight: 700, fontSize: '14px' }}>{v.owner_name}</span>
              </div>
              <button onClick={() => deleteVehicle(v.id)} style={{ background: 'none', border: 'none', color: '#dc2626' }}>
                <Trash2 size={15} />
              </button>
            </div>
            <div style={{ fontSize: '12px', color: '#475569', marginTop: '5px' }}>
              RC: <b>{v.rc_details || '-'}</b> | बीमा: <b>{v.insurance_type}</b> (Exp: <b style={{ color: '#2563eb' }}>{v.insurance_expiry || '-'}</b>) | PUC Exp: <b style={{ color: '#16a34a' }}>{v.pollution_expiry || '-'}</b>
            </div>
            {Number(v.pending_challan_amt) > 0 && (
              <div style={{ fontSize: '12px', color: '#dc2626', fontWeight: 700, marginTop: '4px' }}>
                <AlertTriangle size={13} style={{ display: 'inline' }} /> पेंडिंग चालान: ₹{v.pending_challan_amt}
              </div>
            )}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
              <button onClick={() => copyAndOpen(v.vehicle_no, 'https://parivahan.gov.in', 'सीधा पोर्टल पर पेस्ट करके चालान देखें व Pay करें।')} style={{ flex: 1, padding: '6px', borderRadius: '6px', border: 'none', background: '#dc2626', color: '#fff', fontSize: '11px', fontWeight: 700 }}>
                🚨 चालान Check & Pay <ExternalLink size={11} style={{ display: 'inline' }} />
              </button>
              <button onClick={() => copyAndOpen(v.vehicle_no, 'https://nic.co.in', 'सरकारी बीमा पोर्टल खुल रहा है।')} style={{ flex: 1, padding: '6px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '11px', fontWeight: 700 }}>
                <ShieldCheck size={12} style={{ display: 'inline' }} /> सरकारी बीमा
              </button>
              {v.owner_mobile && (
                <a href={`https://wa.me{v.owner_mobile.replace(/\D/g, '').slice(-10)}?text=${waMsg}`} target="_blank" rel="noreferrer" style={{ padding: '6px 10px', borderRadius: '6px', background: '#16a34a', color: '#fff', fontSize: '11px', fontWeight: 700, textDecoration: 'none' }}>
                  <MessageCircle size={12} style={{ display: 'inline' }} /> WhatsApp
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
