import { useNavigate } from 'react-router-dom'
import useAction from '../../hooks/useAction'
import userService from '../../services/userService'
import Form from '../../components/ui/Form'
import { PageHeader } from '../../components/ui/Basics'
import { ROLE_LABELS } from '../../config/constants'

export default function CreateUser() {
  const navigate = useNavigate()
  const { run, busy } = useAction()
  const create = async (v) => {
    if (await run(() => userService.create({ ...v, email: v.email.trim().toLowerCase() }), 'User created')) navigate('/admin/users')
  }
  return (
    <>
      <PageHeader title="Create User" subtitle="User isi email se Google login karega" />
      <div className="card">
        <Form busy={busy} onSubmit={create} actions={[{ label: 'Create User', value: 'create' }]} fields={[
          { name: 'name', label: 'Full Name', required: true },
          { name: 'email', label: 'Email', type: 'email', required: true, validate: (v) => !/^[^\s@]+@navgurukul\.org$/i.test(v.trim()) && 'Enter an @navgurukul.org email address' },
          { name: 'role', label: 'Role', type: 'select', required: true, options: Object.entries(ROLE_LABELS) },
          { name: 'campus', label: 'Campus' },
          { name: 'phone', label: 'Phone' },
        ]} />
      </div>
    </>
  )
}
