import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

function showMobileViewer(dataUrl: string, filename: string, isPdf: boolean) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.92);z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;color:#fff;';

  const box = document.createElement('div');
  box.style.cssText = 'background:#fff;color:#0f172a;border-radius:18px;padding:16px;max-width:360px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.5);';

  box.innerHTML = `
    <div style="font-weight:800;font-size:16px;margin-bottom:6px;">✅ ${filename} तैयार है!</div>
    <div style="font-size:12px;color:#475569;margin-bottom:10px;">
      ${isPdf ? 'नीचे <b>Save PDF</b> दबाएं या Print मेन्यू में <b>Save as PDF</b> चुनें' : 'फोटो पर <b>2 सेकंड उंगली दबाकर (Long Press)</b> Download / Share करें'}
    </div>
    <img src="${dataUrl}" style="width:100%;max-height:340px;object-fit:contain;border-radius:12px;border:1px solid #cbd5e1;margin-bottom:12px;" />
    <div style="display:flex;gap:8px;">
      <button id="trp-print-btn" style="flex:1;padding:10px;border:none;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;font-size:13px;">🖨️ Save PDF / Print</button>
      <button id="trp-close-btn" style="padding:10px 14px;border:1px solid #cbd5e1;border-radius:10px;background:#f1f5f9;color:#0f172a;font-weight:700;font-size:13px;">बंद करें</button>
    </div>
  `;

  wrap.appendChild(box);
  document.body.appendChild(wrap);

  box.querySelector('#trp-close-btn')?.addEventListener('click', () => wrap.remove());
  box.querySelector('#trp-print-btn')?.addEventListener('click', () => {
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(`<html><head><title>${filename}</title><style>@page{size:4in 6in;margin:0;}body{margin:0;display:flex;justify-content:center;align-items:center;}img{width:4in;height:6in;object-fit:contain;}</style></head><body><img src="${dataUrl}" onload="window.print();"/></body></html>`);
      w.document.close();
    } else {
      window.print();
    }
  });
}

export async function exportPng(node: HTMLElement, filename: string) {
  const canvas = await html2canvas(node, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  showMobileViewer(dataUrl, filename.replace('.png', '.jpg'), false);
}

export async function exportPdf(node: HTMLElement, filename: string) {
  const canvas = await html2canvas(node, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const is4x6 = filename.includes('4x6');
  const pdf = is4x6
    ? new jsPDF({ orientation: 'portrait', unit: 'in', format: [4, 6] })
    : new jsPDF({ orientation: 'landscape', unit: 'in', format: [8, 6] });
  if (is4x6) pdf.addImage(dataUrl, 'JPEG', 0, 0, 4, 6);
  else pdf.addImage(dataUrl, 'JPEG', 0, 0, 8, 6);

  try {
    pdf.save(filename);
  } catch {}
  showMobileViewer(dataUrl, filename, true);
}
