import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export async function exportPng(node: HTMLElement, filename: string) {
  const canvas = await html2canvas(node, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
  canvas.toBlob(async (blob) => {
    if (!blob) return;
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: filename });
        return;
      } catch {}
    }
    triggerDownload(blob, filename);
  }, 'image/png');
}

export async function exportPdf(node: HTMLElement, filename: string) {
  const canvas = await html2canvas(node, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
  const is4x6 = filename.includes('4x6');
  const pdf = is4x6
    ? new jsPDF({ orientation: 'portrait', unit: 'in', format: [4, 6] })
    : new jsPDF({ orientation: 'landscape', unit: 'in', format: [8, 6] });
  const imgData = canvas.toDataURL('image/jpeg', 0.92);
  if (is4x6) pdf.addImage(imgData, 'JPEG', 0, 0, 4, 6);
  else pdf.addImage(imgData, 'JPEG', 0, 0, 8, 6);

  const blob = pdf.output('blob');
  const file = new File([blob], filename, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch {}
  }
  triggerDownload(blob, filename);
}
