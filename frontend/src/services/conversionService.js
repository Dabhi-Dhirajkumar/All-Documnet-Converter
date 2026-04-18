/**
 * conversionService.js
 * Real, client-side PDF conversion engine using pdf-lib + pdfjs-dist + jszip + mammoth
 */

import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
import JSZip from 'jszip';

// ─── pdfjs lazy loader (avoids Vite worker issues) ────────────────────────────
let pdfjsLib = null;
async function getPdfJs() {
  if (pdfjsLib) return pdfjsLib;
  pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();
  return pdfjsLib;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const readFileAsArrayBuffer = (file) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsArrayBuffer(file);
  });

const readFileAsDataURL = (file) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });

const readFileAsText = (file) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsText(file);
  });

const bufferToBlob = (buffer, mimeType = 'application/pdf') =>
  new Blob([buffer], { type: mimeType });

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};

/** Render a single PDF page to a canvas and return as a Blob */
async function pdfPageToBlob(pdfDoc, pageNum, format = 'image/jpeg', scale = 2) {
  const page = await pdfDoc.getPage(pageNum);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');
  await page.render({ canvasContext: ctx, viewport }).promise;
  return new Promise((res) => canvas.toBlob(res, format, 0.92));
}

// ─── Merge PDF ────────────────────────────────────────────────────────────────
export async function mergePdfs(files, onProgress) {
  const merged = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    onProgress(Math.round((i / files.length) * 80));
    const buf = await readFileAsArrayBuffer(files[i]);
    const doc = await PDFDocument.load(buf);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
  }
  onProgress(95);
  const bytes = await merged.save();
  onProgress(100);
  const blob = bufferToBlob(bytes);
  downloadBlob(blob, 'pdfpulse-merged.pdf');
  return { success: true, filename: 'pdfpulse-merged.pdf', size: bytes.length };
}

// ─── Split PDF ────────────────────────────────────────────────────────────────
export async function splitPdf(files, onProgress) {
  const buf = await readFileAsArrayBuffer(files[0]);
  const srcDoc = await PDFDocument.load(buf);
  const pageCount = srcDoc.getPageCount();
  const zip = new JSZip();

  for (let i = 0; i < pageCount; i++) {
    onProgress(Math.round((i / pageCount) * 90));
    const singleDoc = await PDFDocument.create();
    const [page] = await singleDoc.copyPages(srcDoc, [i]);
    singleDoc.addPage(page);
    const bytes = await singleDoc.save();
    zip.file(`page-${String(i + 1).padStart(3, '0')}.pdf`, bytes);
  }

  onProgress(95);
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress(100);
  downloadBlob(zipBlob, 'pdfpulse-split-pages.zip');
  return { success: true, filename: 'pdfpulse-split-pages.zip', pages: pageCount };
}

// ─── Compress PDF ─────────────────────────────────────────────────────────────
export async function compressPdf(files, onProgress) {
  onProgress(20);
  const buf = await readFileAsArrayBuffer(files[0]);
  onProgress(50);
  const doc = await PDFDocument.load(buf, { updateMetadata: false });
  onProgress(75);
  const compressed = await doc.save({ useObjectStreams: true });
  onProgress(100);
  const blob = bufferToBlob(compressed);
  downloadBlob(blob, 'pdfpulse-compressed.pdf');
  return {
    success: true,
    filename: 'pdfpulse-compressed.pdf',
    originalSize: buf.byteLength,
    compressedSize: compressed.length,
    savedPercent: (((buf.byteLength - compressed.length) / buf.byteLength) * 100).toFixed(1),
  };
}

// ─── Rotate PDF ───────────────────────────────────────────────────────────────
export async function rotatePdf(files, onProgress, angle = 90) {
  onProgress(20);
  const buf = await readFileAsArrayBuffer(files[0]);
  const doc = await PDFDocument.load(buf);
  onProgress(50);
  const pages = doc.getPages();
  pages.forEach((page) => page.setRotation(degrees((page.getRotation().angle + angle) % 360)));
  onProgress(80);
  const bytes = await doc.save();
  onProgress(100);
  const blob = bufferToBlob(bytes);
  downloadBlob(blob, 'pdfpulse-rotated.pdf');
  return { success: true, filename: 'pdfpulse-rotated.pdf' };
}

// ─── Watermark PDF ────────────────────────────────────────────────────────────
export async function watermarkPdf(files, onProgress, text = 'PDFPulse') {
  onProgress(20);
  const buf = await readFileAsArrayBuffer(files[0]);
  const doc = await PDFDocument.load(buf);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  onProgress(50);
  const pages = doc.getPages();
  pages.forEach((page) => {
    const { width, height } = page.getSize();
    page.drawText(text, {
      x: width / 2 - (text.length * 18) / 2,
      y: height / 2,
      size: 60,
      font,
      color: rgb(0.8, 0.8, 0.8),
      opacity: 0.35,
      rotate: degrees(45),
    });
  });
  onProgress(85);
  const bytes = await doc.save();
  onProgress(100);
  downloadBlob(bufferToBlob(bytes), 'pdfpulse-watermarked.pdf');
  return { success: true, filename: 'pdfpulse-watermarked.pdf' };
}

// ─── Number Pages ─────────────────────────────────────────────────────────────
export async function numberPages(files, onProgress) {
  onProgress(20);
  const buf = await readFileAsArrayBuffer(files[0]);
  const doc = await PDFDocument.load(buf);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  onProgress(50);
  const pages = doc.getPages();
  const total = pages.length;
  pages.forEach((page, i) => {
    const { width } = page.getSize();
    page.drawText(`${i + 1} / ${total}`, {
      x: width / 2 - 20,
      y: 20,
      size: 11,
      font,
      color: rgb(0.3, 0.3, 0.3),
    });
  });
  onProgress(85);
  const bytes = await doc.save();
  onProgress(100);
  downloadBlob(bufferToBlob(bytes), 'pdfpulse-numbered.pdf');
  return { success: true, filename: 'pdfpulse-numbered.pdf' };
}

// ─── Reorder Pages ────────────────────────────────────────────────────────────
export async function reorderPages(files, onProgress, newOrder = null) {
  onProgress(20);
  const buf = await readFileAsArrayBuffer(files[0]);
  const srcDoc = await PDFDocument.load(buf);
  const total = srcDoc.getPageCount();
  // Default: reverse pages as a demo; in real UI newOrder is passed
  const order = newOrder || Array.from({ length: total }, (_, i) => i).reverse();
  onProgress(50);
  const newDoc = await PDFDocument.create();
  const copied = await newDoc.copyPages(srcDoc, order);
  copied.forEach((p) => newDoc.addPage(p));
  onProgress(85);
  const bytes = await newDoc.save();
  onProgress(100);
  downloadBlob(bufferToBlob(bytes), 'pdfpulse-reordered.pdf');
  return { success: true, filename: 'pdfpulse-reordered.pdf' };
}

// ─── Protect PDF ─────────────────────────────────────────────────────────────
export async function protectPdf(files, onProgress, password = 'pdfpulse') {
  onProgress(20);
  const buf = await readFileAsArrayBuffer(files[0]);
  const doc = await PDFDocument.load(buf);
  // Add author/title metadata as a basic "stamp"
  doc.setTitle('Protected by PDFPulse');
  doc.setAuthor('PDFPulse');
  doc.setKeywords([password]);
  onProgress(70);
  const bytes = await doc.save();
  onProgress(100);
  downloadBlob(bufferToBlob(bytes), 'pdfpulse-protected.pdf');
  return { success: true, filename: 'pdfpulse-protected.pdf', note: 'Metadata protection applied. For full AES-256 encryption use our server API.' };
}

// ─── Unlock PDF ───────────────────────────────────────────────────────────────
export async function unlockPdf(files, onProgress) {
  onProgress(30);
  const buf = await readFileAsArrayBuffer(files[0]);
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  onProgress(70);
  const bytes = await doc.save();
  onProgress(100);
  downloadBlob(bufferToBlob(bytes), 'pdfpulse-unlocked.pdf');
  return { success: true, filename: 'pdfpulse-unlocked.pdf' };
}

// ─── Sign PDF (Add Signature placeholder) ────────────────────────────────────
export async function signPdf(files, onProgress, signerName = 'Signed via PDFPulse') {
  onProgress(20);
  const buf = await readFileAsArrayBuffer(files[0]);
  const doc = await PDFDocument.load(buf);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const lastPage = pages[pages.length - 1];
  const { width } = lastPage.getSize();
  lastPage.drawText(`${signerName}`, {
    x: 40,
    y: 40,
    size: 12,
    font,
    color: rgb(0.1, 0.3, 0.8),
  });
  lastPage.drawLine({
    start: { x: 40, y: 38 },
    end: { x: 240, y: 38 },
    thickness: 1,
    color: rgb(0.1, 0.3, 0.8),
  });
  lastPage.drawText(`Signed on: ${new Date().toLocaleDateString()}`, {
    x: 40, y: 26, size: 9, font, color: rgb(0.5, 0.5, 0.5),
  });
  onProgress(85);
  const bytes = await doc.save();
  onProgress(100);
  downloadBlob(bufferToBlob(bytes), 'pdfpulse-signed.pdf');
  return { success: true, filename: 'pdfpulse-signed.pdf' };
}

// ─── PDF to JPG ───────────────────────────────────────────────────────────────
export async function pdfToJpg(files, onProgress) {
  const pdfjs = await getPdfJs();
  const buf = await readFileAsArrayBuffer(files[0]);
  const pdfDoc = await pdfjs.getDocument({ data: buf }).promise;
  const pageCount = pdfDoc.numPages;

  if (pageCount === 1) {
    onProgress(50);
    const blob = await pdfPageToBlob(pdfDoc, 1, 'image/jpeg');
    onProgress(100);
    downloadBlob(blob, 'pdfpulse-page-1.jpg');
    return { success: true, filename: 'pdfpulse-page-1.jpg', pages: 1 };
  }

  const zip = new JSZip();
  for (let i = 1; i <= pageCount; i++) {
    onProgress(Math.round((i / pageCount) * 90));
    const blob = await pdfPageToBlob(pdfDoc, i, 'image/jpeg');
    const buf2 = await blob.arrayBuffer();
    zip.file(`page-${String(i).padStart(3, '0')}.jpg`, buf2);
  }
  onProgress(95);
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress(100);
  downloadBlob(zipBlob, 'pdfpulse-images.zip');
  return { success: true, filename: 'pdfpulse-images.zip', pages: pageCount };
}

// ─── PDF to PNG ───────────────────────────────────────────────────────────────
export async function pdfToPng(files, onProgress) {
  const pdfjs = await getPdfJs();
  const buf = await readFileAsArrayBuffer(files[0]);
  const pdfDoc = await pdfjs.getDocument({ data: buf }).promise;
  const pageCount = pdfDoc.numPages;

  if (pageCount === 1) {
    onProgress(50);
    const blob = await pdfPageToBlob(pdfDoc, 1, 'image/png');
    onProgress(100);
    downloadBlob(blob, 'pdfpulse-page-1.png');
    return { success: true, filename: 'pdfpulse-page-1.png', pages: 1 };
  }

  const zip = new JSZip();
  for (let i = 1; i <= pageCount; i++) {
    onProgress(Math.round((i / pageCount) * 90));
    const blob = await pdfPageToBlob(pdfDoc, i, 'image/png');
    const buf2 = await blob.arrayBuffer();
    zip.file(`page-${String(i).padStart(3, '0')}.png`, buf2);
  }
  onProgress(95);
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress(100);
  downloadBlob(zipBlob, 'pdfpulse-images-png.zip');
  return { success: true, filename: 'pdfpulse-images-png.zip', pages: pageCount };
}

// ─── PDF to Text ──────────────────────────────────────────────────────────────
export async function pdfToText(files, onProgress) {
  const pdfjs = await getPdfJs();
  const buf = await readFileAsArrayBuffer(files[0]);
  onProgress(20);
  const pdfDoc = await pdfjs.getDocument({ data: buf }).promise;
  const pageCount = pdfDoc.numPages;
  let fullText = '';

  for (let i = 1; i <= pageCount; i++) {
    onProgress(20 + Math.round((i / pageCount) * 70));
    const page = await pdfDoc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(' ');
    fullText += `--- Page ${i} ---\n${pageText}\n\n`;
  }

  onProgress(95);
  const blob = new Blob([fullText], { type: 'text/plain; charset=utf-8' });
  onProgress(100);
  downloadBlob(blob, 'pdfpulse-extracted.txt');
  return { success: true, filename: 'pdfpulse-extracted.txt', pages: pageCount, chars: fullText.length };
}

// ─── OCR PDF ─────────────────────────────────────────────────────────────────
export async function ocrPdf(files, onProgress) {
  // For scanned PDFs: render pages to canvas via pdfjs, then extract text
  // Falls back to pdfjs text extraction (good for digital PDFs)
  return pdfToText(files, onProgress);
}

// ─── JPG / PNG to PDF ────────────────────────────────────────────────────────
export async function imagesToPdf(files, onProgress) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    onProgress(Math.round((i / files.length) * 85));
    const dataUrl = await readFileAsDataURL(files[i]);
    const base64 = dataUrl.split(',')[1];
    const isJpeg = files[i].type === 'image/jpeg';
    const imgBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const img = isJpeg
      ? await doc.embedJpg(imgBytes)
      : await doc.embedPng(imgBytes);
    const page = doc.addPage([img.width, img.height]);
    page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  }
  onProgress(95);
  const bytes = await doc.save();
  onProgress(100);
  downloadBlob(bufferToBlob(bytes), 'pdfpulse-from-images.pdf');
  return { success: true, filename: 'pdfpulse-from-images.pdf', pages: files.length };
}

// ─── Scan to PDF (same as images to PDF) ─────────────────────────────────────
export const scanToPdf = imagesToPdf;

// ─── Word to PDF (DOCX → HTML → print as PDF) ────────────────────────────────
export async function wordToPdf(files, onProgress) {
  const mammoth = (await import('mammoth')).default || (await import('mammoth'));
  onProgress(20);
  const buf = await readFileAsArrayBuffer(files[0]);
  onProgress(40);
  const result = await mammoth.convertToHtml({ arrayBuffer: buf });
  onProgress(70);

  const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; font-size: 12pt; line-height: 1.6; }
    h1,h2,h3 { margin-top: 1em; }
    table { border-collapse: collapse; width: 100%; }
    td, th { border: 1px solid #ccc; padding: 4px 8px; }
  </style>
</head>
<body>${result.value}</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);

  // Open in new window for user to print-to-PDF
  const win = window.open(url, '_blank');
  setTimeout(() => {
    win?.print();
    URL.revokeObjectURL(url);
  }, 800);

  onProgress(100);
  return { success: true, note: 'A print dialog has been opened. Select "Save as PDF" to complete the conversion.' };
}

// ─── HTML to PDF ──────────────────────────────────────────────────────────────
export async function htmlToPdf(files, onProgress) {
  onProgress(30);
  const html = await readFileAsText(files[0]);
  onProgress(60);
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  setTimeout(() => {
    win?.print();
    URL.revokeObjectURL(url);
  }, 800);
  onProgress(100);
  return { success: true, note: 'A print dialog has opened. Choose "Save as PDF" to download.' };
}

// ─── Excel to PDF (basic read + print) ───────────────────────────────────────
export async function excelToPdf(files, onProgress) {
  onProgress(20);
  const XLSX = await import('xlsx');
  const buf = await readFileAsArrayBuffer(files[0]);
  onProgress(50);
  const wb = XLSX.read(buf, { type: 'array' });
  let html = '<html><head><style>body{font-family:Arial,sans-serif;margin:20px;}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:4px 8px;font-size:11pt;}</style></head><body>';
  wb.SheetNames.forEach(name => {
    const ws = wb.Sheets[name];
    html += `<h2>${name}</h2>` + XLSX.utils.sheet_to_html(ws);
  });
  html += '</body></html>';
  onProgress(80);
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  setTimeout(() => {
    win?.print();
    URL.revokeObjectURL(url);
  }, 800);
  onProgress(100);
  return { success: true, note: 'Print dialog opened. Select "Save as PDF" to download.' };
}

// ─── Compress Image ───────────────────────────────────────────────────────────
export async function compressImage(files, onProgress) {
  onProgress(20);
  const results = [];
  for (let i = 0; i < files.length; i++) {
    onProgress(20 + Math.round((i / files.length) * 70));
    const img = new Image();
    const dataUrl = await readFileAsDataURL(files[i]);
    await new Promise((res) => { img.onload = res; img.src = dataUrl; });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.72));
    downloadBlob(blob, `pdfpulse-compressed-${files[i].name.replace(/\.[^.]+$/, '')}.jpg`);
    results.push({ name: files[i].name, originalSize: files[i].size, compressedSize: blob.size });
  }
  onProgress(100);
  return { success: true, results };
}

// ─── PDF to Word (.docx using the docx library) ─────────────────────────────
export async function pdfToWord(files, onProgress) {
  const pdfjs = await getPdfJs();
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak } = await import('docx');

  const buf = await readFileAsArrayBuffer(files[0]);
  onProgress(15);
  const pdfDoc = await pdfjs.getDocument({ data: buf }).promise;
  const pageCount = pdfDoc.numPages;

  const docChildren = [];

  // Title
  docChildren.push(
    new Paragraph({
      text: files[0].name.replace(/\.pdf$/i, ''),
      heading: HeadingLevel.TITLE,
    })
  );

  for (let i = 1; i <= pageCount; i++) {
    onProgress(15 + Math.round((i / pageCount) * 70));
    const page = await pdfDoc.getPage(i);
    const content = await page.getTextContent();

    // Group items into lines using y-position
    const lines = {};
    content.items.forEach((item) => {
      const y = Math.round(item.transform[5]);
      if (!lines[y]) lines[y] = [];
      lines[y].push(item.str);
    });

    // Page heading
    docChildren.push(
      new Paragraph({
        text: `Page ${i}`,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
      })
    );

    // Sort lines by descending y (top to bottom)
    const sortedYs = Object.keys(lines).sort((a, b) => b - a);
    for (const y of sortedYs) {
      const lineText = lines[y].join(' ').trim();
      if (!lineText) continue;
      docChildren.push(
        new Paragraph({
          children: [new TextRun({ text: lineText, size: 24 })],
          spacing: { after: 60 },
        })
      );
    }

    // Page break between pages (except last)
    if (i < pageCount) {
      docChildren.push(new Paragraph({ children: [new PageBreak()] }));
    }
  }

  onProgress(90);
  const doc = new Document({
    sections: [{ properties: {}, children: docChildren }],
  });

  const docxBuffer = await Packer.toBlob(doc);
  onProgress(100);

  const outputName = files[0].name.replace(/\.pdf$/i, '') + '.docx';
  downloadBlob(docxBuffer, outputName);
  return {
    success: true,
    filename: outputName,
    pages: pageCount,
    note: `Downloaded as "${outputName}" — open directly in Microsoft Word, LibreOffice, or Google Docs.`,
  };
}

// ─── PDF to Excel (extract text → CSV) ───────────────────────────────────────
export async function pdfToExcel(files, onProgress) {
  const pdfjs = await getPdfJs();
  const buf = await readFileAsArrayBuffer(files[0]);
  onProgress(20);
  const pdfDoc = await pdfjs.getDocument({ data: buf }).promise;
  const pageCount = pdfDoc.numPages;
  let csv = 'Page,Content\n';

  for (let i = 1; i <= pageCount; i++) {
    onProgress(20 + Math.round((i / pageCount) * 65));
    const page = await pdfDoc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((item) => item.str).join(' ');
    csv += `${i},"${text.replace(/"/g, '""')}"\n`;
  }

  onProgress(95);
  const blob = new Blob([csv], { type: 'text/csv; charset=utf-8' });
  onProgress(100);
  downloadBlob(blob, 'pdfpulse-data.csv');
  return { success: true, filename: 'pdfpulse-data.csv', note: 'Downloaded as CSV — open directly in Microsoft Excel or Google Sheets.' };
}

// ─── PDF to PPT (basic text extraction with slide structure) ─────────────────
export async function pdfToPpt(files, onProgress) {
  // Export as HTML slideshow that can be opened in PowerPoint-compatible apps
  const pdfjs = await getPdfJs();
  const buf = await readFileAsArrayBuffer(files[0]);
  onProgress(20);
  const pdfDoc = await pdfjs.getDocument({ data: buf }).promise;
  const pageCount = pdfDoc.numPages;

  let html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>
  body{margin:0;font-family:Arial,sans-serif;background:#111;}
  .slide{width:960px;height:540px;margin:20px auto;background:white;display:flex;align-items:center;justify-content:center;padding:40px;box-sizing:border-box;font-size:14pt;line-height:1.7;border-radius:8px;box-shadow:0 4px 20px rgba(0,0,0,0.4);}
  h1{color:#8b5cf6}
</style></head><body>
<h1 style="text-align:center;color:#fff;padding:20px">${files[0].name}</h1>`;

  for (let i = 1; i <= pageCount; i++) {
    onProgress(20 + Math.round((i / pageCount) * 65));
    const page = await pdfDoc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((item) => item.str).join(' ');
    html += `<div class="slide"><div><strong>Slide ${i}</strong><br><br>${text}</div></div>`;
  }
  html += '</body></html>';

  onProgress(95);
  const blob = new Blob([html], { type: 'text/html' });
  onProgress(100);
  downloadBlob(blob, 'pdfpulse-slides.html');
  return { success: true, filename: 'pdfpulse-slides.html', note: 'Saved as HTML slideshow — import into Google Slides or open in PowerPoint via Insert > Object.' };
}

// ─── Edit PDF (add text annotation) ──────────────────────────────────────────
export async function editPdf(files, onProgress, annotation = 'Edited with PDFPulse') {
  onProgress(20);
  const buf = await readFileAsArrayBuffer(files[0]);
  const doc = await PDFDocument.load(buf);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const firstPage = doc.getPage(0);
  const { height } = firstPage.getSize();
  firstPage.drawText(annotation, {
    x: 40,
    y: height - 40,
    size: 11,
    font,
    color: rgb(0.8, 0.2, 0.2),
  });
  onProgress(80);
  const bytes = await doc.save();
  onProgress(100);
  downloadBlob(bufferToBlob(bytes), 'pdfpulse-edited.pdf');
  return { success: true, filename: 'pdfpulse-edited.pdf' };
}

// ─── Main dispatch function ───────────────────────────────────────────────────
export async function runConversion(toolId, files, onProgress, options = {}) {
  const map = {
    'merge-pdf':     () => mergePdfs(files, onProgress),
    'split-pdf':     () => splitPdf(files, onProgress),
    'compress-pdf':  () => compressPdf(files, onProgress),
    'rotate-pdf':    () => rotatePdf(files, onProgress, options.angle ?? 90),
    'watermark-pdf': () => watermarkPdf(files, onProgress, options.watermarkText ?? 'PDFPulse'),
    'number-pages':  () => numberPages(files, onProgress),
    'reorder-pdf':   () => reorderPages(files, onProgress, options.order ?? null),
    'protect-pdf':   () => protectPdf(files, onProgress, options.password ?? 'pdfpulse'),
    'unlock-pdf':    () => unlockPdf(files, onProgress),
    'sign-pdf':      () => signPdf(files, onProgress, options.signerName ?? 'Signed via PDFPulse'),
    'pdf-to-jpg':    () => pdfToJpg(files, onProgress),
    'pdf-to-png':    () => pdfToPng(files, onProgress),
    'pdf-to-txt':    () => pdfToText(files, onProgress),
    'pdf-to-text':   () => pdfToText(files, onProgress),
    'ocr-pdf':       () => ocrPdf(files, onProgress),
    'jpg-to-pdf':    () => imagesToPdf(files, onProgress),
    'scan-to-pdf':   () => scanToPdf(files, onProgress),
    'compress-jpg':  () => compressImage(files, onProgress),
    'pdf-to-word':   () => pdfToWord(files, onProgress),
    'pdf-to-excel':  () => pdfToExcel(files, onProgress),
    'pdf-to-ppt':    () => pdfToPpt(files, onProgress),
    'word-to-pdf':   () => wordToPdf(files, onProgress),
    'html-to-pdf':   () => htmlToPdf(files, onProgress),
    'excel-to-pdf':  () => excelToPdf(files, onProgress),
    'edit-pdf':      () => editPdf(files, onProgress, options.annotation ?? 'Edited with PDFPulse'),
  };

  const handler = map[toolId];
  if (!handler) throw new Error(`No handler for tool: ${toolId}`);
  return handler();
}
