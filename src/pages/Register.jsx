import { useState } from 'react'
import { Link, useNavigate, Navigate } from 'react-router-dom'
import { useAuth, signUp } from '../lib/auth.js'
import { useDocumentTitle } from '../lib/storage.js'

export default function Register() {
  useDocumentTitle('Register')
  const navigate = useNavigate()
  const { user, loading } = useAuth()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', matric: '', phone: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const data = await signUp({
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        matric: form.matric,
        phone: form.phone
      })
      
      if (data.session) {
        navigate('/pending')
      } else {
        setError("Registration successful! Check your email inbox to confirm your account, then return here to log in.")
        setBusy(false)
      }
    } catch (err) {
      setError(err.message || 'Registration failed.')
      setBusy(false)
    }
  }

  if (loading) return <div className="login-wrap"><div className="empty">Loading…</div></div>
  if (user) return <Navigate to={user.approved ? '/' : '/pending'} replace />

  return (
    <div className="login-wrap">
      <div className="login-card" style={{ maxWidth: 480 }}>
        <div className="login-head" style={{ marginBottom: 20 }}>
          <div className="crest" style={{ width: 60, height: 60, fontSize: 28, margin: '0 auto 16px' }}>⚖</div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--acc)' }}>Happy New Month!</h1>
          <p style={{ fontSize: '0.9rem', marginTop: 8 }}>
            Welcome to the LLB 1 Hub. Register below to join your classmates.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}
          
          <div className="field"><label>Full Name</label><input className="input" name="fullName" required value={form.fullName} onChange={handleChange} placeholder="e.g. John Doe" /></div>
          <div className="field"><label>Email Address</label><input className="input" type="email" name="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" /></div>
          <div className="field"><label>Password</label><input className="input" type="password" name="password" required value={form.password} onChange={handleChange} placeholder="Choose a strong password" /></div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
            <div className="field"><label>Matric Number (Optional)</label><input className="input" name="matric" value={form.matric} onChange={handleChange} placeholder="e.g. 2026/LAW/001" /></div>
            <div className="field"><label>Phone Number</label><input className="input" type="tel" name="phone" required value={form.phone} onChange={handleChange} placeholder="+234..." /></div>
          </div>

          <button type="submit" className="btn btn-gold" style={{ width: '100%', marginTop: 12 }} disabled={busy}>
            {busy ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: '0.85rem', color: 'var(--mute)' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600, color: 'var(--acc)' }}>Sign in</Link>
        </div>
      </div>
    </div>
  )
}
