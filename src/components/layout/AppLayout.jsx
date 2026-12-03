import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Menu, LogOut, Target, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useConfirm } from '../../context/ConfirmContext'
import { useToast } from '../../context/ToastContext'
import { NAV } from '../../config/nav'
import { ROLE_LABELS } from '../../config/constants'
import Notifications from './Notifications'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const confirm = useConfirm()
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const onLogout = async () => {
    if (!(await confirm('Are you sure you want to log out?', 'Log out'))) return
    try { await logout(); navigate('/login', { replace: true }) } catch (e) { toast.error(e.message) }
  }

  return (
    <div className="min-h-screen lg:flex">
      {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-panel transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-5">
          <span className="flex items-center gap-2 text-lg font-bold"><Target className="text-gold" /> GoalTrack</span>
          <button className="cursor-pointer lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X size={18} /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {NAV[user.role].map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-gold/15 text-gold' : 'text-muted hover:bg-panel2 hover:text-text'}`}>
              <Icon size={17} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-3 backdrop-blur">
          <button className="cursor-pointer lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
          <span className="hidden text-sm text-muted lg:block">{ROLE_LABELS[user.role]} Panel</span>
          <div className="flex items-center gap-3">
            <Notifications />
            {user.avatar && <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full" />}
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted">{user.email}</p>
            </div>
            <button className="btn-ghost px-2" aria-label="Logout" title="Logout" onClick={onLogout}><LogOut size={16} /></button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6"><Outlet key={pathname} /></main>
      </div>
    </div>
  )
}
