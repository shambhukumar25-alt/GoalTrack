import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import { useAuth } from '../../context/AuthContext'
import { useConfirm } from '../../context/ConfirmContext'
import userService from '../../services/userService'
import { queryKeys } from '../../query/queryClient'
import DataTable from '../../components/ui/DataTable'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { ROLE_LABELS, ROLE_OPTIONS } from '../../config/constants'
import { asList, idOf } from '../../utils/format'

export default function Roles() {
  const { user: me } = useAuth()
  const confirm = useConfirm()
  const { run, busy } = useAction()
  const query = useApi(queryKeys.users.list(), () => userService.list())

  const change = async (u, role) => {
    if (!(await confirm(`Change ${u.name}'s role to "${ROLE_LABELS[role]}"? Existing assignments may be affected.`))) return
    if (await run(() => userService.setRole(idOf(u), role), 'Role updated')) query.reload()
  }

  return (
    <>
      <PageHeader title="Role Management" subtitle="You cannot change your own role" />
      <Async query={query}>{(d) => (
        <DataTable rows={asList(d)}
          filters={[{ key: 'role', label: 'Roles', options: ROLE_OPTIONS }]}
          columns={[
            { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' },
            { key: 'role', label: 'Role', value: (u) => ROLE_LABELS[u.role], render: (u) => (
              <select aria-label={`Role of ${u.name}`} className="input w-44" value={u.role} disabled={busy || idOf(u) === idOf(me)} onChange={(e) => change(u, e.target.value)}>
                {ROLE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ) },
          ]} />
      )}</Async>
    </>
  )
}
