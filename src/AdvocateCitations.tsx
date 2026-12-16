import React, { useState } from 'react';
import { Search, BookOpen, Copy, Check, Mic, ExternalLink } from 'lucide-react';

interface LawItem {
  cat: string;
  section: string;
  title: string;
  summary: string;
  punishment: string;
}

const ALL_LAWS: LawItem[] = [
  { cat: 'BNS / IPC', section: 'BNS 103 (Old IPC 302)', title: 'हत्या की सजा (Murder)', summary: 'जानबूझकर किसी की हत्या करना।', punishment: 'मृत्युदंड या आजीवन कारावास + जुर्माना (गैर-जमानती)' },
  { cat: 'BNS / IPC', section: 'BNS 105 (Old IPC 304)', title: 'गैर-इरादतन हत्या (Culpable Homicide)', summary: 'बिना पूर्व इरादे के ऐसा कार्य जिससे मृत्यु हो जाए।', punishment: 'आजीवन कारावास या 10 वर्ष तक कैद' },
  { cat: 'BNS / IPC', section: 'BNS 109 (Old IPC 307)', title: 'हत्या का प्रयास (Attempt to Murder)', summary: 'जान से मारने की नीयत से हमला करना।', punishment: '10 वर्ष से आजीवन कारावास तक' },
  { cat: 'BNS / IPC', section: 'BNS 115 (Old IPC 323)', title: 'स्वेच्छा से चोट पहुंचाना (Simple Hurt)', summary: 'मारपीट या साधारण चोट पहुंचाना।', punishment: '1 वर्ष तक कैद या ₹10,000 जुर्माना (जमानती)' },
  { cat: 'BNS / IPC', section: 'BNS 117 (Old IPC 325)', title: 'गंभीर चोट पहुंचाना (Grievous Hurt)', summary: 'हड्डी तोड़ना या गंभीर शारीरिक नुकसान पहुंचाना।', punishment: '7 वर्ष तक कैद + जुर्माना' },
  { cat: 'BNS / IPC', section: 'BNS 118 (Old IPC 324/326)', title: 'खतरनाक हथियार से चोट', summary: 'धारदार या खतरनाक हथियार से चोट पहुंचाना।', punishment: '3 वर्ष से आजीवन कारावास तक' },
  { cat: 'BNS / IPC', section: 'BNS 64 (Old IPC 376)', title: 'दुष्कर्म (Rape)', summary: 'सहमति के बिना या नाबालिग के साथ यौन अपराध।', punishment: 'न्यूनतम 10 वर्ष से आजीवन कारावास / मृत्युदंड' },
  { cat: 'BNS / IPC', section: 'BNS 74 (Old IPC 354)', title: 'महिला की लज्जा भंग (Assault on Woman)', summary: 'महिला के साथ छेड़छाड़ या अभद्र व्यवहार।', punishment: '1 से 5 वर्ष तक कैद + जुर्माना' },
  { cat: 'BNS / IPC', section: 'BNS 85 (Old IPC 498A)', title: 'दहेज व क्रूरता (Cruelty by Husband)', summary: 'विवाहिता के साथ पति या ससुराल वालों द्वारा प्रताड़ना।', punishment: '3 वर्ष तक कैद + जुर्माना' },
  { cat: 'BNS / IPC', section: 'BNS 80 (Old IPC 304B)', title: 'दहेज मृत्यु (Dowry Death)', summary: 'विवाह के 7 वर्ष के भीतर दहेज प्रताड़ना से मृत्यु।', punishment: 'न्यूनतम 7 वर्ष से आजीवन कारावास' },
  { cat: 'BNS / IPC', section: 'BNS 303 (Old IPC 379)', title: 'चोरी (Theft)', summary: 'बिना सहमति किसी की चल संपत्ति ले जाना।', punishment: '3 वर्ष तक कैद या जुर्माना' },
  { cat: 'BNS / IPC', section: 'BNS 309 / 310 (Old IPC 392/395)', title: 'लूट और डकैती (Robbery & Dacoity)', summary: 'बलपूर्वक या हथियार के दम पर लूटपाट (5 या अधिक व्यक्ति = डकैती)।', punishment: '10 वर्ष से आजीवन कारावास तक' },
  { cat: 'BNS / IPC', section: 'BNS 316 (Old IPC 406)', title: 'आपराधिक विश्वासघात (Criminal Breach of Trust)', summary: 'अमानत में खयानत करना।', punishment: '5 वर्ष तक कैद या जुर्माना' },
  { cat: 'BNS / IPC', section: 'BNS 318 (Old IPC 420)', title: 'धोखाधड़ी (Cheating)', summary: 'बेईमानी से संपत्ति या पैसे की ठगी करना।', punishment: '7 वर्ष तक कैद + जुर्माना' },
  { cat: 'BNS / IPC', section: 'BNS 336 / 338 (Old IPC 465/467)', title: 'जालसाजी (Forgery)', summary: 'फर्जी दस्तावेज या वसीयत/रजिस्ट्री तैयार करना।', punishment: '2 वर्ष से आजीवन कारावास तक' },
  { cat: 'BNS / IPC', section: 'BNS 351 (Old IPC 506)', title: 'आपराधिक धमकी (Criminal Intimidation)', summary: 'जान से मारने या नुकसान पहुंचाने की धमकी।', punishment: '2 से 7 वर्ष तक कैद' },
  { cat: 'BNS / IPC', section: 'BNS 356 (Old IPC 499/500)', title: 'मानहानि (Defamation)', summary: 'किसी की प्रतिष्ठा को नुकसान पहुंचाना।', punishment: '2 वर्ष तक कैद या जुर्माना या सामुदायिक सेवा' },
  { cat: 'BNS / IPC', section: 'BNS 281 / 106 (Old IPC 279/304A)', title: 'लापरवाही से वाहन चलाना व दुर्घटना', summary: 'तेज व लापरवाही से ड्राइविंग और सड़क हादसे में मृत्यु।', punishment: '6 माह से 5 वर्ष तक कैद + जुर्माना' },
  { cat: 'BNSS / CrPC', section: 'BNSS 173 (Old CrPC 154)', title: 'FIR दर्ज करना', summary: 'संज्ञेय अपराध की सूचना पर पुलिस द्वारा जीरो या नियमित FIR दर्ज करना।', punishment: 'अनिवार्य पुलिस प्रक्रिया' },
  { cat: 'BNSS / CrPC', section: 'BNSS 175(3) (Old CrPC 156(3))', title: 'मजिस्ट्रेट द्वारा FIR का आदेश', summary: 'पुलिस द्वारा FIR न लिखने पर सीधे मजिस्ट्रेट कोर्ट से जांच का आदेश।', punishment: 'न्यायिक आदेश' },
  { cat: 'BNSS / CrPC', section: 'BNSS 35 (Old CrPC 41A)', title: 'गिरफ्तारी से पूर्व पुलिस नोटिस', summary: '7 वर्ष तक की सजा वाले मामलों में पुलिस द्वारा पूछताछ हेतु नोटिस देना अनिवार्य।', punishment: 'गिरफ्तारी से बचाव का आधार' },
  { cat: 'BNSS / CrPC', section: 'BNSS 478 (Old CrPC 436)', title: 'जमानती अपराध में जमानत', summary: 'Bailable Offence में थाने या कोर्ट से अधिकार स्वरूप जमानत।', punishment: 'जमानत का अधिकार' },
  { cat: 'BNSS / CrPC', section: 'BNSS 480 (Old CrPC 437)', title: 'नियमित जमानत (Regular Bail)', summary: 'मजिस्ट्रेट कोर्ट से गैर-जमानती अपराध में जमानत आवेदन।', punishment: 'न्यायालय के विवेक पर' },
  { cat: 'BNSS / CrPC', section: 'BNSS 482 (Old CrPC 438)', title: 'अग्रिम जमानत (Anticipatory Bail)', summary: 'गिरफ्तारी से पहले सेशन कोर्ट या हाईकोर्ट से जमानत।', punishment: 'गिरफ्तारी से संरक्षण' },
  { cat: 'BNSS / CrPC', section: 'BNSS 483 (Old CrPC 439)', title: 'सेशन / हाईकोर्ट से जमानत', summary: 'गंभीर मामलों में सत्र न्यायालय या उच्च न्यायालय से नियमित जमानत।', punishment: 'उच्च न्यायालय की शक्ति' },
  { cat: 'BNSS / CrPC', section: 'BNSS 187 (Old CrPC 167)', title: 'रिमांड और डिफॉल्ट जमानत', summary: '60 या 90 दिन में चालान (Chargesheet) पेश न होने पर अनिवार्य जमानत।', punishment: 'Default Bail का अधिकार' },
  { cat: 'BNSS / CrPC', section: 'BNSS 144 (Old CrPC 125)', title: 'भरण-पोषण (Maintenance)', summary: 'पत्नी, संतान और वृद्ध माता-पिता के गुजारा भत्ते का दावा।', punishment: 'मासिक भत्ता आदेश' },
  { cat: 'BNSS / CrPC', section: 'BNSS 528 (Old CrPC 482)', title: 'हाईकोर्ट द्वारा FIR रद्द करना (Quashing)', summary: 'झूठी FIR या समझौते के आधार पर हाईकोर्ट से कार्यवाही रद्द कराना।', punishment: 'हाईकोर्ट की अंतर्निहित शक्ति' },
  { cat: 'BSA / Evidence', section: 'BSA 63 (Old Evidence 65B)', title: 'इलेक्ट्रॉनिक साक्ष्य सर्टिफिकेट', summary: 'मोबाइल, CCTV, WhatsApp चैट, कॉल रिकॉर्डिंग कोर्ट में पेश करने का प्रमाण-पत्र।', punishment: 'डिजिटल सबूत की वैधता' },
  { cat: 'BSA / Evidence', section: 'BSA 23 (Old Evidence 25/26)', title: 'पुलिस के सामने बयान अमान्य', summary: 'पुलिस कस्टडी में दिया गया इकबालिया बयान आरोपी के खिलाफ सबूत नहीं माना जाएगा।', punishment: 'आरोपी का संरक्षण' },
  { cat: 'Special Acts', section: 'Section 138 NI Act', title: 'चेक बाउंस (Cheque Bounce)', summary: 'बाउंस होने के 30 दिन में लीगल नोटिस और 15 दिन में भुगतान न होने पर 30 दिन में केस।', punishment: '2 वर्ष तक कैद या दोगुना जुर्माना' },
  { cat: 'Special Acts', section: 'Section 13 HMA (Hindu Marriage Act)', title: 'तलाक (Divorce)', summary: 'क्रूरता, परित्याग या अन्य आधारों पर विवाह विच्छेद की याचिका।', punishment: 'सिविल डिक्री' },
  { cat: 'Special Acts', section: 'Section 13B HMA', title: 'आपसी सहमति से तलाक (Mutual Divorce)', summary: 'पति-पत्नी की आपसी सहमति से विवाह विच्छेद।', punishment: '6 माह की अवधि (माफ भी हो सकती है)' },
  { cat: 'Special Acts', section: 'Section 12 DV Act', title: 'घरेलू हिंसा से संरक्षण', summary: 'महिला के लिए निवास, भरण-पोषण व सुरक्षा आदेश।', punishment: 'मजिस्ट्रेट संरक्षण आदेश' },
  { cat: 'Special Acts', section: 'Section 166 MV Act', title: 'वाहन दुर्घटना मुआवजा (MACT Claim)', summary: 'सड़क दुर्घटना में घायल या मृतक के परिजनों द्वारा मुआवजा दावा।', punishment: 'बीमा कंपनी / मालिक से मुआवजा' },
  { cat: 'Special Acts', section: 'Section 20 / 21 NDPS Act', title: 'नशीले पदार्थ (NDPS)', summary: 'गांजा, अफीम, हेरोइन आदि रखने या तस्करी का अपराध।', punishment: '1 से 20 वर्ष तक कठोर कारावास' },
  { cat: 'Special Acts', section: 'Section 4 / 6 / 8 POCSO Act', title: 'बच्चों के विरुद्ध यौन अपराध', summary: '18 वर्ष से कम आयु के बालक/बालिका से यौन उत्पीड़न।', punishment: '3 वर्ष से आजीवन कारावास / मृत्युदंड' },
  { cat: 'SC Judgments', section: 'Arnesh Kumar vs State of Bihar (2014)', title: '7 साल तक की सजा में सीधी गिरफ्तारी नहीं', summary: '7 वर्ष से कम सजा वाले अपराधों में पुलिस बिना कारण और नोटिस (41A CrPC / 35 BNSS) के गिरफ्तार नहीं कर सकती।', punishment: 'सुप्रीम कोर्ट बाध्यकारी आदेश' },
  { cat: 'SC Judgments', section: 'Lalita Kumari vs Govt. of UP (2014)', title: 'संज्ञेय अपराध में FIR अनिवार्य', summary: 'Cognizable Offence की सूचना मिलने पर पुलिस FIR दर्ज करने के लिए बाध्य है।', punishment: 'संवैधानिक पीठ का फैसला' },
  { cat: 'SC Judgments', section: 'Satender Kumar Antil vs CBI (2022)', title: 'जमानत नियम है, जेल अपवाद (Bail is Rule)', summary: 'बिना गिरफ्तारी के चार्जशीट दाखिल होने पर कोर्ट में पेश होने पर जमानत दी जानी चाहिए।', punishment: 'सुप्रीम कोर्ट गाइडलाइन' },
  { cat: 'SC Judgments', section: 'Rajnesh vs Neha (2020)', title: 'भरण-पोषण में आय-व्यय शपथ-पत्र', summary: 'Maintenance के हर केस में पति और पत्नी दोनों को Assets & Liabilities Affidavit देना अनिवार्य है।', punishment: 'सुप्रीम कोर्ट निर्देश' }
];

export default function AdvocateCitations() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [listening, setListening] = useState(false);

  const categories = ['ALL', 'BNS / IPC', 'BNSS / CrPC', 'BSA / Evidence', 'Special Acts', 'SC Judgments'];

  const filtered = ALL_LAWS.filter((item) => {
    const matchCat = selectedCat === 'ALL' || item.cat === selectedCat;
    const q = (query || '').toLowerCase().trim();
    const matchQuery =
      !q ||
      item.section.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.cat.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

        const handleVoiceSearch = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('बोलकर सर्च करने के लिए कृपया Google Chrome का उपयोग करें।');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    setListening(true);
    recognition.start();

    recognition.onresult = (event: any) => {
      const spoken = event.results[0][0].transcript;
      setQuery(spoken);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
  };

  const handleCopy = (item: LawItem, idx: number) => {
    const text = `${item.cat} | ${item.section} - ${item.title}\nविवरण: ${item.summary}\nसजा/प्रावधान: ${item.punishment}`;
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const searchExternal = (site: 'kanoon' | 'escr') => {
    const q = encodeURIComponent(query.trim() || 'Section 138 NI Act Supreme Court');
    if (site === 'kanoon') {
      window.open('https://indiankanoon.org' + '/search/?formInput=' + q, '_blank');
    } else {
      window.open('https://google.com' + '/search?q=site:sci.gov.in+' + q, '_blank');
    }
  };

  return (
    <div style={{ background: '#ffffff', padding: '12px', borderRadius: '14px', border: '1px solid #cbd5e1', marginBottom: '12px' }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'none',
          border: 'none',
          padding: 0,
          textAlign: 'left',
          color: '#065f46',
          fontWeight: 700,
          fontSize: '13.5px',
          cursor: 'pointer',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <BookOpen size={16} />
          {open ? '▼' : '▶'} All India Law Finder & लाइब्रेरी (BNS, IPC, CrPC, Acts & SC)
        </span>
      </button>

      {open && (
        <div style={{ marginTop: '10px' }}>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={15} style={{ position: 'absolute', left: '10px', top: '11px', color: '#64748b' }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="धारा या नाम लिखें (जैसे 103, 420, 138, 498A, Bail)..."
                style={{
                  width: '100%',
                  padding: '9px 10px 9px 32px',
                  borderRadius: '8px',
                  border: '1px solid #94a3b8',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <button
              type="button"
              onClick={handleVoiceSearch}
              style={{
                background: listening ? '#dc2626' : '#065f46',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Mic size={15} />
              {listening ? '...' : 'बोलें'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '6px', marginBottom: '8px' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '16px',
                  border: 'none',
                  background: selectedCat === cat ? '#065f46' : '#f1f5f9',
                  color: selectedCat === cat ? '#fff' : '#334155',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
            <button
              type="button"
              onClick={() => searchExternal('kanoon')}
              style={{
                flex: 1,
                padding: '7px',
                borderRadius: '8px',
                border: '1px solid #1e3a8a',
                background: '#eff6ff',
                color: '#1e3a8a',
                fontSize: '11.5px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                cursor: 'pointer',
              }}
            >
              🔍 Indian Kanoon <ExternalLink size={12} />
            </button>
            <button
              type="button"
              onClick={() => searchExternal('escr')}
              style={{
                flex: 1,
                padding: '7px',
                borderRadius: '8px',
                border: '1px solid #065f46',
                background: '#ecfdf5',
                color: '#065f46',
                fontSize: '11.5px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                cursor: 'pointer',
              }}
            >
              🏛️ Supreme Court e-SCR <ExternalLink size={12} />
            </button>
          </div>

          <div style={{ maxHeight: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '14px', color: '#64748b', fontSize: '12.5px' }}>
                कोई स्थानीय धारा नहीं मिली। ऊपर Indian Kanoon बटन दबाकर लाइव जजमेंट खोजें।
              </div>
            ) : (
              filtered.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    background: '#f8fafc',
                    padding: '10px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                    <div>
                      <span
                        style={{
                          fontSize: '10px',
                          background: '#dcfce7',
                          color: '#166534',
                          padding: '2px 6px',
                          borderRadius: '6px',
                          fontWeight: 700,
                        }}
                      >
                        {item.cat}
                      </span>
                      <div style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a', marginTop: '3px' }}>
                        {item.section} — {item.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(item, idx)}
                      style={{
                        background: '#fff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        padding: '4px 7px',
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px',
                        cursor: 'pointer',
                      }}
                    >
                      {copiedIdx === idx ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                      {copiedIdx === idx ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div style={{ fontSize: '12px', color: '#334155', marginTop: '4px' }}>{item.summary}</div>
                  <div style={{ fontSize: '11.5px', color: '#b91c1c', fontWeight: 600, marginTop: '3px' }}>
                    प्रावधान / सजा: {item.punishment}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
  }
  
