import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import {
  FileText, FileImage, FileCode, FileVideo,
  Minimize2, Merge, Scissors, Lock, Unlock,
  RotateCw, Stamp, ScanLine, AlignLeft, Layers,
  Upload, Download, Trash2, CheckCircle2, ArrowLeft,
  FileUp, AlertCircle, Zap, Info
} from 'lucide-react';
import { runConversion } from '../services/conversionService';

// ─── Tool Registry ─────────────────────────────────────────────────────────────
const toolRegistry = {
  'pdf-to-word':   { label: 'PDF to Word',      desc: 'Extract text from PDF and generate a real editable .docx document — opens in Word, LibreOffice, and Google Docs.',  icon: FileText,  color: '#3b82f6', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.docx', outputLabel: 'Word Document (.docx)' },
  'pdf-to-jpg':    { label: 'PDF to JPG',       desc: 'Export every page of your PDF as a high-resolution JPG image.',                                         icon: FileImage, color: '#f59e0b', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.jpg',  outputLabel: 'JPG Image(s)' },
  'pdf-to-png':    { label: 'PDF to PNG',       desc: 'Convert PDF pages into lossless PNG images.',                                                            icon: FileImage, color: '#10b981', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.png',  outputLabel: 'PNG Image(s)' },
  'pdf-to-excel':  { label: 'PDF to Excel',     desc: 'Extract text and data from PDF into a CSV spreadsheet — opens directly in Excel or Google Sheets.',     icon: FileCode,  color: '#22c55e', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.csv',  outputLabel: 'CSV Spreadsheet (.csv)' },
  'pdf-to-ppt':    { label: 'PDF to PPT',       desc: 'Convert PDF pages into an HTML slideshow importable into Google Slides or PowerPoint.',                  icon: FileVideo, color: '#a855f7', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.html', outputLabel: 'HTML Slideshow (.html)' },
  'pdf-to-txt':    { label: 'PDF to Text',      desc: 'Extract all readable text from your PDF instantly.',                                                     icon: FileText,  color: '#06b6d4', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.txt',  outputLabel: 'Plain Text (.txt)' },
  'word-to-pdf':   { label: 'Word to PDF',      desc: 'Convert DOCX to PDF via your browser print dialog — select "Save as PDF".',                             icon: FileText,  color: '#3b82f6', accept: {'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'], 'application/msword': ['.doc']}, acceptLabel: 'DOC / DOCX', outputExt: '.pdf', outputLabel: 'PDF via Print Dialog' },
  'jpg-to-pdf':    { label: 'JPG to PDF',       desc: 'Combine one or more images into a single PDF document.',                                                 icon: FileImage, color: '#f59e0b', accept: {'image/jpeg': ['.jpg','.jpeg'],'image/png': ['.png']}, acceptLabel: 'JPG / PNG', outputExt: '.pdf', outputLabel: 'PDF Document (.pdf)', multi: true },
  'excel-to-pdf':  { label: 'Excel to PDF',     desc: 'Export Excel spreadsheet to PDF via the browser print dialog.',                                          icon: FileCode,  color: '#22c55e', accept: {'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],'application/vnd.ms-excel': ['.xls']}, acceptLabel: 'XLS / XLSX', outputExt: '.pdf', outputLabel: 'PDF via Print Dialog' },
  'html-to-pdf':   { label: 'HTML to PDF',      desc: 'Open your HTML file and print to PDF using "Save as PDF" in your browser.',                             icon: FileCode,  color: '#f43f5e', accept: {'text/html': ['.html','.htm']}, acceptLabel: 'HTML / HTM', outputExt: '.pdf', outputLabel: 'PDF via Print Dialog' },
  'compress-pdf':  { label: 'Compress PDF',     desc: 'Reduce PDF file size using object stream compression.',                                                  icon: Minimize2, color: '#8b5cf6', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.pdf',  outputLabel: 'Compressed PDF (.pdf)' },
  'compress-jpg':  { label: 'Compress Image',   desc: 'Compress JPG/PNG images at 72% quality for easy sharing.',                                               icon: FileImage, color: '#f59e0b', accept: {'image/jpeg': ['.jpg','.jpeg'],'image/png': ['.png']}, acceptLabel: 'JPG / PNG', outputExt: '.jpg', outputLabel: 'Compressed JPG (.jpg)', multi: true },
  'merge-pdf':     { label: 'Merge PDF',        desc: 'Combine multiple PDFs into one document.',                                                               icon: Merge,     color: '#06b6d4', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF (multiple)', outputExt: '.pdf', outputLabel: 'Merged PDF (.pdf)', multi: true },
  'split-pdf':     { label: 'Split PDF',        desc: 'Break a PDF into individual pages — downloads as a ZIP file.',                                           icon: Scissors,  color: '#f59e0b', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.zip',  outputLabel: 'ZIP of Pages (.zip)' },
  'rotate-pdf':    { label: 'Rotate PDF',       desc: 'Rotate all PDF pages 90°, 180°, or 270°.',                                                              icon: RotateCw,  color: '#10b981', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.pdf',  outputLabel: 'Rotated PDF (.pdf)', options: ['rotation'] },
  'reorder-pdf':   { label: 'Reorder Pages',    desc: 'Reverse the page order of your PDF (custom reorder UI coming soon).',                                    icon: Layers,    color: '#a855f7', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.pdf',  outputLabel: 'Reordered PDF (.pdf)' },
  'edit-pdf':      { label: 'Edit PDF',         desc: 'Add a custom text annotation to the first page of your PDF.',                                            icon: AlignLeft, color: '#8b5cf6', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.pdf',  outputLabel: 'Edited PDF (.pdf)', options: ['annotation'] },
  'watermark-pdf': { label: 'Watermark PDF',    desc: 'Stamp a diagonal text watermark on all pages.',                                                          icon: Stamp,     color: '#06b6d4', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.pdf',  outputLabel: 'Watermarked PDF (.pdf)', options: ['watermark'] },
  'number-pages':  { label: 'Number Pages',     desc: 'Add "Page X / Total" numbers at the bottom center of each page.',                                       icon: FileText,  color: '#f43f5e', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.pdf',  outputLabel: 'Numbered PDF (.pdf)' },
  'protect-pdf':   { label: 'Protect PDF',      desc: 'Add metadata-based protection and a keyword stamp to your PDF.',                                         icon: Lock,      color: '#f43f5e', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.pdf',  outputLabel: 'Protected PDF (.pdf)', options: ['password'] },
  'unlock-pdf':    { label: 'Unlock PDF',       desc: 'Remove encryption flags from a locked PDF file.',                                                        icon: Unlock,    color: '#22c55e', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.pdf',  outputLabel: 'Unlocked PDF (.pdf)' },
  'sign-pdf':      { label: 'Sign PDF',         desc: 'Add your name and date as an electronic signature on the last page.',                                    icon: Stamp,     color: '#8b5cf6', accept: {'application/pdf': ['.pdf']}, acceptLabel: 'PDF', outputExt: '.pdf',  outputLabel: 'Signed PDF (.pdf)', options: ['signerName'] },
  'ocr-pdf':       { label: 'OCR PDF',          desc: 'Extract searchable text from scanned PDFs and image-based documents.',                                   icon: ScanLine,  color: '#06b6d4', accept: {'application/pdf': ['.pdf'],'image/jpeg': ['.jpg'],'image/png': ['.png']}, acceptLabel: 'PDF / JPG / PNG', outputExt: '.txt', outputLabel: 'Searchable Text (.txt)' },
  'scan-to-pdf':   { label: 'Scan to PDF',      desc: 'Convert scanned photos or images into a clean PDF document.',                                            icon: ScanLine,  color: '#a855f7', accept: {'image/jpeg': ['.jpg','.jpeg'],'image/png': ['.png']}, acceptLabel: 'JPG / PNG', outputExt: '.pdf', outputLabel: 'PDF Document (.pdf)', multi: true },
};

// ── Step indicator ─────────────────────────────────────────────────────────────
const Step = ({ num, label, active, done }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', flex: 1 }}>
    <div style={{ width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', background: done ? '#22c55e' : active ? 'var(--primary)' : 'rgba(255,255,255,0.07)', color: done || active ? 'white' : 'var(--text-dim)', transition: 'all 0.3s ease' }}>
      {done ? <CheckCircle2 size={18} /> : num}
    </div>
    <span style={{ fontSize: '0.75rem', color: active ? 'var(--text-main)' : 'var(--text-dim)', fontWeight: active ? 600 : 400 }}>{label}</span>
  </div>
);
const StepLine = ({ done }) => (
  <div style={{ flex: 1, height: '2px', background: done ? '#22c55e' : 'rgba(255,255,255,0.08)', marginBottom: '1.4rem', transition: 'background 0.3s ease' }} />
);

// ── Option inputs ──────────────────────────────────────────────────────────────
const OptionInput = ({ label, value, onChange, type = 'text', placeholder }) => (
  <div style={{ marginTop: '1.25rem' }}>
    <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-dim)' }}>{label}</label>
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '10px', padding: '0.75rem 1rem', color: 'var(--text-main)', fontSize: '0.95rem', fontFamily: 'var(--font-main)', outline: 'none' }}
    />
  </div>
);

// ── Main ───────────────────────────────────────────────────────────────────────
function ConvertPage() {
  const { toolId } = useParams();
  const navigate = useNavigate();
  const tool = toolRegistry[toolId];

  const [files, setFiles] = useState([]);
  const [step, setStep] = useState(1);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // For merge-pdf: how many PDFs the user wants to combine
  const [numFilesTarget, setNumFilesTarget] = useState(2);

  // Tool-specific options
  const [watermarkText, setWatermarkText] = useState('PDFPulse');
  const [angle, setAngle] = useState('90');
  const [password, setPassword] = useState('');
  const [signerName, setSignerName] = useState('');
  const [annotation, setAnnotation] = useState('');

  const onDrop = useCallback(accepted => {
    setFiles(prev => {
      const existing = new Set(prev.map(f => f.name));
      return [...prev, ...accepted.filter(f => !existing.has(f.name))];
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: tool?.accept,
    multiple: true, // always allow multi-select; registry controls merge logic
  });

  // Separate ref-based input for the "Add More Files" button (multi tools)
  const addMoreInputRef = React.useRef(null);
  const handleAddMoreClick = () => addMoreInputRef.current?.click();
  const handleAddMoreChange = (e) => {
    const newFiles = Array.from(e.target.files || []);
    if (newFiles.length) onDrop(newFiles);
    e.target.value = '';
  };

  const removeFile = name => setFiles(f => f.filter(x => x.name !== name));
  const formatSize = bytes => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  const handleConvert = async () => {
    setStep(2);
    setProgress(0);
    setError(null);

    const options = {
      watermarkText,
      angle: parseInt(angle),
      password,
      signerName,
      annotation,
    };

    try {
      const res = await runConversion(toolId, files, (p) => setProgress(Math.min(100, p)), options);
      setResult(res);
      setStep(3);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Conversion failed. Please try again.');
      setStep(1);
    }
  };

  const reset = () => { setFiles([]); setStep(1); setProgress(0); setResult(null); setError(null); };

  if (!tool) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
        <AlertCircle size={60} style={{ color: '#f43f5e' }} />
        <h2>Tool Not Found</h2>
        <Link to="/tools" className="btn btn-primary">Back to Tools</Link>
      </div>
    );
  }

  const IconComp = tool.icon;
  const hasOptions = tool.options && tool.options.length > 0;

  return (
    <>
      <div className="bg-blobs"><div className="blob blob-1" /><div className="blob blob-2" /></div>

      <nav className="glass" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, borderBottom: '1px solid var(--glass-border)' }}>
        <div className="container" style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '1.5rem', fontWeight: 800, textDecoration: 'none' }}>
            <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={24} color="white" />
            </div>
            <span className="gradient-text">PDFPULSE</span>
          </Link>
          <button onClick={() => navigate('/tools')} className="btn btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ArrowLeft size={18} /> All Tools
          </button>
        </div>
      </nav>

      <main style={{ paddingTop: '110px', paddingBottom: '6rem', minHeight: '100vh' }}>
        <div className="container" style={{ maxWidth: '780px' }}>

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div style={{ width: '72px', height: '72px', borderRadius: '20px', background: `${tool.color}20`, color: tool.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <IconComp size={36} />
            </div>
            <h1 style={{ fontSize: 'clamp(1.8rem,5vw,3rem)', marginBottom: '0.75rem' }}>{tool.label}</h1>
            <p style={{ color: 'var(--text-dim)', fontSize: '1.05rem', maxWidth: '520px', margin: '0 auto' }}>{tool.desc}</p>
            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.25rem' }}>
              <span style={{ padding: '0.3rem 0.9rem', borderRadius: '30px', fontSize: '0.8rem', fontWeight: 600, background: `${tool.color}18`, color: tool.color, border: `1px solid ${tool.color}40` }}>Input: {tool.acceptLabel}</span>
              <span style={{ padding: '0.3rem 0.9rem', borderRadius: '30px', fontSize: '0.8rem', fontWeight: 600, background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}>Output: {tool.outputLabel}</span>
            </div>
          </motion.div>

          {/* Steps */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2.5rem' }}>
            <Step num={1} label="Upload" active={step === 1} done={step > 1} />
            <StepLine done={step > 1} />
            <Step num={2} label="Convert" active={step === 2} done={step > 2} />
            <StepLine done={step > 2} />
            <Step num={3} label="Download" active={step === 3} done={false} />
          </div>

          <AnimatePresence mode="wait">

            {/* ── Step 1: Upload ── */}
            {step === 1 && (
              <motion.div key="upload" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <div className="glass" style={{ borderRadius: '28px', padding: '2.5rem', boxShadow: '0 25px 60px -10px rgba(0,0,0,0.4)' }}>

                  {error && (
                    <div style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start', color: '#f43f5e' }}>
                      <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <p style={{ fontSize: '0.9rem' }}>{error}</p>
                    </div>
                  )}

                  {/* ── Merge PDF: number-of-docs selector ── */}
                  {toolId === 'merge-pdf' && (
                    <div style={{ marginBottom: '1.5rem', padding: '1.1rem 1.4rem', borderRadius: '16px', background: `${tool.color}0d`, border: `1px solid ${tool.color}35`, display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '200px' }}>
                        <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>📂 How many PDFs do you want to merge?</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Set a target, then add your PDF files below.</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                          onClick={() => setNumFilesTarget(n => Math.max(2, n - 1))}
                          style={{ width: '36px', height: '36px', borderRadius: '10px', border: `1px solid ${tool.color}50`, background: `${tool.color}15`, color: tool.color, fontSize: '1.2rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >−</button>
                        <input
                          type="number"
                          min={2}
                          max={30}
                          value={numFilesTarget}
                          onChange={e => setNumFilesTarget(Math.max(2, Math.min(30, parseInt(e.target.value) || 2)))}
                          style={{ width: '60px', textAlign: 'center', background: 'rgba(255,255,255,0.07)', border: `1px solid ${tool.color}50`, borderRadius: '10px', padding: '0.45rem 0.6rem', color: 'var(--text-main)', fontSize: '1.1rem', fontWeight: 700, fontFamily: 'var(--font-main)', outline: 'none' }}
                        />
                        <button
                          onClick={() => setNumFilesTarget(n => Math.min(30, n + 1))}
                          style={{ width: '36px', height: '36px', borderRadius: '10px', border: `1px solid ${tool.color}50`, background: `${tool.color}15`, color: tool.color, fontSize: '1.2rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >+</button>
                        <span style={{ marginLeft: '0.4rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>PDFs</span>
                      </div>
                      {/* Progress badge */}
                      <div style={{ padding: '0.4rem 1rem', borderRadius: '30px', background: files.length >= numFilesTarget ? 'rgba(34,197,94,0.15)' : `${tool.color}15`, border: `1px solid ${files.length >= numFilesTarget ? 'rgba(34,197,94,0.4)' : tool.color + '40'}`, color: files.length >= numFilesTarget ? '#22c55e' : tool.color, fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                        {files.length} / {numFilesTarget} added
                      </div>
                    </div>
                  )}

                  {/* Dropzone */}
                  <div {...getRootProps()} style={{ border: `2px dashed ${isDragActive ? tool.color : 'var(--glass-border)'}`, borderRadius: '20px', padding: '3rem 2rem', textAlign: 'center', cursor: 'pointer', background: isDragActive ? `${tool.color}08` : 'rgba(255,255,255,0.01)', transition: 'all 0.25s ease' }}>
                    <input {...getInputProps()} />
                    <motion.div animate={{ y: isDragActive ? -8 : 0 }}>
                      <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: `${tool.color}15`, color: tool.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                        <FileUp size={36} />
                      </div>
                      <h3 style={{ fontSize: '1.3rem', marginBottom: '0.4rem' }}>
                        {isDragActive ? 'Drop files here!' : (
                          toolId === 'merge-pdf'
                            ? `Click to select ${numFilesTarget} PDF${numFilesTarget > 1 ? 's' : ''} at once`
                            : `Select ${tool.acceptLabel} file${tool.multi ? 's' : ''}`
                        )}
                      </h3>
                      <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginBottom: '1rem' }}>or drag & drop {toolId === 'merge-pdf' ? 'multiple PDFs' : ''}</p>
                      <span style={{ padding: '0.35rem 1rem', borderRadius: '30px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                        Accepts: <strong style={{ color: 'var(--text-main)' }}>{tool.acceptLabel}</strong>
                      </span>
                    </motion.div>
                  </div>

                  {/* File list */}
                  <AnimatePresence>
                    {files.length > 0 && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                          <h4 style={{ fontWeight: 600 }}>Files ({files.length}{toolId === 'merge-pdf' ? ` / ${numFilesTarget}` : ''})</h4>
                          <button onClick={() => setFiles([])} style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'inherit' }}>Clear all</button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                          {files.map((f, idx) => (
                            <motion.div key={f.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                {toolId === 'merge-pdf' && (
                                  <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: `${tool.color}25`, color: tool.color, fontSize: '0.72rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{idx + 1}</span>
                                )}
                                <IconComp size={20} color={tool.color} />
                                <div>
                                  <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>{f.name}</p>
                                  <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>{formatSize(f.size)}</p>
                                </div>
                              </div>
                              <button onClick={() => removeFile(f.name)} style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}>
                                <Trash2 size={16} />
                              </button>
                            </motion.div>
                          ))}
                        </div>

                        {/* Add More Files button for multi-upload tools */}
                        {tool.multi && (
                          <div style={{ marginTop: '0.75rem' }}>
                            <input
                              ref={addMoreInputRef}
                              type="file"
                              multiple
                              accept={Object.keys(tool.accept).join(',')}
                              style={{ display: 'none' }}
                              onChange={handleAddMoreChange}
                            />
                            <button
                              onClick={handleAddMoreClick}
                              style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: `1.5px dashed ${tool.color}60`, background: `${tool.color}08`, color: tool.color, fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', fontFamily: 'var(--font-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                              onMouseEnter={e => { e.currentTarget.style.background = `${tool.color}18`; e.currentTarget.style.borderColor = tool.color; }}
                              onMouseLeave={e => { e.currentTarget.style.background = `${tool.color}08`; e.currentTarget.style.borderColor = `${tool.color}60`; }}
                            >
                              <FileUp size={16} /> + Add More {tool.acceptLabel} Files
                            </button>
                          </div>
                        )}

                        {/* Tool-specific options */}
                        {hasOptions && (
                          <div style={{ marginTop: '1.5rem', padding: '1.25rem', borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)' }}>
                            <h4 style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem', color: 'var(--text-dim)' }}>⚙️ Options</h4>
                            {tool.options.includes('watermark') && <OptionInput label="Watermark Text" value={watermarkText} onChange={setWatermarkText} placeholder="e.g. CONFIDENTIAL" />}
                            {tool.options.includes('rotation') && (
                              <div style={{ marginTop: '1.25rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-dim)' }}>Rotation Angle</label>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  {['90', '180', '270'].map(a => (
                                    <button key={a} onClick={() => setAngle(a)} style={{ flex: 1, padding: '0.6rem', borderRadius: '10px', border: `1px solid ${angle === a ? tool.color : 'var(--glass-border)'}`, background: angle === a ? `${tool.color}20` : 'transparent', color: angle === a ? tool.color : 'var(--text-dim)', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                                      {a}°
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                            {tool.options.includes('password') && <OptionInput label="Security Keyword" value={password} onChange={setPassword} type="password" placeholder="Enter a password" />}
                            {tool.options.includes('signerName') && <OptionInput label="Your Name (Signer)" value={signerName} onChange={setSignerName} placeholder="e.g. John Doe" />}
                            {tool.options.includes('annotation') && <OptionInput label="Annotation Text" value={annotation} onChange={setAnnotation} placeholder="e.g. Draft - Do Not Distribute" />}
                          </div>
                        )}

                        <button
                          onClick={handleConvert}
                          className="btn btn-primary"
                          style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem', padding: '1rem', fontSize: '1.05rem', background: tool.color, boxShadow: `0 10px 30px -10px ${tool.color}` }}
                        >
                          <Zap size={20} /> Convert to {tool.outputLabel}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Processing ── */}
            {step === 2 && (
              <motion.div key="processing" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="glass" style={{ borderRadius: '28px', padding: '4rem 2rem', textAlign: 'center' }}>
                  <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: `${tool.color}20`, color: tool.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
                    <IconComp size={44} style={{ animation: 'spin-pulse 1.5s ease infinite' }} />
                  </div>
                  <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Converting…</h2>
                  <p style={{ color: 'var(--text-dim)', marginBottom: '2.5rem' }}>Processing {files.length} file{files.length > 1 ? 's' : ''}. Please wait.</p>
                  <div style={{ maxWidth: '400px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                      <span style={{ color: 'var(--text-dim)' }}>Progress</span>
                      <span style={{ color: tool.color, fontWeight: 700 }}>{Math.min(100, Math.round(progress))}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.07)', borderRadius: '8px', overflow: 'hidden' }}>
                      <motion.div style={{ height: '100%', background: `linear-gradient(to right, ${tool.color}, var(--secondary))`, borderRadius: '8px' }} animate={{ width: `${Math.min(100, progress)}%` }} transition={{ duration: 0.2 }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 3: Done ── */}
            {step === 3 && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="glass" style={{ borderRadius: '28px', padding: '4rem 2rem', textAlign: 'center' }}>
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.1 }} style={{ color: '#22c55e', margin: '0 auto 1.5rem', display: 'inline-block' }}>
                    <CheckCircle2 size={80} />
                  </motion.div>
                  <h2 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>Conversion Complete!</h2>
                  <p style={{ color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
                    Output: <strong style={{ color: '#22c55e' }}>{result?.filename || tool.outputLabel}</strong>
                  </p>
                  {result?.note && (
                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.25)', borderRadius: '12px', padding: '0.9rem 1rem', margin: '1rem auto 1.5rem', maxWidth: '480px', textAlign: 'left' }}>
                      <Info size={18} style={{ color: '#06b6d4', flexShrink: 0, marginTop: '2px' }} />
                      <p style={{ color: '#06b6d4', fontSize: '0.85rem' }}>{result.note}</p>
                    </div>
                  )}
                  {result?.savedPercent && (
                    <p style={{ color: '#22c55e', fontWeight: 700, fontSize: '1.1rem', marginBottom: '1rem' }}>
                      🗜️ Saved {result.savedPercent}% ({(result.originalSize / 1024).toFixed(0)} KB → {(result.compressedSize / 1024).toFixed(0)} KB)
                    </p>
                  )}
                  {result?.pages && <p style={{ color: 'var(--text-dim)', marginBottom: '1rem', fontSize: '0.9rem' }}>📄 {result.pages} page{result.pages > 1 ? 's' : ''} processed</p>}
                  <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '3rem' }}>
                    {result?.note ? 'Check your browser/print dialog for the download.' : 'Your file was downloaded automatically to your Downloads folder.'}
                  </p>
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button onClick={reset} className="btn btn-ghost" style={{ padding: '1rem 2rem' }}>
                      <Upload size={18} /> Convert Another
                    </button>
                    <Link to="/tools" className="btn btn-primary" style={{ padding: '1rem 2rem', textDecoration: 'none' }}>
                      Browse More Tools →
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <style>{`
        @keyframes spin-pulse { 0%,100%{opacity:1;transform:scale(1) rotate(0deg);} 50%{opacity:0.7;transform:scale(1.08) rotate(180deg);} }
      `}</style>
    </>
  );
}

export default ConvertPage;
