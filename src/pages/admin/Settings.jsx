import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import { useConfirm } from '../../context/ConfirmContext'
import userService from '../../services/userService'
import { queryKeys } from '../../query/queryClient'
import Form from '../../components/ui/Form'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'

const FIELDS = [
  { name: 'platformName', label: 'Platform Name', required: true, full: true },
  { name: 'reflectionDeadline', label: 'Reflection Deadline', type: 'time' },
  { name: 'maxLeaveDays', label: 'Max Leave Days per Request', type: 'number', min: 1, validate: (v) => !(Number(v) >= 1) && 'Enter at least 1' },
  { name: 'emailNotifications', label: 'Email Notifications', type: 'checkbox' },
]

export default function Settings() {
  const query = useApi(queryKeys.settings.root, () => userService.settings())
  const confirm = useConfirm()
  const { run, busy } = useAction()
  const save = async (v) => {
    if (!(await confirm('These settings will apply to all users. Continue?'))) return
    if (await run(() => userService.saveSettings({ ...v, maxLeaveDays: v.maxLeaveDays ? Number(v.maxLeaveDays) : null }), 'Settings saved')) query.reload()
  }
  return (
    <>
      <PageHeader title="Platform Settings" />
      <Async query={query}>{(d) => <div className="card"><Form fields={FIELDS} initial={d} busy={busy} onSubmit={save} /></div>}</Async>
    </>
  )
}
