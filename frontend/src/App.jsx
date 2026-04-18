import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FileUp, 
  FileText, 
  Image as ImageIcon, 
  Type, 
  Settings, 
  ShieldCheck, 
  Zap, 
  Lock,
  Download,
  Trash2,
  CheckCircle2,
  ChevronRight,
  Plus
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import confetti from 'canvas-confetti';

// --- Components ---

const Navbar = () => (
  <nav className="glass" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, borderBottom: '1px solid var(--glass-border)' }}>
    <div className="container" style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '1.5rem', fontWeight: 800, textDecoration: 'none' }}>
        <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FileText size={24} color="white" />
        </div>
        <span className="gradient-text">PDFPULSE</span>
      </Link>
      <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', fontWeight: 500 }}>
        <a href="#tools" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Features</a>
        <Link to="/tools" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>All Tools</Link>
        <a href="#pricing" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Pricing</a>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <Link to="/signin" className="btn btn-ghost" style={{ padding: '0.6rem 1.4rem', textDecoration: 'none' }}>Sign In</Link>
        <Link to="/signup" className="btn btn-primary" style={{ padding: '0.6rem 1.4rem', textDecoration: 'none' }}>Sign Up</Link>
      </div>
    </div>
  </nav>
);

const ToolCard = ({ icon: Icon, title, description }) => (
  <motion.div 
    whileHover={{ y: -10 }}
    className="glass glass-card"
    style={{ display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer' }}
  >
    <div style={{ 
      width: '50px', 
      height: '50px', 
      borderRadius: '12px', 
      background: 'rgba(255,255,255,0.05)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      color: 'var(--primary)'
    }}>
      <Icon size={28} />
    </div>
    <h3 style={{ fontSize: '1.25rem' }}>{title}</h3>
    <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{description}</p>
  </motion.div>
);

const Feature = ({ icon: Icon, title, text }) => (
  <div style={{ display: 'flex', gap: '1.5rem' }}>
    <div style={{ 
      width: '48px', 
      height: '48px', 
      borderRadius: '50%', 
      background: 'rgba(139, 92, 246, 0.1)', 
      color: 'var(--primary)', 
      flexShrink: 0, 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center' 
    }}>
      <Icon size={24} />
    </div>
    <div>
      <h4 style={{ marginBottom: '0.5rem', fontWeight: 600 }}>{title}</h4>
      <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>{text}</p>
    </div>
  </div>
);

// --- Main App ---

function App() {
  const [files, setFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const onDrop = useCallback(acceptedFiles => {
    setFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] }
  });

  const removeFile = (name) => {
    setFiles(files.filter(f => f.name !== name));
  };

  const handleConvert = () => {
    setIsProcessing(true);
    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false);
      setIsDone(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#06b6d4', '#f43f5e']
      });
    }, 2000);
  };

  const reset = () => {
    setFiles([]);
    setIsDone(false);
  };

  return (
    <>
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      
      <Navbar />

      <main style={{ paddingTop: '120px' }}>
        {/* Hero Section */}
        <section className="container" style={{ paddingBottom: '6rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '4rem', alignItems: 'center' }}>
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              style={{ textAlign: 'left' }}
            >
              <h1>Fastest Way to <br /><span className="gradient-text">Manage your PDFs</span></h1>
              <p style={{ color: 'var(--text-dim)', fontSize: '1.2rem', marginBottom: '3rem', maxWidth: '500px' }}>
                Upload, convert, merge, and edit your PDF files with military-grade encryption and ultra-fast processing speeds.
              </p>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <a href="#uploader" className="btn btn-primary">Start Converting</a>
                <a href="#tools" className="btn btn-ghost">Browse Tools</a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              style={{ position: 'relative' }}
            >
              <div style={{ 
                position: 'absolute', 
                top: '50%', 
                left: '50%', 
                transform: 'translate(-50%, -50%)', 
                width: '100%', 
                height: '100%', 
                background: 'var(--primary)', 
                filter: 'blur(100px)', 
                opacity: 0.15,
                zIndex: -1
              }}></div>
              <img 
                src="/images/hero.png" 
                alt="PDF Illustration" 
                style={{ width: '100%', height: 'auto', borderRadius: '40px', boxShadow: '0 30px 60px rgba(0,0,0,0.5)' }} 
              />
            </motion.div>
          </div>

          {/* Upload Box */}
          <div id="uploader" className="glass" style={{ margin: '6rem auto 0', maxWidth: '800px', padding: '2.5rem', borderRadius: '32px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
            {!isDone ? (
              <>
                <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
                  <input {...getInputProps()} />
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ 
                      width: '80px', 
                      height: '80px', 
                      borderRadius: '50%', 
                      background: 'rgba(255,255,255,0.03)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      color: 'var(--primary)'
                    }}>
                      <FileUp size={40} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Select PDF files</h3>
                      <p style={{ color: 'var(--text-dim)' }}>or drag and drop them here</p>
                    </div>
                  </div>
                </div>

                {files.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ marginTop: '2rem', textAlign: 'left' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h4 style={{ fontSize: '1.1rem' }}>Selected Files ({files.length})</h4>
                      <button className="btn btn-ghost" onClick={() => setFiles([])} style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}>Clear all</button>
                    </div>
                    <div style={{ display: 'grid', gap: '0.8rem' }}>
                      {files.map(file => (
                        <div key={file.name} className="glass" style={{ padding: '1rem', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <FileText color="var(--primary)" size={20} />
                            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{file.name}</span>
                          </div>
                          <button onClick={() => removeFile(file.name)} style={{ background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}>
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
                      <button 
                        className="btn btn-primary" 
                        disabled={isProcessing}
                        onClick={handleConvert}
                        style={{ padding: '1rem 4rem', fontSize: '1.1rem' }}
                      >
                        {isProcessing ? 'Processing...' : 'Merge & Convert'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </>
            ) : (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                style={{ textAlign: 'center', padding: '2rem' }}
              >
                <div style={{ color: '#22c55e', marginBottom: '1.5rem' }}>
                  <CheckCircle2 size={80} style={{ margin: '0 auto' }} />
                </div>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Conversion Complete!</h2>
                <p style={{ color: 'var(--text-dim)', marginBottom: '2.5rem' }}>Your files have been successfully processed and are ready for download.</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                  <button className="btn btn-primary" onClick={reset}>
                    Download Result <Download size={20} />
                  </button>
                  <button className="btn btn-ghost" onClick={reset}>
                    Start New Project <Plus size={20} />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Tools Section */}
        <section id="tools" className="container" style={{ padding: '6rem 1.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>All-in-one PDF Powerhouse</h2>
            <p style={{ color: 'var(--text-dim)' }}>Dozens of tools to handle your document needs</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
            <ToolCard icon={FileText} title="PDF to Word" description="Convert PDF documents to editable Microsoft Word files with perfect formatting." />
            <ToolCard icon={ImageIcon} title="PDF to JPG" description="Export every page of your PDF into high-resolution JPG images instantly." />
            <ToolCard icon={Zap} title="Compress PDF" description="Reduce the file size of your PDF while maintaining maximum quality for sharing." />
            <ToolCard icon={Type} title="PDF Editor" description="Add text, images, and annotations to your PDF documents directly in the browser." />
            <ToolCard icon={Lock} title="Unlock PDF" description="Remove passwords and security restrictions from your protected PDF files." />
            <ToolCard icon={Plus} title="Merge PDF" description="Combine multiple PDF files into a single document in just a few clicks." />
          </div>
        </section>

        {/* Features Section */}
        <section id="features" style={{ background: 'rgba(255,255,255,0.01)', padding: '8rem 0' }}>
          <div className="container">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6rem', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '3rem', marginBottom: '2rem', lineHeight: 1.2 }}>Built for <span className="gradient-text">Privacy & Speed</span></h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                  <Feature 
                    icon={ShieldCheck} 
                    title="End-to-End Encryption" 
                    text="Your files are encrypted using 256-bit SSL during transfer and deleted instantly after processing." 
                  />
                  <Feature 
                    icon={Zap} 
                    title="Lightning Fast" 
                    text="Powered by state-of-the-art serverless architecture to ensure your files are processed in seconds." 
                  />
                  <Feature 
                    icon={Lock} 
                    title="No Data Storage" 
                    text="We never store your documents. As soon as you finish your task, your files are wiped from our cache." 
                  />
                </div>
              </div>
              <div className="glass glass-card" style={{ padding: '3rem', position: 'relative' }}>
                <div style={{ 
                  position: 'absolute', 
                  top: '-20px', 
                  right: '-20px', 
                  width: '100px', 
                  height: '100px', 
                  background: 'var(--primary)', 
                  filter: 'blur(60px)', 
                  opacity: 0.3 
                }}></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                   <div style={{ height: '12px', width: '60%', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}></div>
                   <div style={{ height: '12px', width: '80%', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}></div>
                   <div style={{ height: '100px', width: '100%', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}></div>
                   <div style={{ height: '12px', width: '40%', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}></div>
                </div>
                <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{ 
                    padding: '0.8rem 2rem', 
                    background: 'var(--primary)', 
                    borderRadius: '30px', 
                    fontSize: '0.9rem', 
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    Processing <ChevronRight size={16} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section style={{ padding: '8rem 0' }}>
          <div className="container">
            <div className="glass" style={{ 
              padding: '5rem 2rem', 
              borderRadius: '40px', 
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ 
                position: 'absolute', 
                bottom: '-50px', 
                left: '50%', 
                transform: 'translateX(-50%)', 
                width: '300px', 
                height: '150px', 
                background: 'var(--secondary)', 
                filter: 'blur(100px)', 
                opacity: 0.2 
              }}></div>
              <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>Ready to optimize your workflow?</h2>
              <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem', marginBottom: '3rem' }}>Join 10,000+ professionals who trust PDFPulse daily.</p>
              <button className="btn btn-primary" style={{ margin: '0 auto', padding: '1rem 3rem' }}>Get Started Free</button>
            </div>
          </div>
        </section>
      </main>

      <footer style={{ borderTop: '1px solid var(--glass-border)', padding: '4rem 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <FileText size={20} color="var(--primary)" />
            <span>PDFPulse</span>
          </div>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>© 2026 PDFPulse. All rights reserved. Built with precision.</p>
          <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8rem' }}>
            <a href="#" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>Privacy Policy</a>
            <a href="#" style={{ color: 'var(--text-dim)', textDecoration: 'none' }}>Terms of Service</a>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
