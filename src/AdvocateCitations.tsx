import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { BookOpen, Search, ExternalLink, BookmarkPlus, Trash2, Scale } from 'lucide-react';

export default function AdvocateCitations({ ownerUserId }: { ownerUserId: string }) {
  const [query, setQuery] = useState('');
  const [courtFilter, setCourtFilter] = useState('Supreme Court & All High Courts');
  const [savedList, setSavedList] = useState<any[]>([]);

  // पसंदीदा Citation सेव करने के लिए स्टेट
  const [cTitle, setCTitle] = useState('');
  const [cCourt, setCCourt] = useState('Supreme Court of India');
  const [cSection, setCSection] = useState('');
  const [cUrl, setCUrl] = useState('');
  const [cNotes, setCNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSaved();
  }, [ownerUserId]);

  async function loadSaved() {
    if (!supabase || !ownerUserId) return;
    const { data } = await supabase
      .from('advocate_saved_citations')
      .select('*')
      .eq('shop_owner_id', ownerUserId)
      .order('created_at', { ascending: false });
    setSavedList(data || []);
  }

  function searchAllIndia(portal: 'kanoon' | 'escr' | 'google') {
    if (!query.trim()) {
      alert('कृपया कोई धारा, केस का नाम या विषय लिखें (जैसे: 138 NI Act, 498A Bail, BNS 103)');
      return;
    }
    const courtPrefix = courtFilter === 'Supreme Court & All High Courts' ? '' : `${courtFilter} `;
    const fullQ = encodeURIComponent(`${courtPrefix}${query.trim()}`);
    if (portal === 'kanoon') {
      window.open(`https://indiankanoon.org{fullQ}`, '_blank');
    } else if (portal === 'escr') {
      window.open(`https://ecourts.gov.in`, '_blank');
    } else {
      window.open(`https://google.com{fullQ}+judgment+citation`, '_blank');
    }
  }

  async function saveCitation(e: any) {
    e.preventDefault();
    if (!cTitle.trim() || !supabase) return;
    setSaving(true);
    await supabase.from('advocate_saved_citations').insert({
      shop_owner_id: ownerUserId,
      citation_title: cTitle.trim(),
      court_name: cCourt,
      section_topic: cSection.trim(),
      judgment_url: cUrl.trim(),
      key_notes: cNotes.trim(),
    });
    setCTitle('');
    setCSection('');
    setCUrl('');
    setCNotes('');
    setSaving(false);
    alert('✅ Citation आपकी लाइब्रेरी में सेव हो गया!');
    loadSaved();
  }

  async function deleteCitation(id: string) {
    if (!confirm('क्या आप इस Citation को हटाना चाहते हैं?')) return;
    await supabase!.from('advocate_saved_citations').delete().eq('id', id);
    loadSaved();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* All India Citation Search Box */}
      <div style={{ background: '#0f172a', color: '#fff', padding: '14px', borderRadius: '14px' }}>
        <b style={{ fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px', color: '#fde047', marginBottom: '8px' }}>
          <BookOpen size={18} /> All India Citation & Case Law Finder
        </b>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <select
            value={courtFilter}
            onChange={(e) => setCourtFilter(e.target.value)}
            style={{ padding: '9px', borderRadius: '8px', border: '1px solid #334155', background: '#1e293b', color: '#fff', fontSize: '12px', fontWeight: 700 }}
          >
            <option value="Supreme Court & All High Courts">🇮🇳 सुप्रीम कोर्ट व सभी हाई कोर्ट (All India)</option>
            <option value="Supreme Court of India">⚖️ Supreme Court of India</option>
            <option value="Punjab and Haryana High Court">🏛️ Punjab & Haryana High Court</option>
            <option value="Delhi High Court">🏛️ Delhi High Court</option>
            <option value="Allahabad High Court">🏛️ Allahabad High Court</option>
            <option value="Rajasthan High Court">🏛️ Rajasthan High Court</option>
          </select>

          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '11px', color: '#94a3b8' }} />
            <input
              placeholder="धारा या विषय लिखें (उदा. 138 NI Act, 498A Bail, BNS 103, Land)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ width: '100%', padding: '9px 10px 9px 32px', borderRadius: '8px', border: 'none', fontSize: '13px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button onClick={() => searchAllIndia('kanoon')} style={{ flex: 1, minWidth: '130px', padding: '9px', borderRadius: '8px', border: 'none', background: '#16a34a', color: '#fff', fontWeight: 700, fontSize: '12px' }}>
              🔍 Indian Kanoon Citations ↗
            </button>
            <button onClick={() => searchAllIndia('escr')} style={{ flex: 1, minWidth: '130px', padding: '9px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: '12px' }}>
              🏛️ Supreme Court e-SCR ↗
            </button>
            <button onClick={() => searchAllIndia('google')} style={{ flex: 1, minWidth: '110px', padding: '9px', borderRadius: '8px', border: 'none', background: '#ea580c', color: '#fff', fontWeight: 700, fontSize: '12px' }}>
              🌐 Web Judgments ↗
            </button>
          </div>
        </div>
      </div>

      {/* महत्वपूर्ण Citation सेव करने का फॉर्म */}
      <form onSubmit={saveCitation} style={{ background: '#fff', padding: '14px', borderRadius: '12px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <b style={{ fontSize: '14px', color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <BookmarkPlus size={16} /> जरूरी Citation / जजमेंट अपनी लाइब्रेरी में सेव करें
        </b>
        <input placeholder="केस का नाम व Citation नं (उदा. Lalita Kumari vs Govt of UP - 2014) *" value={cTitle} onChange={(e) => setCTitle(e.target.value)} required style={{ padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
        <div style={{ display: 'flex', gap: '8px' }}>
          <select value={cCourt} onChange={(e) => setCCourt(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 600 }}>
            <option value="Supreme Court of India">Supreme Court of India</option>
            <option value="Punjab & Haryana High Court">Punjab & Haryana High Court</option>
            <option value="Other High Court">Other High Court</option>
          </select>
          <input placeholder="धारा / Act (जैसे: Sec 138 / BNS)" value={cSection} onChange={(e) => setCSection(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
        </div>
        <input placeholder="जजमेंट लिंक (URL - Optional)" value={cUrl} onChange={(e) => setCUrl(e.target.value)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
        <input placeholder="मुख्य बात / बहस का पॉइंट (Notes)" value={cNotes} onChange={(e) => setCNotes(e.target.value)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
        <button className="primary-btn" disabled={saving} style={{ padding: '9px', fontSize: '13px' }}>
          {saving ? 'Saving...' : '💾 Citation सेव करें'}
        </button>
      </form>

      {/* सेव किए गए Citations की लिस्ट */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <b style={{ fontSize: '14px', color: '#0f172a' }}>📚 मेरी सेव की हुई Citations लाइब्रेरी ({savedList.length})</b>
        {savedList.map((item) => (
          <div key={item.id} style={{ background: '#fff', padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <b style={{ fontSize: '14px', color: '#1e3a8a' }}><Scale size={14} style={{ display: 'inline', marginRight: '4px' }} />{item.citation_title}</b>
                <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700, marginTop: '2px' }}>
                  {item.court_name} {item.section_topic && `• ${item.section_topic}`}
                </div>
              </div>
              <button onClick={() => deleteCitation(item.id)} style={{ background: 'none', border: 'none', color: '#dc2626' }}>
                <Trash2 size={15} />
              </button>
            </div>
            {item.key_notes && <div style={{ fontSize: '12px', color: '#334155', marginTop: '5px', background: '#f8fafc', padding: '6px 8px', borderRadius: '6px' }}>{item.key_notes}</div>}
            {item.judgment_url && (
              <a href={item.judgment_url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '6px', fontSize: '11px', color: '#2563eb', fontWeight: 700 }}>
                पूरा जजमेंट खोलें <ExternalLink size={11} />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
                                                                                                            }
