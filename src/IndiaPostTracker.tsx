import React, { useState, useEffect } from 'react';
import { Package, ExternalLink, Copy, Check, Trash2, ChevronDown, ChevronUp, Share2 } from 'lucide-react';

interface PostRecord {
  id: string;
  clientName: string;
  trackingNo: string;
  purpose: string;
  date: string;
  status?: 'IN_TRANSIT' | 'DELIVERED';
}

export default function IndiaPostTracker() {
  const [isOpen, setIsOpen] = useState(false);
  const [trackingNo, setTrackingNo] = useState('');
  const [clientName, setClientName] = useState('');
  const [purpose, setPurpose] = useState('Legal Notice (Speed Post)');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [records, setRecords] = useState<PostRecord[]>([]);

  const STORAGE_KEY = 'ravkirkesh_indiapost_records';

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setRecords(JSON.parse(saved));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const saveToStorage = (updated: PostRecord[]) => {
    setRecords(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleTrackIndiaPost = (numToTrack?: string) => {
    const cleanNo = (numToTrack || trackingNo).trim().toUpperCase();
    if (!cleanNo) {
      alert('कृपया पहले Speed Post / Consignment नंबर डालें।');
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cleanNo).catch(() => {});
    }
    window.open('https://indiapost.gov.in', '_blank');
  };

  const handleDirectAutoTrack = (numToTrack?: string) => {
    const cleanNo = (numToTrack || trackingNo).trim().toUpperCase();
    if (!cleanNo) {
      alert('कृपया पहले Speed Post / Consignment नंबर डालें।');
      return;
    }
    window.open('https://17track.net' + encodeURIComponent(cleanNo), '_blank');
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNo = trackingNo.trim().toUpperCase();
    if (!cleanNo) {
      alert('Consignment नंबर लिखना जरूरी है।');
      return;
    }
    const newItem: PostRecord = {
      id: Date.now().toString(),
      clientName: clientName.trim() || 'Client / Opposite Party',
      trackingNo: cleanNo,
      purpose: purpose.trim() || 'Speed Post',
      date: new Date().toLocaleDateString('en-IN'),
      status: 'IN_TRANSIT',
    };
    saveToStorage([newItem, ...records]);
    setClientName('');
    setTrackingNo('');
  };

  const toggleStatus = (id: string) => {
    const updated = records.map((r) =>
      r.id === id
        ? { ...r, status: r.status === 'DELIVERED' ? ('IN_TRANSIT' as const) : ('DELIVERED' as const) }
        : r
    );
    saveToStorage(updated);
  };

  const handleDelete = (id: string) => {
    const updated = records.filter((r) => r.id !== id);
    saveToStorage(updated);
  };

  const handleCopy = (no: string, id: string) => {
    navigator.clipboard.writeText(no);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleWhatsAppShare = (item: PostRecord) => {
    const msg =
      `नमस्ते, ${item.clientName} से संबंधित दस्तावेज़ (${item.purpose}) India Post द्वारा भेज दिया गया है।\n` +
      `Consignment No.: ${item.trackingNo}\n` +
      `दिनांक: ${item.date}\n` +
      `ट्रैक करें: https://indiapost.gov.in`;
    window.open('https://wa.me' + encodeURIComponent(msg), '_blank');
  };

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1.5px solid #dc2626',
        borderRadius: '14px',
        marginTop: '12px',
        marginBottom: '12px',
        overflow: 'hidden',
      }}
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(90deg, #991b1b 0%, #dc2626 100%)',
          color: '#fff',
          padding: '11px 14px',
          cursor: 'pointer',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Package size={19} color="#fde047" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '13.5px' }}>
              India Post Speed Post ट्रैकर (डाक स्टेटस व रसीद रिकॉर्ड)
            </div>
            <div style={{ fontSize: '11px', color: '#fee2e2' }}>
              नोटिस / समन की लाइव डिलीवरी चेक करें व नंबर सेव रखें
            </div>
          </div>
        </div>
        {isOpen ? <ChevronUp size={19} /> : <ChevronDown size={19} />}
      </div>

      {isOpen && (
        <div style={{ padding: '12px' }}>
          <form onSubmit={handleSaveRecord} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              type="text"
              value={trackingNo}
              onChange={(e) => setTrackingNo(e.target.value.toUpperCase())}
              placeholder="Consignment No. (जैसे EH123456789IN) *"
              style={{
                width: '100%',
                padding: '9px 10px',
                borderRadius: '8px',
                border: '1.5px solid #94a3b8',
                fontSize: '13.5px',
                fontWeight: 700,
                boxSizing: 'border-box',
              }}
            />

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleTrackIndiaPost()}
                style={{
                  flex: 1,
                  minWidth: '140px',
                  background: '#dc2626',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 10px',
                  fontWeight: 700,
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                }}
              >
                🇮🇳 India Post Official <ExternalLink size={13} />
              </button>

              <button
                type="button"
                onClick={() => handleDirectAutoTrack()}
                style={{
                  flex: 1,
                  minWidth: '140px',
                  background: '#1e3a8a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 10px',
                  fontWeight: 700,
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                }}
              >
                ⚡ Direct Auto-Track <ExternalLink size={13} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="किसे भेजा (Client / Party Name)"
                style={{
                  flex: 1,
                  minWidth: '130px',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '12.5px',
                }}
              />
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="विषय (Legal Notice / Summon)"
                style={{
                  flex: 1,
                  minWidth: '130px',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '12.5px',
                }}
              />
              <button
                type="submit"
                style={{
                  background: '#0f172a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                }}
              >
                + सेव रखें
              </button>
            </div>
          </form>

          {records.length > 0 && (
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>
                सेव की गई डाक रसीदें ({records.length}):
              </div>
              {records.map((item) => {
                const isDelivered = item.status === 'DELIVERED';
                return (
                  <div
                    key={item.id}
                    style={{
                      background: isDelivered ? '#f0fdf4' : '#fef2f2',
                      border: `1px solid ${isDelivered ? '#86efac' : '#fecaca'}`,
                      borderRadius: '10px',
                      padding: '9px 10px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '6px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: '13px', color: isDelivered ? '#166534' : '#991b1b' }}>
                          {item.trackingNo}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleStatus(item.id)}
                                    style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '99px',
                            border: 'none',
                            background: isDelivered ? '#16a34a' : '#f59e0b',
                            color: '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          {isDelivered ? 'Delivered' : 'In Transit'}
                        </button>
                      </div>
                      <div style={{ fontSize: '12px', color: '#1e293b', marginTop: '2px' }}>
                        {item.clientName} • {item.purpose} ({item.date})
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        type="button"
                        onClick={() => handleTrackIndiaPost(item.trackingNo)}
                        style={miniBtn('#dc2626')}
                      >
                        Track
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.trackingNo, item.id)}
                        style={miniBtn('#334155')}
                      >
                        {copiedId === item.id ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleWhatsAppShare(item)}
                        style={miniBtn('#16a34a')}
                      >
                        <Share2 size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        style={miniBtn('#64748b')}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const miniBtn = (bg: string): React.CSSProperties => ({
  background: bg,
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  padding: '5px 8px',
  fontSize: '11px',
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  cursor: 'pointer',
});

