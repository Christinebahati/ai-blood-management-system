import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const navigate = useNavigate()
  const { login, register, signInWithGoogle, resetPassword } = useAuth()

  const [isSignUp, setIsSignUp] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (isSignUp && password !== confirmPassword) {
      return setError('Passwords do not match')
    }

    try {
      setLoading(true)
      if (isSignUp) {
        await register(email, password)
      } else {
        await login(email, password)
      }
      navigate('/')
    } catch (err) {
      setError(err.message || 'An error occurred during authentication.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle()
      navigate('/')
    } catch (err) {
      setError(err.message || 'Google Sign-In failed.')
    }
  }

  const handleForgotPassword = async () => {
    if (!email) {
      return setError('Please enter your email address first.')
    }

    try {
      await resetPassword(email)
      alert('Password reset link sent to your email!')
    } catch (err) {
      setError(err.message || 'Failed to send reset email.')
    }
  }

  return (
    <div style={styles.container}>
      {/* Left Panel - Brand & Value Proposition */}
      <div style={styles.leftPanel}>
        <div style={styles.glowDecoration} />
        <div style={styles.brandContainer}>
          <div style={styles.logoBadge}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
            </svg>
          </div>
          <h1 style={styles.logoTitle}>AI POWER BANK BLOOD MANAGEMENT</h1>
          <p style={styles.tagline}>
            Smart Blood Inventory, Donor Intelligence & Dynamic Demand Forecasting.
          </p>

          <div style={styles.featureGrid}>
            {[
              { title: 'Smart Donor Matching', desc: 'Real-time blood compatibility routing' },
              { title: 'AI Demand Forecasting', desc: 'Predict shortages before they happen' },
              { title: 'Inventory Analytics', desc: 'Live unit tracking & expiration alerts' },
              { title: 'Automated Dispatch', desc: 'Instant emergency hospital alerts' }
            ].map((f, i) => (
              <div key={i} style={styles.featureCard}>
                <div style={styles.checkIcon}>✓</div>
                <div>
                  <h4 style={styles.featureTitle}>{f.title}</h4>
                  <p style={styles.featureDesc}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Authentication Form */}
      <div style={styles.rightPanel}>
        <div style={styles.card}>
          <div style={styles.headerGroup}>
            <h2 style={styles.heading}>
              {isSignUp ? 'Create your account' : 'Welcome back'}
            </h2>
            <p style={styles.subheading}>
              {isSignUp
                ? 'Get started with your smart blood management workspace'
                : 'Enter your credentials to access the dashboard'}
            </p>
          </div>

          {error && (
            <div style={styles.errorBox}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={styles.form}>
            {isSignUp && (
              <div style={styles.inputGroup}>
                <label style={styles.label}>Full Name</label>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={isSignUp}
                />
              </div>
            )}

            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <input
                style={styles.input}
                type="email"
                placeholder="name@hospital.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  style={{ ...styles.input, paddingRight: '45px' }}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={styles.eyeBtn}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div style={styles.inputGroup}>
                <label style={styles.label}>Confirm Password</label>
                <input
                  style={styles.input}
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required={isSignUp}
                />
              </div>
            )}

            {!isSignUp && (
              <div style={styles.optionsRow}>
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={() => setRememberMe(!rememberMe)}
                    style={styles.checkbox}
                  />
                  <span>Remember me for 30 days</span>
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  style={styles.linkButton}
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              style={{
                ...styles.primaryBtn,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
              disabled={loading}
            >
              {loading ? (
                <span style={styles.spinnerContainer}>
                  <span style={styles.spinner} /> Authenticating...
                </span>
              ) : isSignUp ? (
                'Create Account'
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div style={styles.divider}>
            <span style={styles.dividerText}>or continue with</span>
          </div>

          <button onClick={handleGoogleLogin} style={styles.googleBtn}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            Sign in with Google
          </button>

          <div style={styles.footer}>
            <span style={{ color: '#64748b' }}>
              {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            </span>
            <button
              type="button"
              style={styles.linkButtonBold}
              onClick={() => {
                setError('')
                setIsSignUp(!isSignUp)
              }}
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    backgroundColor: '#0f172a'
  },

  leftPanel: {
    flex: 1.2,
    position: 'relative',
    background: 'radial-gradient(circle at 10% 20%, #991b1b 0%, #450a0a 100%)',
    color: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '60px 80px',
    overflow: 'hidden'
  },

  glowDecoration: {
    position: 'absolute',
    top: '-10%',
    left: '-10%',
    width: '400px',
    height: '400px',
    background: 'rgba(239, 68, 68, 0.25)',
    filter: 'blur(120px)',
    borderRadius: '50%'
  },

  brandContainer: {
    position: 'relative',
    zIndex: 2,
    maxWidth: '520px'
  },

  logoBadge: {
    width: '52px',
    height: '52px',
    borderRadius: '14px',
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '24px',
    border: '1px solid rgba(255, 255, 255, 0.2)'
  },

  logoTitle: {
    fontSize: '2.5rem',
    fontWeight: '800',
    letterSpacing: '-0.025em',
    marginBottom: '12px',
    color: '#ffffff'
  },

  tagline: {
    fontSize: '1.125rem',
    lineHeight: '1.6',
    color: 'rgba(255, 255, 255, 0.85)',
    marginBottom: '40px'
  },

  featureGrid: {
    display: 'grid',
    gap: '16px'
  },

  featureCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
    padding: '16px 20px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.06)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.08)'
  },

  checkIcon: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: '#ef4444',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 'bold',
    flexShrink: 0
  },

  featureTitle: {
    margin: 0,
    fontSize: '0.95rem',
    fontWeight: '600'
  },

  featureDesc: {
    margin: '2px 0 0 0',
    fontSize: '0.825rem',
    color: 'rgba(255, 255, 255, 0.7)'
  },

  rightPanel: {
    flex: 1,
    background: '#f8fafc',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '40px 20px'
  },

  card: {
    width: '100%',
    maxWidth: '440px',
    background: '#ffffff',
    borderRadius: '24px',
    padding: '40px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01)',
    border: '1px solid #e2e8f0'
  },

  headerGroup: {
    marginBottom: '28px'
  },

  heading: {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: '#0f172a',
    margin: '0 0 8px 0',
    letterSpacing: '-0.02em'
  },

  subheading: {
    color: '#64748b',
    fontSize: '0.925rem',
    margin: 0,
    lineHeight: '1.5'
  },

  errorBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#dc2626',
    padding: '12px 16px',
    borderRadius: '10px',
    fontSize: '0.875rem',
    marginBottom: '20px'
  },

  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px'
  },

  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },

  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#334155'
  },

  input: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    fontSize: '0.95rem',
    color: '#0f172a',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s, box-shadow 0.2s'
  },

  eyeBtn: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    border: 'none',
    background: 'transparent',
    color: '#64748b',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px'
  },

  optionsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.85rem'
  },

  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#475569',
    cursor: 'pointer'
  },

  checkbox: {
    accentColor: '#dc2626',
    width: '16px',
    height: '16px',
    borderRadius: '4px',
    cursor: 'pointer'
  },

  primaryBtn: {
    width: '100%',
    padding: '13px',
    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)',
    marginTop: '6px'
  },

  spinnerContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },

  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderTop: '2px solid #ffffff',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'spin 0.8s linear infinite'
  },

  divider: {
    position: 'relative',
    textAlign: 'center',
    margin: '24px 0',
    borderBottom: '1px solid #e2e8f0'
  },

  dividerText: {
    position: 'relative',
    top: '9px',
    background: '#ffffff',
    padding: '0 12px',
    fontSize: '0.8rem',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },

  googleBtn: {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#334155',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '0.9rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px'
  },

  footer: {
    marginTop: '28px',
    textAlign: 'center',
    fontSize: '0.875rem'
  },

  linkButton: {
    border: 'none',
    background: 'none',
    color: '#dc2626',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '500',
    padding: 0
  },

  linkButtonBold: {
    border: 'none',
    background: 'none',
    color: '#dc2626',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '700',
    padding: 0
  }
}