import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Eye, EyeOff, User, Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';

function SignUp() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Full name is required';
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email address';
    if (formData.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (formData.password !== formData.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1500));
    setLoading(false);
    setSuccess(true);
    setTimeout(() => navigate('/'), 2000);
  };

  const inputStyle = (field) => ({
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: `1px solid ${errors[field] ? '#f43f5e' : 'var(--glass-border)'}`,
    borderRadius: '12px',
    padding: '0.9rem 1rem 0.9rem 3rem',
    color: 'var(--text-main)',
    fontSize: '1rem',
    fontFamily: 'var(--font-main)',
    outline: 'none',
    transition: 'border-color 0.2s ease',
  });

  const iconWrap = {
    position: 'absolute',
    left: '1rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-dim)',
    pointerEvents: 'none',
  };

  const strengthScore = () => {
    const p = formData.password;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  };

  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['', '#f43f5e', '#f59e0b', '#06b6d4', '#22c55e'];
  const score = strengthScore();

  return (
    <>
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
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
          <span style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link to="/signin" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
          </span>
        </div>
      </nav>

      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '100px', paddingBottom: '4rem' }}>
        <div style={{ width: '100%', maxWidth: '480px', padding: '0 1.5rem' }}>

          {success ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass"
              style={{ padding: '3rem', borderRadius: '28px', textAlign: 'center' }}
            >
              <div style={{ color: '#22c55e', marginBottom: '1.5rem' }}>
                <CheckCircle2 size={72} style={{ margin: '0 auto' }} />
              </div>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '0.8rem' }}>Account Created!</h2>
              <p style={{ color: 'var(--text-dim)' }}>Redirecting you to the dashboard…</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>
                  Create <span className="gradient-text">Account</span>
                </h1>
                <p style={{ color: 'var(--text-dim)' }}>Join PDFPulse and manage your documents smarter.</p>
              </div>

              {/* Form Card */}
              <div className="glass" style={{ padding: '2.5rem', borderRadius: '28px', boxShadow: '0 25px 60px -10px rgba(0,0,0,0.5)' }}>
                <form onSubmit={handleSubmit} noValidate>

                  {/* Full Name */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Full Name</label>
                    <div style={{ position: 'relative' }}>
                      <span style={iconWrap}><User size={18} /></span>
                      <input
                        id="signup-name"
                        name="name"
                        type="text"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={handleChange}
                        style={inputStyle('name')}
                      />
                    </div>
                    {errors.name && <p style={{ color: '#f43f5e', fontSize: '0.8rem', marginTop: '0.4rem' }}>{errors.name}</p>}
                  </div>

                  {/* Email */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <span style={iconWrap}><Mail size={18} /></span>
                      <input
                        id="signup-email"
                        name="email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        style={inputStyle('email')}
                      />
                    </div>
                    {errors.email && <p style={{ color: '#f43f5e', fontSize: '0.8rem', marginTop: '0.4rem' }}>{errors.email}</p>}
                  </div>

                  {/* Password */}
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Password</label>
                    <div style={{ position: 'relative' }}>
                      <span style={iconWrap}><Lock size={18} /></span>
                      <input
                        id="signup-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Min. 8 characters"
                        value={formData.password}
                        onChange={handleChange}
                        style={{ ...inputStyle('password'), paddingRight: '3rem' }}
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}>
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {errors.password && <p style={{ color: '#f43f5e', fontSize: '0.8rem', marginTop: '0.4rem' }}>{errors.password}</p>}

                    {/* Password Strength */}
                    {formData.password.length > 0 && (
                      <div style={{ marginTop: '0.75rem' }}>
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '0.3rem' }}>
                          {[1, 2, 3, 4].map(i => (
                            <div key={i} style={{
                              flex: 1, height: '4px', borderRadius: '4px',
                              background: i <= score ? strengthColors[score] : 'rgba(255,255,255,0.1)',
                              transition: 'background 0.3s ease'
                            }} />
                          ))}
                        </div>
                        <p style={{ fontSize: '0.75rem', color: strengthColors[score] }}>{strengthLabels[score]}</p>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div style={{ marginBottom: '2rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Confirm Password</label>
                    <div style={{ position: 'relative' }}>
                      <span style={iconWrap}><Lock size={18} /></span>
                      <input
                        id="signup-confirm"
                        name="confirm"
                        type={showConfirm ? 'text' : 'password'}
                        placeholder="Re-enter password"
                        value={formData.confirm}
                        onChange={handleChange}
                        style={{ ...inputStyle('confirm'), paddingRight: '3rem' }}
                      />
                      <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                        style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}>
                        {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {errors.confirm && <p style={{ color: '#f43f5e', fontSize: '0.8rem', marginTop: '0.4rem' }}>{errors.confirm}</p>}
                  </div>

                  {/* Submit */}
                  <motion.button
                    type="submit"
                    className="btn btn-primary"
                    whileTap={{ scale: 0.97 }}
                    disabled={loading}
                    style={{ width: '100%', justifyContent: 'center', padding: '1rem', fontSize: '1rem' }}
                  >
                    {loading ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }}></span>
                        Creating Account…
                      </span>
                    ) : (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        Create Account <ArrowRight size={20} />
                      </span>
                    )}
                  </motion.button>

                  {/* Divider */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.5rem 0' }}>
                    <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }}></div>
                    <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>OR</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }}></div>
                  </div>

                  {/* Google Sign Up */}
                  <button type="button" className="btn btn-ghost"
                    style={{ width: '100%', justifyContent: 'center', gap: '0.75rem', padding: '0.9rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continue with Google
                  </button>

                  <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                    Already have an account?{' '}
                    <Link to="/signin" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
                  </p>
                </form>
              </div>

              <p style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.75rem', marginTop: '1.5rem' }}>
                By creating an account you agree to our{' '}
                <a href="#" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Terms of Service</a>{' '}
                and{' '}
                <a href="#" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Privacy Policy</a>.
              </p>
            </motion.div>
          )}
        </div>
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    </>
  );
}

export default SignUp;
