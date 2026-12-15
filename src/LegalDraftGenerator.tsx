import React, { useState, useRef } from 'react';
import { Mic, Printer, Share2, CheckCircle, Scale, Edit3, ChevronDown, ChevronUp } from 'lucide-react';

interface LegalDraftProps {
  advocateName?: string;
}

type DocType = 'BAIL' | 'WS' | 'AFFIDAVIT' | 'NOTICE';
type LangType = 'EN' | 'HI';

export default function LegalDraftGenerator({ advocateName = 'Advocate' }: LegalDraftProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [docType, setDocType] = useState<DocType>('BAIL');
  const [lang, setLang] = useState<LangType>('EN');

  // Form Fields
  const [courtName, setCourtName] = useState('IN THE COURT OF HON’BLE CHIEF JUDICIAL MAGISTRATE, SIRSA');
  const [caseNo, setCaseNo] = useState('');
  const [firNo, setFirNo] = useState('');
  const [policeStation, setPoliceStation] = useState('');
  const [sections, setSections] = useState('');
  const [clientName, setClientName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [clientAge, setClientAge] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [oppositeParty, setOppositeParty] = useState('State of Haryana');
  const [customPoints, setCustomPoints] = useState('');
  const [advName, setAdvName] = useState(advocateName);
  const [advRegNo, setAdvRegNo] = useState('');
  const [place, setPlace] = useState('Sirsa');

  const [listeningField, setListeningField] = useState<string | null>(null);
  const [sharingPdf, setSharingPdf] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);

  const todayDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  // Voice Typing (Hindi & English) - Works smoothly on Mobile Chrome
  const handleVoiceInput = (field: string, setter: (v: string) => void, current: string) => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('बोलकर लिखने (Voice Typing) के लिए कृपया Google Chrome ब्राउज़र का उपयोग करें।');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'HI' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListeningField(field);
    recognition.start();

    recognition.onresult = (event: any) => {
      const spokenText = event.results[0][0].transcript;
      setter(current ? `${current} ${spokenText}` : spokenText);
      setListeningField(null);
    };

    recognition.onerror = () => setListeningField(null);
    recognition.onend = () => setListeningField(null);
  };

  // Switch Language Auto-Defaults
  const switchLanguage = (newLang: LangType) => {
    setLang(newLang);
    if (newLang === 'HI') {
      if (courtName.startsWith('IN THE COURT')) {
        setCourtName('न्यायालय श्रीमान मुख्य न्यायिक दण्डाधिकारी महोदय, सिरसा');
      }
      if (oppositeParty === 'State of Haryana') {
        setOppositeParty('हरियाणा राज्य');
      }
    } else {
      if (courtName.startsWith('न्यायालय')) {
        setCourtName('IN THE COURT OF HON’BLE CHIEF JUDICIAL MAGISTRATE, SIRSA');
      }
      if (oppositeParty === 'हरियाणा राज्य') {
        setOppositeParty('State of Haryana');
      }
    }
  };

  // Print on Exact Legal Paper Size (8.5 x 14 inch)
  const handlePrintLegal = () => {
    if (!paperRef.current) return;
    const htmlContent = paperRef.current.innerHTML;
    const printWin = window.open('', '_blank', 'width=850,height=1100');
    if (!printWin) {
      alert('कृपया ब्राउज़र में Pop-up Allow करें।');
      return;
    }
    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${docType}_${clientName || 'Draft'}</title>
          <style>
            @page {
              size: legal portrait;
              margin: 1in 0.8in 1in 1.25in;
            }
            body {
              font-family: "Times New Roman", "Noto Serif Devanagari", Georgia, serif;
              font-size: 14pt;
              line-height: 1.8;
              color: #000;
              margin: 0;
              padding: 0;
            }
            p { margin: 10px 0; text-align: justify; }
          </style>
        </head>
        <body>${htmlContent}</body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 450);
  };

  // Direct PDF Generation & WhatsApp Share (No searching in phone storage!)
  const handleWhatsAppPDF = async () => {
    if (!paperRef.current) return;
    setSharingPdf(true);
    try {
      if (!(window as any).html2pdf) {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'https://cloudflare.com';
          s.onload = () => resolve();
          s.onerror = () => reject(new Error('PDF library failed'));
          document.body.appendChild(s);
        });
      }

      const fileName = `${docType}_${(clientName || 'Client').replace(/\s+/g, '_')}.pdf`;
      const options = {
        margin: [0.7, 0.6, 0.7, 0.9],
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
import React, { useState, useRef } from 'react';
import { Mic, Printer, Share2, CheckCircle, Scale, Edit3, ChevronDown, ChevronUp } from 'lucide-react';

interface LegalDraftProps {
  advocateName?: string;
}

type DocType = 'BAIL' | 'WS' | 'AFFIDAVIT' | 'NOTICE';
type LangType = 'EN' | 'HI';

export default function LegalDraftGenerator({ advocateName = 'Advocate' }: LegalDraftProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [docType, setDocType] = useState<DocType>('BAIL');
  const [lang, setLang] = useState<LangType>('EN');

  const [courtName, setCourtName] = useState('IN THE COURT OF HON’BLE CHIEF JUDICIAL MAGISTRATE, SIRSA');
  const [caseNo, setCaseNo] = useState('');
  const [firNo, setFirNo] = useState('');
  const [policeStation, setPoliceStation] = useState('');
  const [sections, setSections] = useState('');
  const [clientName, setClientName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [clientAge, setClientAge] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [oppositeParty, setOppositeParty] = useState('State of Haryana');
  const [customPoints, setCustomPoints] = useState('');
  const [advName, setAdvName] = useState(advocateName);
  const [advRegNo, setAdvRegNo] = useState('');
  const [place, setPlace] = useState('Sirsa');

  const [listeningField, setListeningField] = useState<string | null>(null);
  const [sharingPdf, setSharingPdf] = useState(false);
  const paperRef = useRef<HTMLDivElement>(null);

  const todayDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const handleVoiceInput = (field: string, setter: (v: string) => void, current: string) => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('बोलकर लिखने के लिए कृपया Google Chrome ब्राउज़र का उपयोग करें।');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'HI' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListeningField(field);
    recognition.start();

    recognition.onresult = (event: any) => {
      const spokenText = event.results[0][0].transcript;
      setter(current ? `${current} ${spokenText}` : spokenText);
      setListeningField(null);
    };

    recognition.onerror = () => setListeningField(null);
    recognition.onend = () => setListeningField(null);
  };

  const switchLanguage = (newLang: LangType) => {
    setLang(newLang);
    if (newLang === 'HI') {
      if (courtName.startsWith('IN THE COURT')) {
        setCourtName('न्यायालय श्रीमान मुख्य न्यायिक दण्डाधिकारी महोदय, सिरसा');
      }
      if (oppositeParty === 'State of Haryana') {
        setOppositeParty('हरियाणा राज्य');
      }
    } else {
      if (courtName.startsWith('न्यायालय')) {
        setCourtName('IN THE COURT OF HON’BLE CHIEF JUDICIAL MAGISTRATE, SIRSA');
      }
      if (oppositeParty === 'हरियाणा राज्य') {
        setOppositeParty('State of Haryana');
      }
    }
  };

  const handlePrintLegal = () => {
    if (!paperRef.current) return;
    const htmlContent = paperRef.current.innerHTML;
    const printWin = window.open('', '_blank', 'width=850,height=1100');
    if (!printWin) {
      alert('कृपया ब्राउज़र में Pop-up Allow करें।');
      return;
    }
    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${docType}_${clientName || 'Draft'}</title>
          <style>
            @page {
              size: legal portrait;
              margin: 1in 0.8in 1in 1.25in;
            }
            body {
              font-family: "Times New Roman", "Noto Serif Devanagari", Georgia, serif;
              font-size: 14pt;
              line-height: 1.8;
              color: #000;
              margin: 0;
              padding: 0;
            }
            p { margin: 10px 0; text-align: justify; }
          </style>
        </head>
        <body>${htmlContent}</body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 450);
  };

  const handleWhatsAppPDF = async () => {
    if (!paperRef.current) return;
    setSharingPdf(true);
    try {
      if (!(window as any).html2pdf) {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'https://cloudflare.com';
          s.onload = () => resolve();
          s.onerror = () => reject(new Error('PDF library failed'));
          document.body.appendChild(s);
        });
      }

      const fileName = `${docType}_${(clientName || 'Client').replace(/\s+/g, '_')}.pdf`;
      const options = {
        margin: [0.7, 0.6, 0.7, 0.9],
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'legal', orientation: 'portrait' },
      };

      const worker = (window as any).html2pdf().set(options).from(paperRef.current);
      const pdfBlob: Blob = await worker.outputPdf('blob');
      const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          files: [pdfFile],
          title: fileName,
          text: `${docType} Draft - ${clientName || ''}`,
        });
      } else {
        worker.save();
        const text = encodeURIComponent(
          `नमस्ते, ${clientName || 'क्लाइंट'} की ${docType} की Legal PDF फाइल तैयार हो गई है।`
        );
        window.open(`https://wa.me{text}`, '_blank');
      }
    } catch (e) {
      handlePrintLegal();
    } finally {
      setSharingPdf(false);
    }
  };

  return (
    <div
      style={{
        background: '#ffffff',
        border: '2px solid #1e3a8a',
        borderRadius: '14px',
        marginTop: '14px',
        overflow: 'hidden',
        boxShadow: '0 4px 14px rgba(30, 58, 138, 0.1)',
      }}
    >
      {/* Header Bar */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(90deg, #0f172a 0%, #1e3a8a 100%)',
          color: '#fff',
          padding: '12px 14px',
          cursor: 'pointer',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Scale size={20} color="#facc15" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '14px' }}>
              ऑटो लीगल ड्राफ्टर (Bail / W.S / Affidavit)
            </div>
            <div style={{ fontSize: '11px', color: '#cbd5e1' }}>
              बोलकर या लिखकर बनाएं • Legal Paper • WhatsApp PDF
            </div>
          </div>
        </div>
        {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </div>

      {isOpen && (
        <div style={{ padding: '12px' }}>
          {/* 1. Document Type Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '10px' }}>
            {[
              { id: 'BAIL', label: '⚖️ Bail Application' },
              { id: 'WS', label: '📄 Written Statement (W/S)' },
              { id: 'AFFIDAVIT', label: '✍️ Affidavit (शपथ पत्र)' },
              { id: 'NOTICE', label: '📨 Legal Notice' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDocType(item.id as DocType)}
                style={{
                  padding: '9px 8px',
                  borderRadius: '8px',
                  border: docType === item.id ? '2px solid #1e3a8a' : '1px solid #cbd5e1',
                  background: docType === item.id ? '#dbeafe' : '#f8fafc',
                  color: '#0f172a',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* 2. Language Switcher */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button
              type="button"
              onClick={() => switchLanguage('EN')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '8px',
                border: 'none',
                background: lang === 'EN' ? '#0f172a' : '#e2e8f0',
                color: lang === 'EN' ? '#fff' : '#334155',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              🇬🇧 English Court Format
            </button>
            <button
              type="button"
              onClick={() => switchLanguage('HI')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '8px',
                border: 'none',
                background: lang === 'HI' ? '#0f172a' : '#e2e8f0',
                color: lang === 'HI' ? '#fff' : '#334155',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              🇮🇳 हिंदी कोर्ट फॉर्मेट
            </button>
          </div>

          {/* 3. Voice + Typing Inputs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                value={courtName}
                onChange={(e) => setCourtName(e.target.value)}
                placeholder="कोर्ट का नाम (Court Name)"
