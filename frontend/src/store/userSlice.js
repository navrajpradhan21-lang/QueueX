import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { authApi } from '@/lib/api'
import { signInWithGoogle } from '@/lib/googleAuth'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase'

export const googleSignIn = createAsyncThunk('user/googleSignIn', async (_, { rejectWithValue }) => {
  try {
    return await signInWithGoogle()
  } catch (error) {
    return rejectWithValue({ code: error.code, message: error.message })
  }
})

export const restoreSession = createAsyncThunk('user/restoreSession', async () => {
  try {
    const result = await authApi.currentUser()
    return result.user
  } catch (error) {
    if (error.status === 401) return null
    throw error
  }
})

export const logout = createAsyncThunk('user/logout', async () => {
  await authApi.logout()
  if (auth?.currentUser) await signOut(auth)
})

const userSlice = createSlice({
  name: 'user',
  initialState: { user: null, status: 'idle', error: null },
  reducers: {
    clearUser(state) {
      state.user = null
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(googleSignIn.pending, (state) => { state.status = 'authenticating'; state.error = null })
      .addCase(googleSignIn.fulfilled, (state, action) => { state.user = action.payload; state.status = 'ready' })
      .addCase(googleSignIn.rejected, (state, action) => { state.status = 'ready'; state.error = action.error.message })
      .addCase(restoreSession.pending, (state) => { state.status = 'restoring' })
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (state.status === 'restoring') { state.user = action.payload; state.status = 'ready' }
      })
      .addCase(restoreSession.rejected, (state) => {
        if (state.status === 'restoring') { state.user = null; state.status = 'ready' }
      })
      .addCase(logout.fulfilled, (state) => { state.user = null; state.status = 'ready'; state.error = null })
  },
})

export const { clearUser } = userSlice.actions
export default userSlice.reducer
