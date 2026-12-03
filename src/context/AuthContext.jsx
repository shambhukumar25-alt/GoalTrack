import { createContext, useContext, useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import authService from '../services/authService'
import { queryKeys } from '../query/queryClient'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

const currentUser = async () => {
  const profile = await authService.me()
  return profile?.user || profile
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [expired, setExpired] = useState(false)
  const [signedOut, setSignedOut] = useState(false)

  const profileQuery = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: currentUser,
    enabled: !signedOut,
  })
  const user = signedOut ? null : profileQuery.data ?? null
  const loading = !signedOut && profileQuery.isLoading
  const bootError = !signedOut && profileQuery.error?.status !== 401
    ? profileQuery.error?.message || ''
    : ''

  const refresh = () => {
    setSignedOut(false)
    return queryClient.fetchQuery({
      queryKey: queryKeys.auth.me,
      queryFn: currentUser,
      staleTime: 0,
    })
  }

  useEffect(() => {
    const onExpired = () => {
      setSignedOut(true)
      setExpired(true)
      authService.clearProfileRequest()
      queryClient.clear()
    }
    window.addEventListener('auth:expired', onExpired)
    return () => window.removeEventListener('auth:expired', onExpired)
  }, [queryClient])

  const login = async (idToken) => {
    await authService.googleLogin(idToken)
    await queryClient.cancelQueries()
    authService.clearProfileRequest()
    queryClient.clear()
    setExpired(false)
    return refresh() // role hamesha backend se
  }

  const logout = async () => {
    await authService.logout() // Only the server can clear the HttpOnly cookie.
    window.google?.accounts.id.disableAutoSelect()
    setSignedOut(true)
    authService.clearProfileRequest()
    queryClient.clear()
  }

  return (
    <AuthContext.Provider value={{ user, loading, expired, bootError, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}
