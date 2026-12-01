import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const REDIRECT_KEY = 'llb1.redirectAfterLogin'

export function setPendingRedirect(path) { try { sessionStorage.setItem(REDIRECT_KEY, path) } catch {} }
export function peekPendingRedirect() { try { return sessionStorage.getItem(REDIRECT_KEY) } catch { return null } }
export function consumePendingRedirect() {
  try { const p = sessionStorage.getItem(REDIRECT_KEY); if (p) sessionStorage.removeItem(REDIRECT_KEY); return p } catch { return null }
}

export async function signIn({ email, code }) {
  const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
    email: email.trim(), password: code.trim()
  })
  if (authErr) throw new Error(authErr.message)

  const { data: profile, error: profErr } = await supabase
    .from('profiles')
    .select('role, full_name, avatar_url, matric_number, level, phone, bio, approved')
    .eq('id', authData.user.id)
    .single()
  
  if (profErr) throw new Error('Could not fetch user profile.')
  
  if (!profile.approved) {
    throw new Error('PENDING_APPROVAL')
  }

  return {
    id: authData.user.id,
    email: authData.user.email,
    role: profile.role,
    name: profile.full_name,
    avatar: profile.avatar_url,
    matric: profile.matric_number,
    level: profile.level,
    phone: profile.phone,
    bio: profile.bio,
    approved: profile.approved
  }
}

export async function signUp({ email, password, fullName, matric, phone }) {
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { full_name: fullName } }
  })
  if (error) throw new Error(error.message)

  // Update the profile with extra details
  if (data.user) {
    await supabase.from('profiles').update({
      full_name: fullName,
      matric_number: matric,
      phone: phone
    }).eq('id', data.user.id)
  }
  return data
}

export async function signOut() { await supabase.auth.signOut() }

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) fetchProfile(session.user)
      else setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) fetchProfile(session.user)
      else { setUser(null); setLoading(false) }
    })
    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (authUser) => {
    const { data } = await supabase
      .from('profiles')
      .select('role, full_name, avatar_url, matric_number, level, phone, bio, approved')
      .eq('id', authUser.id)
      .single()
      
    setUser({
      id: authUser.id,
      email: authUser.email,
      role: data?.role || 'student',
      name: data?.full_name,
      avatar: data?.avatar_url,
      matric: data?.matric_number,
      level: data?.level,
      phone: data?.phone,
      bio: data?.bio,
      approved: data?.approved || false
    })
    setLoading(false)
  }

  const updateProfile = async (updates) => {
    const { data: { user: authUser } } = await supabase.auth.getUser()
    const { error } = await supabase.from('profiles').update(updates).eq('id', authUser.id)
    if (error) throw error
    setUser(prev => ({ ...prev, ...updates }))
  }

  const uploadAvatar = async (file) => {
    const { data: { user: authUser } } = await supabase.auth.getUser()
    const fileExt = file.name.split('.').pop()
    const filePath = `${authUser.id}/avatar_${Date.now()}.${fileExt}`
    const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { cacheControl: '3600', upsert: true })
    if (uploadError) throw uploadError
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath)
    await updateProfile({ avatar_url: publicUrl })
    return publicUrl
  }

  return { user, loading, signIn, signUp, signOut, updateProfile, uploadAvatar }
}
