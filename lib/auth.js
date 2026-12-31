// lib/auth.js
// Auth helper functions — signup, login, logout, get current user
import { supabase } from './supabase'
import { hasAcceptedGuide, GUIDE_VERSION } from './guide'
import { normalizePhone } from './phone'

// Signup — only allows @srmist.edu.in emails
export async function signUp({ email, password, name, regNo, dept, year, phone }) {
  // Block non-SRM emails before even hitting Supabase
  if (!email.endsWith('@srmist.edu.in')) {
    return { error: { message: 'Only @srmist.edu.in email addresses are allowed.' } }
  }
  
  // Second check on top of the page redirect: no accepted guide, no account
  if (!hasAcceptedGuide()) {
    return { error: { message: 'Please read and accept the guide before signing up.' } }
  }

  // Normalised to +91XXXXXXXXXX; empty or invalid input is rejected here with a clear message
  const cleanPhone = normalizePhone(phone ?? '')
  if (!cleanPhone) {
    return { error: { message: 'Enter a valid 10-digit Indian mobile number.' } }
  }

  // Details travel as metadata; the database trigger turns them into the profile rows
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Where the confirmation link sends them (must be in Supabase's allowed redirect list, see Step 3)
      emailRedirectTo: `${window.location.origin}/dashboard`,
      data: {
        name,
        reg_no: regNo,
        dept,
        year,
        phone: cleanPhone,
        accepted_guide: GUIDE_VERSION,
      },
    },
  })

  if (error) return { error }

  // With confirmation on, Supabase doesn't report an error for an email that's already
  // registered (to avoid leaking who has an account). It returns a user with no identities.
  if (data.user && data.user.identities?.length === 0) {
    return { error: { message: 'An account with this email already exists. Try signing in.' } }
  }

  // No session means the user still has to confirm their email
  return { user: data.user, needsConfirmation: !data.session }
}

// Login
export async function signIn({ email, password }) {
  if (!email.endsWith('@srmist.edu.in')) {
    return { error: { message: 'Only @srmist.edu.in email addresses are allowed.' } }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) return { error }
  return { user: data.user, session: data.session }
}

// Logout
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

// Public profile — safe to show anyone
export async function getPublicProfile(userId) {
  const { data } = await supabase
    .from('profiles')
    .select('id, name, dept, year')
    .eq('id', userId)
    .single()
  return data
}

// Private profile — only for the logged-in user themselves
export async function getPrivateProfile(userId) {
  const { data } = await supabase
    .from('profile_private')
    .select('*')
    .eq('id', userId)
    .single()
  return data
}

// Get current logged-in user + their profile
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { user: null, profile: null }

  // Public half (anyone can read) and private half (only you can read), merged
  const [{ data: pub }, { data: priv }] = await Promise.all([
    supabase.from('profiles').select('id, name, dept, year, created_at').eq('id', user.id).single(),
    supabase.from('profile_private')
      .select('email, reg_no, phone, show_phone, show_email, show_reg_no')
      .eq('id', user.id).single(),
  ])

  if (!pub) return { user, profile: null }
  return { user, profile: { ...pub, ...(priv ?? {}) } }
}