import { useState } from 'react'
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom'
import {
  useAuth, signIn, consumePendingRedirect, peekPendingRedirect,
  REP_CONTACTS, WHATSAPP_ICON_PATH
} from '../lib/auth.js'
import { findCourse, findResource, findNotice, findPoll } from '../data/seed.js'
import { useDocumentTitle } from '../lib/storage.js'

function describeTarget(path) {
  if (!path || path === '/') {
    return { headline: 'the LLB 1 Hub', detail: 'your dashboard for lectures, materials, deadlines and class decisions — in one place.' }
  }
  if (path === '/timetable') return { headline: 'the lecture timetable', detail: "the full week's schedule with course codes, times and venues." }
  if (path === '/materials') return { headline: 'the materials library', detail: 'notes, textbooks, statutes and past questions for every LLB 1 course.' }

  let m = path.match(/^\/materials\/([^/]+)\/([^/]+)$/)
  if (m) {
    const found = findResource(m[1], m[2])
    if (found) {
      return {
        headline: `the ${found.resource.type.toLowerCase()} — ${found.resource.name}`,
        detail: `a ${found.resource.type.toLowerCase()} under ${found.course.code} (${found.course.title}).`
      }
    }
  }
  m = path.match(/^\/materials\/([^/]+)$/)
  if (m) {
    const course = findCourse(m[1])
    if (course) return { headline: `the ${course.code} materials`, detail: `${course.title} — notes, statutes and past questions.` }
  }
  if (path === '/notices') return { headline: 'the notice board', detail: 'announcements from the course rep and the faculty.' }
  m = path.match(/^\/notices\/([^/]+)$/)
  if (m) {
    const notice = findNotice(m[1])
    if (notice) return { headline: `the notice — ${notice.title}`, detail: 'posted on the LLB 1 notice board.' }
  }
  if (path === '/vote') return { headline: 'class polls', detail: 'where the class decides together.' }
  m = path.match(/^\/vote\/([^/]+)$/)
  if (m) {
    const poll = findPoll(m[1])
    if (poll) return { headline: `the poll — ${poll.question}`, detail: 'a class decision, still open for votes.' }
  }
  if (path === '/tools') return { headline: 'the student tools', detail: 'CGPA calculator and deadline tracker.' }
  if (path === '/contacts') return { headline: 'class contacts', detail: 'executives, faculty offices and class links.' }

  return { headline: 'the LLB 1 Hub', detail: 'the course hub for LLB 1, University of Port Harcourt.' }
}

function WhatsAppButton({ contact, className = '' }) {
  const text = `Hi ${contact.name}, I need login details for the LLB 1 Hub. My name is ____ (add your full name).`
  const href = `https://wa.me/${contact.phone}?text=${encodeURIComponent(text)}`
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`rep-btn ${className}`}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={WHATSAPP_ICON_PATH} /></svg>
      Message {contact.role}
    </a>
  )
}

export default function Login() {
  useDocumentTitle('Sign in')
  const { user, loading, signIn } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [target] = useState(() => location.state?.from || peekPendingRedirect() || '/')
  const context = describeTarget(target)

  if (loading) {
    return <div className="login-wrap"><div className="empty">Loading…</div></div>
  }

  if (user) {
    consumePendingRedirect()
    if (!user.approved) return <Navigate to="/pending" replace />
    return <Navigate to={target} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn({ email, code })
      consumePendingRedirect()
      navigate(target, { replace: true })
    } catch (err) {
      if (err.message === 'PENDING_APPROVAL') {
        navigate('/pending')
      } else {
        setError(err.message || 'Sign in failed.')
        setBusy(false)
      }
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-head">
          <div className="login-crest">⚖</div>
          <h1>LLB 1 Hub</h1>
          <p>Faculty of Law · University of Port Harcourt</p>
        </div>

        <div className="login-target">
          You're trying to open <strong>{context.headline}</strong> — {context.detail}
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}
          <div className="field">
            <label>Email</label>
            <input type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" className="input" placeholder="Your password" value={code} onChange={(e) => setCode(e.target.value)} required />
          </div>
          <button type="submit" className="btn" style={{ width: '100%', marginTop: 4 }} disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: '0.85rem', color: 'var(--mute)' }}>
          New to the hub? <Link to="/register" style={{ fontWeight: 600, color: 'var(--acc)', textDecoration: 'none' }}>Register here</Link>
        </div>

        <div className="login-reps" style={{ marginTop: 20 }}>
          <div className="login-reps-title">Don't have an account?</div>
          {REP_CONTACTS.map((c, i) => <WhatsAppButton key={c.role} contact={c} className={i > 0 ? 'secondary' : ''} />)}
        </div>

        <div className="login-legal" style={{ marginTop: 20 }}>
          <strong>Private hub.</strong> LLB 1 Hub belongs solely to LLB 1, Faculty of Law, University of Port Harcourt.
        </div>
      </div>
    </div>
  )
}
