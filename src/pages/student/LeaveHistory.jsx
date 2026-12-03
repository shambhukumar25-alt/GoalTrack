import { Link } from 'react-router-dom'
import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import { useConfirm } from '../../context/ConfirmContext'
import leaveService from '../../services/leaveService'
import { queryKeys } from '../../query/queryClient'
import LeaveTable from '../../components/shared/LeaveTable'
import { PageHeader, StatCard } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList, idOf } from '../../utils/format'

export default function LeaveHistory() {
  const query = useApi(queryKeys.leaves.list(), () => leaveService.list())
  const confirm = useConfirm()
  const { run } = useAction()
  const cancel = async (l) => {
    if (!(await confirm('Cancel this leave application?'))) return
    if (await run(() => leaveService.cancel(idOf(l)), 'Leave cancelled')) query.reload()
  }
  return (
    <>
      <PageHeader title="Leave History"><Link className="btn-primary" to="/student/leave/new">+ Apply Leave</Link></PageHeader>
      <Async query={query}>{(d) => {
        const list = asList(d)
        const count = (test) => list.filter(test).length
        return (
          <>
            <div className="mb-4 grid gap-4 sm:grid-cols-3">
              <StatCard label="Approved" value={count((l) => l.status === 'approved')} />
              <StatCard label="Pending" value={count((l) => l.status?.startsWith('pending'))} />
              <StatCard label="Rejected" value={count((l) => l.status?.endsWith('rejected'))} />
            </div>
            <LeaveTable leaves={list} exportName="my-leaves"
              actions={(l) => l.status === 'pending_mentor_approval' && <button className="cursor-pointer text-red-400 hover:underline" onClick={() => cancel(l)}>Cancel</button>} />
          </>
        )
      }}</Async>
    </>
  )
}
