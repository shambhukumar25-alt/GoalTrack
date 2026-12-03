import { useAuth } from '../../context/AuthContext'
import useAction from '../../hooks/useAction'
import userService from '../../services/userService'
import UserProfile from '../../components/shared/UserProfile'
import Form from '../../components/ui/Form'
import { PageHeader } from '../../components/ui/Basics'

export default function Profile() {
  const { user, refresh } = useAuth()
  const { run, busy } = useAction()
  return (
    <>
      <PageHeader title="My Profile" subtitle="Only an Admin can change your name, email, or role" />
      <div className="space-y-4">
        <UserProfile user={user} showProfileFields />
        <div className="card">
          <Form key={user.studentType || ''} busy={busy} initial={user}
            onSubmit={(v) => run(async () => { await userService.updateProfile(v); await refresh() }, 'Profile updated')}
            fields={[
              { name: 'phone', label: 'Phone', validate: (v) => !/^[+\d\s-]{10,15}$/.test(v) && 'Enter a valid phone number' },
              { name: 'campus', label: 'Campus' },
              { name: 'studentType', label: 'Student Type', type: 'select', options: ['SOP Student', 'SOB Student'] },
              { name: 'bio', label: 'About', type: 'textarea' },
            ]} />
        </div>
      </div>
    </>
  )
}
