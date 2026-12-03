import { useState } from 'react'
import { Link } from 'react-router-dom'
import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import { useAuth } from '../../context/AuthContext'
import { useConfirm } from '../../context/ConfirmContext'
import userService from '../../services/userService'
import { queryKeys } from '../../query/queryClient'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import Form from '../../components/ui/Form'
import { PageHeader, StatusBadge } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { ROLE_LABELS, ROLE_OPTIONS } from '../../config/constants'
import { asList, idOf } from '../../utils/format'

const statusOf = (user) => user.status

export default function Users() {
  const { user: me } = useAuth()
  const confirm = useConfirm()
  const { run, busy } = useAction()
  const query = useApi(queryKeys.users.list(), () => userService.list())
  const [editing, setEditing] = useState(null)

  const toggle = async (u) => {
    const nextStatus = u.status === 'inactive' ? 'active' : u.status === 'active' ? 'inactive' : null
    if (!nextStatus) return
    if (!(await confirm(`${nextStatus === 'active' ? 'Activate' : 'Deactivate'} ${u.name}?`))) return
    if (await run(() => userService.setStatus(idOf(u), nextStatus), 'Status updated')) query.reload()
  }
  const save = async (v) => {
    if (await run(() => userService.update(idOf(editing), v), 'User updated')) { setEditing(null); query.reload() }
  }

  return (
    <>
      <PageHeader title="User Management"><Link className="btn-primary" to="/admin/users/new">+ Create User</Link></PageHeader>
      <Async query={query}>{(d) => (
        <DataTable rows={asList(d)} exportName="users"
          filters={[{ key: 'role', label: 'Roles', options: ROLE_OPTIONS }, { key: 'status', label: 'Status', options: [['active', 'Active'], ['inactive', 'Inactive']], value: statusOf }]}
          columns={[
            { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' },
            { key: 'role', label: 'Role', value: (u) => ROLE_LABELS[u.role] },
            { key: 'campus', label: 'Campus' },
            { key: 'status', label: 'Status', value: (u) => u.status === 'active' ? 'Active' : u.status === 'inactive' ? 'Inactive' : '—', render: (u) => <span className="capitalize"><StatusBadge status={u.status} /></span> },
            { key: 'actions', label: '', render: (u) => (
              <div className="flex gap-3">
                <button className="link" onClick={() => setEditing(u)}>Edit</button>
                {idOf(u) !== idOf(me) && ['active', 'inactive'].includes(u.status) && (
                  <button className="link" disabled={busy} onClick={() => toggle(u)}>
                    {u.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                )}
              </div>
            ) },
          ]} />
      )}</Async>
      {editing && (
        <Modal title="Edit User" onClose={() => setEditing(null)}>
          <Form initial={editing} busy={busy} onSubmit={save} fields={[
            { name: 'name', label: 'Full Name', required: true, full: true }, { name: 'phone', label: 'Phone' }, { name: 'campus', label: 'Campus' },
          ]} />
        </Modal>
      )}
    </>
  )
}
