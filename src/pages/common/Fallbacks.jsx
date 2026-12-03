import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ROLE_HOME } from '../../config/constants'

function Message({ code, text }) {
  const { user } = useAuth()
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-5xl font-bold text-gold">{code}</p>
      <p className="text-muted">{text}</p>
      <Link className="btn-primary" to={ROLE_HOME[user?.role] || '/login'}>Go back</Link>
    </div>
  )
}
export const Unauthorized = () => <Message code="403" text="You do not have access to this page." />
export const NotFound = () => <Message code="404" text="Page not found." />
