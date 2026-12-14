// import { useEffect, useRef, useState } from 'react'
// import { Navigate, useLocation } from 'react-router-dom'
// import { Target, CheckCircle2 } from 'lucide-react'
// import { useAuth } from '../../context/AuthContext'
// import { ROLE_HOME } from '../../config/constants'
// import { Loading } from '../../components/ui/States'

// const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

// function loginMessage(e) {
//  const byCode = {
//   USER_NOT_REGISTERED: 'This account is not registered. Contact an administrator.',
//   USER_INACTIVE: 'Your account is inactive. Contact an administrator.',
// }
//   return byCode[e.code] || e.message || 'Sign-in failed.'
// }

// export default function Login() {
//   const { user, loading, expired, bootError, login } = useAuth()
//   const location = useLocation()
//   const buttonRef = useRef(null)
//   const [error, setError] = useState('')
//   const [busy, setBusy] = useState(false)

//   useEffect(() => {
//     if (loading || user) return
//     if (!CLIENT_ID) { setError('VITE_GOOGLE_CLIENT_ID is not set in .env'); return }
//     const init = () => {
//       window.google.accounts.id.initialize({
//         client_id: CLIENT_ID,
//         hd: 'navgurukul.org', // Account chooser hint only; the backend verifies the domain.
//         callback: async ({ credential }) => {
//           setBusy(true); setError('')
//           try { await login(credential) } catch (e) { setError(loginMessage(e)) } finally { setBusy(false) }
//         },
//       })
//       window.google.accounts.id.renderButton(buttonRef.current, { theme: 'filled_black', size: 'large', text: 'continue_with', shape: 'pill', width: 280 })
//     }
//     if (window.google?.accounts) { init(); return }
//     const script = document.createElement('script')
//     script.src = 'https://accounts.google.com/gsi/client'
//     script.async = true
//     script.onload = init
//     script.onerror = () => { script.remove(); setError('Could not load Google Sign-In. Check your internet connection and reload.') }
//     document.head.appendChild(script)
//     return () => { script.onload = null }
//   }, [loading, user]) // eslint-disable-line react-hooks/exhaustive-deps

//   if (user) {
//     const home = ROLE_HOME[user.role]
//     const from = location.state?.from
//     const target = from && home && (from === home || from.startsWith(`${home}/`)) ? from : home || '/unauthorized'
//     return <Navigate to={target} replace />
//   }

//   return (
//     <div className="grid min-h-screen lg:grid-cols-2">
//       <div className="hidden flex-col justify-center bg-gradient-to-br from-panel2 to-bg p-16 lg:flex">
//         <h2 className="text-4xl leading-tight font-bold">Set your goals.<br /><span className="text-gold">Track your growth.</span></h2>
//         <ul className="mt-8 space-y-3 text-muted">
//           {['Daily goals and reflections', 'Two-level mentor approval', 'Leave, attendance, and reports'].map((t) => (
//             <li key={t} className="flex items-center gap-3"><CheckCircle2 size={18} className="text-gold" /> {t}</li>
//           ))}
//         </ul>
//       </div>
//       <div className="flex items-center justify-center p-6">
//         <div className="card w-full max-w-sm text-center">
//           <Target size={44} className="mx-auto text-gold" />
//           <h1 className="mt-3 text-2xl font-bold">GoalTrack</h1>
//           <p className="mt-1 mb-6 text-sm text-muted">Sign in with your @emai.com</p>
//           {loading && <p role="status" className="mb-4 text-sm text-muted">Checking your session…</p>}
//           {(error || bootError || expired) && (
//             <p role="alert" className="mb-4 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-300">
//               {error || bootError || 'Your session has expired. Please sign in again.'}
//             </p>
//           )}
//           <div ref={buttonRef} className="flex justify-center" />
//           {busy && <Loading />}
//         </div>
//       </div>
//     </div>
//   )
// }














import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Target, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { ROLE_HOME } from '../../config/constants'
import { Loading } from '../../components/ui/States'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

function loginMessage(e) {
  const byCode = {
    USER_NOT_REGISTERED: 'This account is not registered. Contact an administrator.',
    USER_INACTIVE: 'Your account is inactive. Contact an administrator.',
  }

  return byCode[e.code] || e.message || 'Sign-in failed.'
}

export default function Login() {
  const { user, loading, expired, bootError, login } = useAuth()
  const location = useLocation()
  const buttonRef = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (loading || user) return

    if (!CLIENT_ID) {
      setError('VITE_GOOGLE_CLIENT_ID is not set in .env')
      return
    }

    const init = () => {
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async ({ credential }) => {
          setBusy(true)
          setError('')

          try {
            await login(credential)
          } catch (e) {
            setError(loginMessage(e))
          } finally {
            setBusy(false)
          }
        },
      })

      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'filled_black',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width: 280,
      })
    }

    if (window.google?.accounts) {
      init()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = init
    script.onerror = () => {
      script.remove()
      setError('Could not load Google Sign-In. Check your internet connection and reload.')
    }

    document.head.appendChild(script)

    return () => {
      script.onload = null
    }
  }, [loading, user]) // eslint-disable-line react-hooks/exhaustive-deps

  if (user) {
    const home = ROLE_HOME[user.role]
    const from = location.state?.from

    const target =
      from && home && (from === home || from.startsWith(`${home}/`))
        ? from
        : home || '/unauthorized'

    return <Navigate to={target} replace />
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-center bg-gradient-to-br from-panel2 to-bg p-16 lg:flex">
        <h2 className="text-4xl leading-tight font-bold">
          Set your goals.
          <br />
          <span className="text-gold">Track your growth.</span>
        </h2>

        <ul className="mt-8 space-y-3 text-muted">
          {[
            'Daily goals and reflections',
            'Two-level mentor approval',
            'Leave, attendance, and reports',
          ].map((t) => (
            <li key={t} className="flex items-center gap-3">
              <CheckCircle2 size={18} className="text-gold" />
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="card w-full max-w-sm text-center">
          <Target size={44} className="mx-auto text-gold" />

          <h1 className="mt-3 text-2xl font-bold">GoalTrack</h1>

          <p className="mt-1 mb-6 text-sm text-muted">
            Sign in with your Google account
          </p>

          {loading && (
            <p role="status" className="mb-4 text-sm text-muted">
              Checking your session…
            </p>
          )}

          {(error || bootError || expired) && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-300"
            >
              {error || bootError || 'Your session has expired. Please sign in again.'}
            </p>
          )}

          <div ref={buttonRef} className="flex justify-center" />

          {busy && <Loading />}
        </div>
      </div>
    </div>
  )
}

















