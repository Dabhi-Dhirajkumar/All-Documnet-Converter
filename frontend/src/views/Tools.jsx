import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FileText, FileImage, FileCode, FileVideo,
  Minimize2, Merge, Scissors, Lock, Unlock,
  RotateCw, Stamp, ScanLine, AlignLeft, Layers,
  ArrowRight, Search, Zap, Star, Sparkles
} from 'lucide-react';

// ─── Data ────────────────────────────────────────────────────────────────────

const categories = [
  { id: 'all',       label: 'All Tools',    icon: Layers },
  { id: 'convert',   label: 'Convert PDF',  icon: FileCode },
  { id: 'compress',  label: 'Compress',     icon: Minimize2 },
  { id: 'organize',  label: 'Organize',     icon: Merge },
  { id: 'edit',      label: 'Edit',         icon: AlignLeft },
  { id: 'security',  label: 'Security',     icon: Lock },
  { id: 'scan',      label: 'Scan & OCR',   icon: ScanLine },
  { id: 'image',     label: 'Image Tools',  icon: Sparkles },
];

const tools = [
  // Convert
  { id: 'pdf-to-word',    cat: 'convert',  icon: FileText,  label: 'PDF to Word',      desc: 'Convert PDF to editable DOCX with perfect layout.',  badge: 'Popular',  color: '#3b82f6' },
  { id: 'pdf-to-jpg',     cat: 'convert',  icon: FileImage, label: 'PDF to JPG',       desc: 'Export every page as a high-resolution image.',       badge: null,        color: '#f59e0b' },
  { id: 'pdf-to-png',     cat: 'convert',  icon: FileImage, label: 'PDF to PNG',       desc: 'Convert PDF pages to lossless PNG images.',           badge: null,        color: '#10b981' },
  { id: 'pdf-to-excel',   cat: 'convert',  icon: FileCode,  label: 'PDF to Excel',     desc: 'Extract tables and data into an XLSX spreadsheet.',   badge: 'New',       color: '#22c55e' },
  { id: 'pdf-to-ppt',     cat: 'convert',  icon: FileVideo, label: 'PDF to PPT',       desc: 'Turn your PDF slides into editable PowerPoint.',      badge: null,        color: '#a855f7' },
  { id: 'pdf-to-txt',     cat: 'convert',  icon: FileText,  label: 'PDF to Text',      desc: 'Extract all text content from a PDF instantly.',      badge: null,        color: '#06b6d4' },
  { id: 'word-to-pdf',    cat: 'convert',  icon: FileText,  label: 'Word to PDF',      desc: 'Convert DOCX files to PDF with exact formatting.',    badge: 'Popular',  color: '#3b82f6' },
  { id: 'jpg-to-pdf',     cat: 'convert',  icon: FileImage, label: 'JPG to PDF',       desc: 'Combine images into a single PDF document.',          badge: null,        color: '#f59e0b' },
  { id: 'excel-to-pdf',   cat: 'convert',  icon: FileCode,  label: 'Excel to PDF',     desc: 'Export your XLSX spreadsheet as a PDF file.',         badge: null,        color: '#22c55e' },
  { id: 'html-to-pdf',    cat: 'convert',  icon: FileCode,  label: 'HTML to PDF',      desc: 'Convert any webpage or HTML file to PDF.',            badge: 'New',       color: '#f43f5e' },
  // Compress
  { id: 'compress-pdf',   cat: 'compress', icon: Minimize2, label: 'Compress PDF',     desc: 'Reduce PDF file size while keeping quality high.',    badge: 'Popular',  color: '#8b5cf6' },
  { id: 'compress-jpg',   cat: 'compress', icon: FileImage, label: 'Compress Image',   desc: 'Shrink JPG/PNG images for web and email sharing.',    badge: null,        color: '#f59e0b' },
  // Organize
  { id: 'merge-pdf',      cat: 'organize', icon: Merge,     label: 'Merge PDF',        desc: 'Combine multiple PDFs into one document.',            badge: 'Popular',  color: '#06b6d4' },
  { id: 'split-pdf',      cat: 'organize', icon: Scissors,  label: 'Split PDF',        desc: 'Break a PDF into separate pages or sections.',        badge: null,        color: '#f59e0b' },
  { id: 'rotate-pdf',     cat: 'organize', icon: RotateCw,  label: 'Rotate PDF',       desc: 'Rotate pages in bulk to fix orientation issues.',     badge: null,        color: '#10b981' },
  { id: 'reorder-pdf',    cat: 'organize', icon: Layers,    label: 'Reorder Pages',    desc: 'Drag and drop PDF pages into any order you want.',    badge: null,        color: '#a855f7' },
  // Edit
  { id: 'edit-pdf',       cat: 'edit',     icon: AlignLeft, label: 'Edit PDF',         desc: 'Add text, images, and annotations to any PDF.',       badge: 'Popular',  color: '#8b5cf6' },
  { id: 'watermark-pdf',  cat: 'edit',     icon: Stamp,     label: 'Watermark PDF',    desc: 'Add a custom text or image watermark to your PDF.',   badge: null,        color: '#06b6d4' },
  { id: 'number-pages',   cat: 'edit',     icon: FileText,  label: 'Number Pages',     desc: 'Insert page numbers anywhere on your PDF.',           badge: null,        color: '#f43f5e' },
  // Security
  { id: 'protect-pdf',    cat: 'security', icon: Lock,      label: 'Protect PDF',      desc: 'Password-protect your PDF to restrict access.',       badge: null,        color: '#f43f5e' },
  { id: 'unlock-pdf',     cat: 'security', icon: Unlock,    label: 'Unlock PDF',       desc: 'Remove password protection from any PDF file.',       badge: null,        color: '#22c55e' },
  { id: 'sign-pdf',       cat: 'security', icon: Stamp,     label: 'Sign PDF',         desc: 'Add a legally binding electronic signature.',         badge: 'New',       color: '#8b5cf6' },
  // Scan
  { id: 'ocr-pdf',        cat: 'scan',     icon: ScanLine,  label: 'OCR PDF',          desc: 'Convert scanned documents into searchable text.',     badge: 'New',       color: '#06b6d4' },
  { id: 'scan-to-pdf',    cat: 'scan',     icon: ScanLine,  label: 'Scan to PDF',      desc: 'Use your camera to scan documents as PDF.',           badge: null,        color: '#a855f7' },
  // Image
  { id: 'photo-to-4k',   cat: 'image',    icon: Sparkles,  label: 'Photo to 4K HD',   desc: 'Upscale & enhance any photo to crystal-clear 4K HD quality using AI-grade super-sampling.', badge: 'New', color: '#f43f5e' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

const ToolCard = ({ tool }) => (
  <Link to={`/tools/${tool.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -6, boxShadow: `0 20px 40px -10px ${tool.color}40` }}
      transition={{ duration: 0.2 }}
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '20px',
        padding: '1.75rem',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
      }}
    >
      {/* Glow */}
      <div style={{
        position: 'absolute', top: '-20px', right: '-20px',
        width: '80px', height: '80px',
        background: tool.color, filter: 'blur(40px)', opacity: 0.15,
      }} />

      {/* Icon + Badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{
          width: '52px', height: '52px', borderRadius: '14px',
          background: `${tool.color}18`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: tool.color,
        }}>
          <tool.icon size={26} />
        </div>
        {tool.badge && (
          <span style={{
            fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em',
            padding: '0.25rem 0.7rem', borderRadius: '30px',
            background: tool.badge === 'New' ? 'rgba(34,197,94,0.15)' : 'rgba(139,92,246,0.15)',
            color: tool.badge === 'New' ? '#22c55e' : '#a78bfa',
            border: `1px solid ${tool.badge === 'New' ? 'rgba(34,197,94,0.3)' : 'rgba(139,92,246,0.3)'}`,
          }}>
            {tool.badge === 'Popular' && <Star size={10} style={{ marginRight: '3px', display: 'inline' }} />}
            {tool.badge}
          </span>
        )}
      </div>

      {/* Text */}
      <div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>{tool.label}</h3>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', lineHeight: 1.5 }}>{tool.desc}</p>
      </div>

      {/* CTA */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: tool.color, fontSize: '0.85rem', fontWeight: 600, marginTop: 'auto' }}>
        Use Tool <ArrowRight size={15} />
      </div>
    </motion.div>
  </Link>
);

// ─── Main View ────────────────────────────────────────────────────────────────

function Tools() {
  const [active, setActive] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = tools.filter(t => {
    const matchCat = active === 'all' || t.cat === active;
    const matchSearch = t.label.toLowerCase().includes(search.toLowerCase()) ||
                        t.desc.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <>
      <div className="bg-blobs">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
      </div>

      {/* Navbar */}
      <nav className="glass" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, borderBottom: '1px solid var(--glass-border)' }}>
        <div className="container" style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '1.5rem', fontWeight: 800, textDecoration: 'none' }}>
            <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={24} color="white" />
            </div>
            <span className="gradient-text">PDFPULSE</span>
          </Link>
          <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', fontWeight: 500 }}>
            <Link to="/" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>Home</Link>
            <Link to="/tools" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Tools</Link>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/signin" className="btn btn-ghost" style={{ padding: '0.6rem 1.4rem', textDecoration: 'none' }}>Sign In</Link>
            <Link to="/signup" className="btn btn-primary" style={{ padding: '0.6rem 1.4rem', textDecoration: 'none' }}>Sign Up</Link>
          </div>
        </div>
      </nav>

      <main style={{ paddingTop: '110px', paddingBottom: '6rem' }}>
        <div className="container">

          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', marginBottom: '3.5rem' }}
          >
            <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', marginBottom: '1rem' }}>
              All <span className="gradient-text">Conversion</span> Tools
            </h1>
            <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', maxWidth: '560px', margin: '0 auto 2rem' }}>
              {tools.length}+ powerful tools to handle every PDF task — convert, compress, edit, secure and more.
            </p>

            {/* Search */}
            <div style={{ position: 'relative', maxWidth: '420px', margin: '0 auto' }}>
              <Search size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                id="tools-search"
                type="text"
                placeholder="Search tools…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '14px',
                  padding: '0.85rem 1rem 0.85rem 2.8rem',
                  color: 'var(--text-main)',
                  fontSize: '1rem',
                  fontFamily: 'var(--font-main)',
                  outline: 'none',
                }}
              />
            </div>
          </motion.div>

          {/* Category Tabs */}
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '3rem' }}>
            {categories.map(cat => {
              const isActive = active === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActive(cat.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.6rem 1.2rem', borderRadius: '30px', cursor: 'pointer',
                    fontFamily: 'var(--font-main)', fontSize: '0.9rem', fontWeight: 600,
                    border: `1px solid ${isActive ? 'var(--primary)' : 'var(--glass-border)'}`,
                    background: isActive ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.03)',
                    color: isActive ? 'var(--primary)' : 'var(--text-dim)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <cat.icon size={16} />
                  {cat.label}
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700,
                    padding: '0.15rem 0.5rem', borderRadius: '30px',
                    background: isActive ? 'rgba(139,92,246,0.25)' : 'rgba(255,255,255,0.07)',
                  }}>
                    {cat.id === 'all' ? tools.length : tools.filter(t => t.cat === cat.id).length}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Stats Bar */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>
              Showing <strong style={{ color: 'var(--text-main)' }}>{filtered.length}</strong> tool{filtered.length !== 1 ? 's' : ''}
              {search && ` matching "${search}"`}
            </span>
          </div>

          {/* Tools Grid */}
          <AnimatePresence mode="wait">
            {filtered.length > 0 ? (
              <motion.div
                key={active + search}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  gap: '1.5rem',
                }}
              >
                {filtered.map(tool => <ToolCard key={tool.id} tool={tool} />)}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ textAlign: 'center', padding: '5rem 0' }}
              >
                <Zap size={48} style={{ color: 'var(--text-dim)', margin: '0 auto 1rem' }} />
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No tools found</h3>
                <p style={{ color: 'var(--text-dim)' }}>Try a different search term or category.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}

export default Tools;
