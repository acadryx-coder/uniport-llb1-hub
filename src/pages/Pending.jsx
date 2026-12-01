import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth.js'
import { supabase } from '../lib/supabase.js'
import { useDocumentTitle } from '../lib/storage.js'

export default function Pending() {
  useDocumentTitle('Pending Approval')
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    // WAIT for auth to finish loading before making any decisions
    if (loading) return 
    
    if (!user) { navigate('/login'); return }
    if (user.approved) { navigate('/'); return }

    const interval = setInterval(async () => {
      const { data } = await supabase.from('profiles').select('approved').eq('id', user.id).single()
      if (data && data.approved) {
        window.location.reload()
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [user, loading, navigate])

  if (loading || !user) {
    return <div className="login-wrap"><div className="empty">Loading…</div></div>
  }

  const waText = `Hello Simeon, I just registered on the LLB 1 Hub. My name is ${user?.name || user?.email} (Matric: ${user?.matric || 'N/A'}). Please approve my account so I can join the class. Happy New Month!`
  const waLink = `https://wa.me/2347062605368?text=${encodeURIComponent(waText)}`

  return (
    <div className="login-wrap">
      <div className="login-card" style={{ textAlign: 'center', maxWidth: 440 }}>
        <div className="login-head">
          <div className="crest" style={{ width: 60, height: 60, fontSize: 28, margin: '0 auto 16px' }}>⏳</div>
          <h1 style={{ fontSize: '1.6rem' }}>Awaiting Approval</h1>
          <p>Welcome to the hub, {user?.name?.split(' ')[0] || 'Counselor'}!</p>
        </div>

        <div className="card" style={{ background: 'var(--card-2)', border: '1px solid var(--line)', marginBottom: 24, textAlign: 'left', padding: 20 }}>
          <p style={{ fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 16 }}>
            Your account has been created successfully. To maintain a secure environment for LLB 1, the Hub Admin must manually approve your registration.
          </p>
          
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--acc)', marginBottom: 10 }}>
              What awaits you inside:
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li style={{ fontSize: '0.85rem', color: 'var(--mute)', display: 'flex', gap: 8 }}><span style={{ color: 'var(--ok)' }}>✓</span> Interactive Course Materials & Notes</li>
              <li style={{ fontSize: '0.85rem', color: 'var(--mute)', display: 'flex', gap: 8 }}><span style={{ color: 'var(--ok)' }}>✓</span> 20+ Question Quizzes to test yourself</li>
              <li style={{ fontSize: '0.85rem', color: 'var(--mute)', display: 'flex', gap: 8 }}><span style={{ color: 'var(--ok)' }}>✓</span> Real-time Class Timetable & Notices</li>
              <li style={{ fontSize: '0.85rem', color: 'var(--mute)', display: 'flex', gap: 8 }}><span style={{ color: 'var(--ok)' }}>✓</span> CGPA Calculator & Deadline Tracker</li>
              <li style={{ fontSize: '0.85rem', color: 'var(--mute)', display: 'flex', gap: 8 }}><span style={{ color: 'var(--ok)' }}>✓</span> Class Polls & Voting</li>
            </ul>
          </div>
          
          <p style={{ fontSize: '0.85rem', lineHeight: 1.6, marginTop: 16, fontStyle: 'italic', color: 'var(--mute-2)' }}>
            This page will automatically refresh once you are approved. Tap the WhatsApp button below to speed things up.
          </p>
        </div>

        <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn" style={{ width: '100%', background: '#25D366', color: '#fff', borderColor: '#25D366', marginBottom: 12 }}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" style={{ marginRight: 8 }}><path d="M12 2C6.48 2 2 6.48 2 12c0 1.77.46 3.44 1.27 4.89L2 22l5.11-1.27C8.56 21.54 10.23 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.63 0-3.15-.47-4.44-1.28l-3.11.77.77-3.11C4.47 15.15 4 13.63 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8zm3.5-5.5c-.19-.09-1.12-.55-1.29-.61-.17-.06-.29-.09-.41.09-.12.18-.47.61-.58.73-.11.12-.21.13-.4.04-1.08-.53-1.79-1.24-2.1-1.8-.15-.26-.02-.4.11-.53.12-.12.27-.31.4-.46.13-.15.17-.26.25-.44.08-.18.04-.34-.04-.46-.08-.12-.47-1.13-.64-1.54-.17-.41-.34-.35-.47-.36h-.4c-.13 0-.34.05-.52.24-.18.19-.69.67-.69 1.64 0 .97.71 1.9.81 2.03.1.13 1.4 2.14 3.39 3 .47.2.84.32 1.13.41.47.15.9.13 1.24.08.38-.06 1.12-.46 1.28-.9.16-.44.16-.82.11-.9-.05-.08-.17-.13-.36-.22z"/></svg>
          Message Admin to Approve
        </a>

        <button onClick={signOut} className="btn ghost" style={{ width: '100%' }}>Sign Out</button>
      </div>
    </div>
  )
}
