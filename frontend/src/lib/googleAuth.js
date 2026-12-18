import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { authApi } from '@/lib/api'

const provider = new GoogleAuthProvider()

export async function signInWithGoogle() {
  if (!auth) {
    throw new Error('Google sign-in is not configured. Add your Firebase web app values to frontend/.env.local and restart Vite.')
  }

  const { user } = await signInWithPopup(auth, provider)
  const idToken = await user.getIdToken()
  const result = await authApi.login(idToken)
  return result.user
}

export function getGoogleSignInError(error) {
  if (error.code === 'auth/popup-closed-by-user') return ''
  if (error.code === 'auth/unauthorized-domain') return 'This site is not authorized in Firebase. Add its hostname under Authentication → Settings → Authorized domains.'
  if (error.code === 'auth/operation-not-allowed') return 'Google sign-in is disabled. Enable the Google provider in Firebase Authentication.'
  if (error.code === 'auth/popup-blocked') return 'Your browser blocked the sign-in popup. Allow popups for this site and try again.'
  return error.message || 'Google sign-in failed. Please try again.'
}
