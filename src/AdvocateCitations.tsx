import React, { useState } from 'react';
import { Search, BookOpen, Copy, Check, Mic, ExternalLink, Scale } from 'lucide-react';

interface LawItem {
  cat: string;
  section: string;
  title: string;
  summary: string;
  punishment: string;
  citation: string;
}

const ALL_LAWS: LawItem[] = [
  {
    cat: 'Special Acts',
    section: 'Section 138 NI Act',
    title: 'चेक बाउंस (Cheque Bounce)',
    summary: 'बाउंस होने के 30 दिन में लीगल नोटिस और 15 दिन में भुगतान न होने पर 30 दिन में केस।',
    punishment: '2 वर्ष तक कैद या दोगुना जुर्माना',
    citation: 'SC Citation: Meters and Instruments Pvt. Ltd. vs Kanchan Mehta (2017) & Damodar S. Prabhu vs Sayed Babalal H. (2010) — चेक बाउंस मामले में समझौता (Compounding) और त्वरित निपटारा संभव।',
  },
  {
    cat: 'Special Acts',
    section: 'Section 166 MV Act',
    title: 'वाहन दुर्घटना मुआवजा (MACT Claim)',
    summary: 'सड़क दुर्घटना में घायल या मृतक के परिजनों द्वारा मुआवजा दावा।',
    punishment: 'बीमा कंपनी / मालिक से मुआवजा',
    citation: 'SC Citation: National Insurance Co. Ltd. vs Pranay Sethi (2017) & Sarla Verma vs DTC (2009) — Future Prospects और Multiplier के आधार पर मुआवजे की गणना का बाध्यकारी नियम।',
  },
  {
    cat: 'BNS / IPC',
    section: 'BNS 103 (Old IPC 302)',
    title: 'हत्या की सजा (Murder)',
    summary: 'जानबूझकर किसी की हत्या करना।',
    punishment: 'मृत्युदंड या आजीवन कारावास + जुर्माना (गैर-जमानती)',
    citation: 'SC Citation: Bachan Singh vs State of Punjab (1980) & Sharad Birdhichand Sarda vs State of Maharashtra (1984) — परिस्थितिजन्य साक्ष्य (Circumstantial Evidence) के 5 स्वर्णिम नियम।',
  },
  {
    cat: 'BNS / IPC',
    section: 'BNS 105 (Old IPC 304)',
    title: 'गैर-इरादतन हत्या (Culpable Homicide)',
    summary: 'बिना पूर्व इरादे के ऐसा कार्य जिससे मृत्यु हो जाए।',
    punishment: 'आजीवन कारावास या 10 वर्ष तक कैद',
    citation: 'SC Citation: Virsa Singh vs State of Punjab (1958) — धारा 300 और 304 (हत्या बनाम गैर-इरादतन हत्या) के बीच अंतर स्पष्ट करने वाला प्रमुख निर्णय।',
  },
  {
    cat: 'BNS / IPC',
    section: 'BNS 109 (Old IPC 307)',
    title: 'हत्या का प्रयास (Attempt to Murder)',
    summary: 'जान से मारने की नीयत से हमला करना।',
    punishment: '10 वर्ष से आजीवन कारावास तक',
    citation: 'SC Citation: State of Maharashtra vs Balram Bama Patil (1983) — धारा 307 के लिए गंभीर चोट होना अनिवार्य नहीं, हमलावर की नीयत (Intention) मुख्य है।',
  },
  {
    cat: 'BNS / IPC',
    section: 'BNS 115 / 117 (Old IPC 323/325)',
    title: 'चोट और गंभीर चोट (Simple & Grievous Hurt)',
    summary: 'मारपीट, साधारण चोट या हड्डी तोड़ना।',
    punishment: '1 से 7 वर्ष तक कैद + जुर्माना',
    citation: 'SC Citation: Rambaran Mahton vs State (1958) — मेडिकल रिपोर्ट (MLR) और X-Ray के बिना गंभीर चोट (325) सिद्ध नहीं मानी जा सकती।',
  },
  {
    cat: 'BNS / IPC',
    section: 'BNS 64 (Old IPC 376)',
    title: 'दुष्कर्म (Rape)',
    summary: 'सहमति के बिना या नाबालिग के साथ यौन अपराध।',
    punishment: 'न्यूनतम 10 वर्ष से आजीवन कारावास / मृत्युदंड',
    citation: 'SC Citation: Pramod Suryabhan Pawar vs State of Maharashtra (2019) — शादी का झूठा वादा और सहमति से बने संबंधों में अंतर पर सुप्रीम कोर्ट का फैसला।',
  },
  {
    cat: 'BNS / IPC',
    section: 'BNS 85 / 80 (Old IPC 498A / 304B)',
    title: 'दहेज प्रताड़ना व दहेज मृत्यु',
    summary: 'विवाहिता के साथ पति या ससुराल वालों द्वारा प्रताड़ना।',
    punishment: '3 वर्ष से आजीवन कारावास तक',
    citation: 'SC Citation: Kahkashan Kausar @ Sonam vs State of Bihar (2022) & Arnesh Kumar vs State of Bihar (2014) — सामान्य आरोपों पर पूरे परिवार को नहीं फंसाया जा सकता।',
  },
  {
    cat: 'BNS / IPC',
    section: 'BNS 316 / 318 (Old IPC 406 / 420)',
    title: 'अमानत में खयानत व धोखाधड़ी (Cheating)',
    summary: 'बेईमानी से संपत्ति या पैसे की ठगी करना।',
    punishment: '5 से 7 वर्ष तक कैद + जुर्माना',
    citation: 'SC Citation: Hridaya Ranjan Prasad Verma vs State of Bihar (2000) — केवल सिविल लेन-देन या अनुबंध भंग को 420 का आपराधिक केस नहीं बनाया जा सकता।',
  },
  {
    cat: 'BNS / IPC',
    section: 'BNS 336 / 338 (Old IPC 465 / 467)',
    title: 'जालसाजी (Forgery)',
    summary: 'फर्जी दस्तावेज या वसीयत/रजिस्ट्री तैयार करना।',
    punishment: '2 वर्ष से आजीवन कारावास तक',
    citation: 'SC Citation: Mohammed Ibrahim vs State of Bihar (2009) — झूठा दस्तावेज बनाने (False Document) की परिभाषा और कानूनी तत्व।',
  },
  {
    cat: 'BNSS / CrPC',
    section: 'BNSS 173 / 175(3) (Old CrPC 154 / 156(3))',
    title: 'FIR दर्ज करना व मजिस्ट्रेट आदेश',
    summary: 'संज्ञेय अपराध में FIR और पुलिस द्वारा न लिखने पर कोर्ट आदेश।',
    punishment: 'अनिवार्य पुलिस / न्यायिक प्रक्रिया',
    citation: 'SC Citation: Lalita Kumari vs Govt. of UP (2014) & Priyanka Srivastava vs State of UP (2015) — 156(3) की अर्जी के साथ शपथ-पत्र (Affidavit) अनिवार्य।',
  },
  {
    cat: 'BNSS / CrPC',
    section: 'BNSS 35 (Old CrPC 41A)',
    title: 'गिरफ्तारी से पूर्व पुलिस नोटिस',
    summary: '7 वर्ष तक की सजा वाले मामलों में पुलिस द्वारा पूछताछ हेतु नोटिस देना अनिवार्य।',
    punishment: 'गिरफ्तारी से बचाव का आधार',
    citation: 'SC Citation: Arnesh Kumar vs State of Bihar (2014) & Satender Kumar Antil vs CBI (2022) — बिना नोटिस गिरफ्तारी पर पुलिस अधिकारी पर अवमानना कार्यवाही।',
  },
  {
    cat: 'BNSS / CrPC',
    section: 'BNSS 480 / 482 / 483 (Old CrPC 437 / 438 / 439)',
    title: 'नियमित व अग्रिम जमानत (Bail)',
    summary: 'मजिस्ट्रेट, सेशन या हाईकोर्ट से नियमित व अग्रिम जमानत।',
    punishment: 'जमानत का अधिकार व संरक्षण',
    citation: 'SC Citation: Sushila Aggarwal vs State (NCT of Delhi) (2020) & Siddharam Satlingappa Mhetre (2011) — अग्रिम जमानत किसी निश्चित समय तक सीमित नहीं रहती।',
  },
  {
    cat: 'BNSS / CrPC',
    section: 'BNSS 187 (Old CrPC 167)',
    title: 'रिमांड और डिफॉल्ट जमानत (Default Bail)',
    summary: '60 या 90 दिन में चालान पेश न होने पर अनिवार्य जमानत।',
    punishment: 'Default Bail का मौलिक अधिकार',
    citation: 'SC Citation: Rakesh Kumar Paul vs State of Assam (2017) — तय समय में चार्जशीट दाखिल न होने पर आरोपी को डिफॉल्ट जमानत का अचूक अधिकार।',
  },
  {
    cat: 'BNSS / CrPC',
    section: 'BNSS 144 (Old CrPC 125)',
    title: 'भरण-पोषण (Maintenance)',
    summary: 'पत्नी, संतान और वृद्ध माता-पिता के गुजारा भत्ते का दावा।',
    punishment: 'मासिक भत्ता आदेश',
    citation: 'SC Citation: Rajnesh vs Neha (2020) — भरण-पोषण के हर मामले में दोनों पक्षों को आय-व्यय का शपथ-पत्र (Assets & Liabilities Affidavit) देना अनिवार्य।',
  },
  {
    cat: 'BNSS / CrPC',
    section: 'BNSS 528 (Old CrPC 482)',
    title: 'हाईकोर्ट द्वारा FIR रद्द करना (Quashing)',
    summary: 'झूठी FIR या समझौते के आधार पर हाईकोर्ट से कार्यवाही रद्द कराना।',
    punishment: 'हाईकोर्ट की अंतर्निहित शक्ति',
    citation: 'SC Citation: State of Haryana vs Bhajan Lal (1992) & Gian Singh vs State of Punjab (2012) — FIR रद्द करने के 7 प्रमुख आधार और समझौते पर Quashing।',
  },
  {
    cat: 'BSA / Evidence',
    section: 'BSA 63 (Old Evidence 65B)',
    title: 'इलेक्ट्रॉनिक साक्ष्य सर्टिफिकेट',
    summary: 'मोबाइल, CCTV, WhatsApp चैट, कॉल रिकॉर्डिंग कोर्ट में पेश करने का प्रमाण-पत्र।',
    punishment: 'डिजिटल सबूत की वैधता',
    citation: 'SC Citation: Arjun Panditrao Khotkar vs Kailash Kushanrao Gorantyal (2020) — इलेक्ट्रॉनिक रिकॉर्ड पेश करने के लिए 65B(4) सर्टिफिकेट अनिवार्य।',
  },
  {
    cat: 'Special Acts',
    section: 'Section 13 / 13B HMA (Hindu Marriage Act)',
    title: 'तलाक व आपसी सहमति से तलाक (Divorce)',
    summary: 'क्रूरता, परित्याग या आपसी सहमति से विवाह विच्छेद।',
    punishment: 'सिविल डिक्री',
    citation: 'SC Citation: Amardeep Singh vs Harveen Kaur (2017) — आपसी सहमति से तलाक (13B) में 6 महीने की कूलिंग-ऑफ अवधि माफ की जा सकती है।',
  },
  {
    cat: 'Special Acts',
    section: 'Section 12 DV Act',
    title: 'घरेलू हिंसा से संरक्षण (Domestic Violence)',
    summary: 'महिला के लिए निवास, भरण-पोषण व सुरक्षा आदेश।',
    punishment: 'मजिस्ट्रेट संरक्षण आदेश',
    citation: 'SC Citation: Prabha Tyagi vs Kamlesh Devi (2022) — घरेलू हिंसा की शिकायत के लिए महिला का ससुराल में साथ रहना (Shared Household) पहले से जरूरी नहीं।',
  },
  {
    cat: 'Special Acts',
    section: 'Section 20 / 21 / 37 NDPS Act',
    title: 'नशीले पदार्थ व जमानत (NDPS Act)',
    summary: 'गांजा, अफीम, हेरोइन आदि रखने या तस्करी का अपराध।',
    punishment: '1 से 20 वर्ष तक कठोर कारावास',
    citation: 'SC Citation: Tofan Singh vs State of Tamil Nadu (2020) — NDPS अधिकारियों के समक्ष दिया गया बयान (Section 67) अदालत में सबूत के तौर पर मान्य नहीं।',
  },
  {
    cat: 'Special Acts',
    section: 'Section 4 / 6 / 8 POCSO Act',
    title: 'बच्चों के विरुद्ध यौन अपराध (POCSO)',
    summary: '18 वर्ष से कम आयु के बालक/बालिका से यौन उत्पीड़न।',
    punishment: '3 वर्ष से आजीवन कारावास / मृत्युदंड',
    citation: 'SC Citation: Jarnail Singh vs State of Haryana (2013) — पीड़ित की आयु निर्धारण के लिए स्कूल प्रमाण-पत्र और JJ Act के नियमों का पालन अनिवार्य।',
  },
];

export default function AdvocateCitations() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [listening, setListening] = useState(false);

  const categories = ['ALL', 'Special Acts', 'BNS / IPC', 'BNSS / CrPC', 'BSA / Evidence'];

  const filtered = ALL_LAWS.filter((item) => {
    const matchCat = selectedCat === 'ALL' || item.cat === selectedCat;
    const q = (query || '').toLowerCase().trim();
    const matchQuery =
      !q ||
      item.section.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.citation.toLowerCase().includes(q) ||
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
    const text =
      `${item.cat} | ${item.section} - ${item.title}\n` +
      `विवरण: ${item.summary}\n` +
      `सजा/प्रावधान: ${item.punishment}\n` +
      `${item.citation}`;
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const searchExternal = (site: 'kanoon' | 'escr') => {
    const q = encodeURIComponent(query.trim() || 'Section 138 NI Act Supreme Court');
    const url =
      site === 'kanoon'
        ? 'https://indiankanoon.org' + '/search/?formInput=' + q
        : 'https://google.com' + '/search?q=site:sci.gov.in+' + q;
    window.open(url, '_blank');
  };

  return (
    <div style={{ background: '#ffffff', padding: '12px', borderRadius: '14px', border: '1.5px solid #059669', marginBottom: '12px' }}>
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
          {open ? '▼' : '▶'} All India Law Finder & SC Citation लाइब्रेरी (धारा + जजमेंट)
        </span>
      </button>

      {open && (
        <div style={{ marginTop: '10px' }}>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="धारा, Act या नाम लिखें (जैसे 138, 166, 302, 420, Bail)..."
              style={{
                flex: 1,
                padding: '9px 10px',
                borderRadius: '8px',
                border: '1.5px solid #94a3b8',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />

            <button
              type="button"
              onClick={() => setQuery(query.trim())}
              style={{
                background: '#1e3a8a',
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
              <Search size={14} /> Search
            </button>

            <button
              type="button"
              onClick={handleVoiceSearch}
              style={{
                background: listening ? '#dc2626' : '#065f46',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                padding: '0 10px',
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
              title="बोलकर खोजें"
            >
              <Mic size={15} />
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
              🔍 More on Indian Kanoon <ExternalLink size={12} />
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

          <div style={{ maxHeight: '340px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '9px' }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '14px', color: '#64748b', fontSize: '12.5px' }}>
                इस शब्द की स्थानीय लिस्ट में एंट्री नहीं है। ऊपर <b>More on Indian Kanoon</b> बटन दबाकर लाइव जजमेंट खोजें।
              </div>
            ) : (
              filtered.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    background: '#f8fafc',
                    padding: '10px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                    <div>
                      <span
                        style={{
                          fontSize: '10px',
                          background: '#dcfce7',
                          color: '#166534',
                          padding: '2px 7px',
                          borderRadius: '6px',
                          fontWeight: 700,
                        }}
                      >
                        {item.cat}
                      </span>
                      <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#0f172a', marginTop: '3px' }}>
                        {item.section} — {item.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(item, idx)}
                      style={{
                        background: '#fff',
                        border: '1px solid #94a3b8',
                        borderRadius: '6px',
                        padding: '4px 8px',
                        fontSize: '11px',
                        fontWeight: 700,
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
                  <div style={{ fontSize: '11.5px', color: '#b91c1c', fontWeight: 700, marginTop: '3px' }}>
                    प्रावधान / सजा: {item.punishment}
                  </div>
                                                      <div
                    onClick={() => {
                      const caseTitle = item.citation.split('—')[0].replace('SC Citation:', '').trim();
                      window.open('https://indiankanoon.org' + '/search/?formInput=' + encodeURIComponent(caseTitle), '_blank');
                    }}
                    style={{
                      marginTop: '6px',
                      background: '#eff6ff',
                      borderLeft: '3px solid #1d4ed8',
                      padding: '7px 8px',
                      borderRadius: '6px',
                      fontSize: '11.5px',
                      color: '#1e3a8a',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Scale size={12} style={{ display: 'inline', marginRight: '4px' }} />
                    {item.citation}
                    <div style={{ marginTop: '4px', color: '#1d4ed8', fontWeight: 700, textDecoration: 'underline' }}>
                      📖 पूरा जजमेंट खोलें और पढ़ें ↗
                    </div>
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

                  
