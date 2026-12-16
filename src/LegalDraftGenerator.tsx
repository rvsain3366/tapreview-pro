import React, { useState, useRef } from 'react';
import { Scale, Mic, MicOff, FileDown, Copy, Check } from 'lucide-react';

export default function LegalDraftGenerator({ advocateName = 'Advocate Chamber' }: { advocateName?: string }) {
  const [type, setType] = useState<'BAIL' | 'WS' | 'AFFIDAVIT' | 'NOTICE'>('BAIL');
  const [client, setClient] = useState('');
  const [father, setFather] = useState('');
  const [address, setAddress] = useState('');
  const [court, setCourt] = useState('District & Sessions Court, Sirsa');
  const [section, setSection] = useState('');
  const [extra, setExtra] = useState('');
  const [customFacts, setCustomFacts] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [copied, setCopied] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const recognitionRef = useRef<any>(null);

  const today = new Date().toLocaleDateString('en-IN');
  const c = client.trim() || '[मुवक्किल / प्रार्थी का नाम]';
  const f = father.trim() || '[पिता / पति का नाम]';
  const a = address.trim() || '[पूरा पता]';
  const sec = section.trim() || '[FIR / Case नं. / धारा]';
  const ex = extra.trim() || (type === 'BAIL' ? '[थाना]' : '[विपक्षी का नाम व पता]');

  const toggleVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('कृपया अपने कीबोर्ड के माइक से बोलें या टाइप करें।');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      let spoken = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          spoken += event.results[i][0].transcript + ' ';
        }
      }
      if (spoken.trim()) {
        setCustomFacts((prev) => (prev ? prev + '\n' + spoken.trim() : spoken.trim()));
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const buildDraft = () => {
    const extraLines = customFacts.trim() ? `\n\nविशेष तथ्य / विवरण:\n${customFacts.trim()}` : '';

    if (type === 'BAIL') {
      return `IN THE COURT OF HON'BLE ${court.toUpperCase()}\n\nBail Application No. ______ of ${new Date().getFullYear()}\n\nIN THE MATTER OF:\n${c} S/o ${f}, R/o ${a}\n...Petitioner / Accused\n\nVERSUS\n\nState of Haryana (Police Station: ${ex})\n...Respondent\n\nFIR No. / Sections: ${sec}\n\nAPPLICATION FOR GRANT OF REGULAR / ANTICIPATORY BAIL U/S 480 / 482 BNSS (437 / 438 Cr.P.C.)\n\nMost Respectfully Showeth:\n1. That the petitioner has been falsely implicated in the above-noted case at PS ${ex} under sections ${sec}.\n2. That the petitioner is innocent and ready to furnish sound surety to the satisfaction of this Hon'ble Court.${extraLines}\n\nPRAYER:\nIt is, therefore, most respectfully prayed that the petitioner may kindly be released on bail.\n\nDate: ${today}\nThrough Counsel: ${advocateName}`;
    }

    if (type === 'WS') {
      return `IN THE COURT OF HON'BLE ${court.toUpperCase()}\n\nCase / Suit No.: ${sec}\n\n${ex} ...Plaintiff\nVERSUS\n${c} S/o ${f}, R/o ${a} ...Defendant\n\nWRITTEN STATEMENT (जवाब-दावा) ON BEHALF OF DEFENDANT\n\nMost Respectfully Showeth:\n1. That the present suit filed by the plaintiff is false, frivolous and not maintainable in the eyes of law.\n2. That all allegations leveled against the answering defendant are denied in toto.${extraLines}\n\nPRAYER:\nIt is prayed that the suit of the plaintiff may kindly be dismissed with heavy costs.\n\nDate: ${today}\nDefendant: ${c} | Through Counsel: ${advocateName}`;
    }

    if (type === 'AFFIDAVIT') {
      return `शपथ-पत्र (AFFIDAVIT)\n\nन्यायालय: ${court}\nवाद / धारा: ${sec}\n\nमैं, ${c} पुत्र/पत्नी श्री ${f}, निवासी ${a}, निम्नलिखित बयान हल्फिया देता/देती हूँ:\n\n1. यह कि मैं उपरोक्त पते का/की स्थायी निवासी हूँ।\n2. यह कि माननीय न्यायालय के समक्ष प्रस्तुत आवेदन/वाद में वर्णित समस्त तथ्य मेरी निजी जानकारी व विश्वास से पूर्णतः सत्य हैं।${extraLines}\n\nदिनांक: ${today}\nशपथकर्ता / Deponent: (${c})\n\nसत्यापन: मैं आज दिनांक ${today} को सत्यापित करता/करती हूँ कि उपरोक्त सभी कथन सत्य व सही हैं।`;
    }

    return `LEGAL NOTICE (रजिस्टर्ड डाक / स्पीड पोस्ट द्वारा)\n\nदिनांक: ${today}\nप्रति: ${ex}\nविषय: कानूनी नोटिस बाबत ${sec}\n\nमहोदय/महोदया,\nअपने मुवक्किल श्री/श्रीमती ${c} पुत्र/पत्नी श्री ${f}, निवासी ${a} के निर्देशानुसार आपको सूचित किया जाता है कि:\n\n1. आपके ऊपर मेरे मुवक्किल का वैध दावा/विवाद (${sec}) बकाया है।\n2. इस नोटिस की प्राप्ति के 15 दिनों के भीतर आप मेरे मुवक्किल की मांग को पूरा करें, अन्यथा माननीय ${court} में कानूनी कार्यवाही की जाएगी।${extraLines}\n\nभवदीय,\n${advocateName}`;
  };

  const fullText = buildDraft();

  const createPdfBlob = async (): Promise<Blob> => {
    const cdnUrl = 'https://esm.sh' + 'jspdf@2.5.1';
    const jspdfMod: any = await import(/* @vite-ignore */ cdnUrl);
    const JsPdfClass = jspdfMod.jsPDF || jspdfMod.default;
    const doc = new JsPdfClass({ orientation: 'portrait', unit: 'mm', format: 'legal' });

    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(0.6);
    doc.rect(12, 12, 192, 330);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(30, 58, 138);
    doc.text(advocateName.toUpperCase(), 108, 22, { align: 'center' });

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('ADVOCATE & LEGAL CONSULTANT | LEGAL PAPER DRAFT', 108, 27, { align: 'center' });
    doc.line(18, 30, 198, 30);

    const canvas = document.createElement('canvas');
    canvas.width = 1240;
    canvas.height = 1950;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f172a';
    ctx.font = '26px sans-serif';

    const lines = fullText.split('\n');
    let y = 50;
    for (const rawLine of lines) {
      const words = rawLine.split(' ');
      let line = '';
      for (const word of words) {
        const testLine = line + word + ' ';
        if (ctx.measureText(testLine).width > 1140 && line !== '') {
          ctx.fillText(line, 50, y);
          line = word + ' ';
          y += 38;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, 50, y);
      y += 42;
    }

    const imgData = canvas.toDataURL('image/png');
    doc.addImage(imgData, 'PNG', 16, 33, 184, 295);

    return doc.output('blob');
  };

  const handleSharePdfWhatsApp = async () => {
    setGeneratingPdf(true);
    const waBase = 'https://whatsapp.com';
    try {
      const pdfBlob = await createPdfBlob();
      const fileName = `${type}_${(client || 'Client').replace(/\s+/g, '_')}.pdf`;
      const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          files: [pdfFile],
          title: fileName,
          text: `${type} Draft - ${client || 'Client'} (${advocateName})`,
        });
      } else {
        const url = URL.createObjectURL(pdfBlob);
        const aTag = document.createElement('a');
        aTag.href = url;
        aTag.download = fileName;
        aTag.click();
        window.open(waBase + encodeURIComponent(fullText), '_blank');
      }
    } catch (err) {
      window.open(waBase + encodeURIComponent(fullText), '_blank');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ background: '#ffffff', padding: '14px', borderRadius: '14px', border: '1px solid #cbd5e1', marginTop: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1e3a8a', fontWeight: 700, fontSize: '15px' }}>
          <Scale size={18} /> ऑटो लीगल ड्राफ्टर (Legal Paper PDF)
        </span>
        <button
          type="button"
          onClick={toggleVoice}
          style={{
            padding: '6px 10px',
            borderRadius: '20px',
            border: 'none',
            background: isListening ? '#dc2626' : '#1e3a8a',
            color: '#fff',
            fontSize: '11px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {isListening ? <MicOff size={14} /> : <Mic size={14} />}
          {isListening ? 'सुन रहा है... (रोकें)' : '🎙️ बोलकर लिखें'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '10px' }}>
        {(['BAIL', 'WS', 'AFFIDAVIT', 'NOTICE'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            style={{
              padding: '8px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 700,
              border: type === t ? '2px solid #1e3a8a' : '1px solid #cbd5e1',
              background: type === t ? '#eff6ff' : '#f8fafc',
              color: type === t ? '#1e3a8a' : '#334155',
            }}
          >
            {t === 'BAIL' ? '⚖️ Bail Application' : t === 'WS' ? '📝 W/S (जवाब-दावा)' : t === 'AFFIDAVIT' ? '📜 Affidavit' : '📩 Legal Notice'}
          </button>
        ))}
      </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          <input placeholder="मुवक्किल का नाम" value={client} onChange={(e) => setClient(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
          <input placeholder="पिता / पति का नाम" value={father} onChange={(e) => setFather(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
        </div>
        <input placeholder="पूरा पता" value={address} onChange={(e) => setAddress(e.target.value)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
        <div style={{ display: 'flex', gap: '6px' }}>
          <input placeholder="कोर्ट का नाम" value={court} onChange={(e) => setCourt(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
          <input placeholder="FIR / Case नं. / धारा" value={section} onChange={(e) => setSection(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
        </div>
        <input placeholder={type === 'BAIL' ? 'थाना (Police Station)' : 'विपक्षी का नाम व पता'} value={extra} onChange={(e) => setExtra(e.target.value)} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
        <textarea placeholder="यहाँ केस के खास तथ्य बोलकर या टाइप करके जोड़ें..." value={customFacts} onChange={(e) => setCustomFacts(e.target.value)} rows={2} style={{ padding: '8px', borderRadius: '8px', border: '1px solid #93c5fd', background: '#f0f9ff', fontSize: '12px' }} />
      </div>

      <div style={{ background: '#fffef5', border: '2px solid #1e3a8a', borderRadius: '8px', padding: '10px', marginBottom: '10px' }}>
        <div style={{ textAlign: 'center', borderBottom: '1px solid #1e3a8a', paddingBottom: '4px', marginBottom: '6px' }}>
          <b style={{ fontSize: '12px', color: '#1e3a8a', display: 'block' }}>{advocateName.toUpperCase()}</b>
          <span style={{ fontSize: '10px', color: '#64748b' }}>LEGAL PAPER FORMAT PREVIEW</span>
        </div>
        <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'serif', fontSize: '11px', color: '#0f172a', margin: 0, maxHeight: '180px', overflowY: 'auto' }}>{fullText}</pre>
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button type="button" onClick={handleCopy} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #1e3a8a', background: '#eff6ff', color: '#1e3a8a', fontWeight: 700, fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'कॉपी' : 'Copy'}
        </button>
        <button type="button" onClick={handleSharePdfWhatsApp} disabled={generatingPdf} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#16a34a', color: '#ffffff', fontWeight: 700, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <FileDown size={16} /> {generatingPdf ? '⏳ PDF बन रही है...' : '📄 PDF बनाकर WhatsApp भेजें'}
        </button>
      </div>
    </div>
  );
            }
