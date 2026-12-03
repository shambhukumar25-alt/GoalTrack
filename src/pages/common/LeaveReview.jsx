import { useState } from 'react'
import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import { useToast } from '../../context/ToastContext'
import leaveService from '../../services/leaveService'
import { queryKeys } from '../../query/queryClient'
import LeaveTable from '../../components/shared/LeaveTable'
import ReviewModal from '../../components/shared/ReviewModal'
import { PageHeader, Details } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList, idOf, fmtDate } from '../../utils/format'

export default function LeaveReview({ level }) {
  const isMentor = level === 'mentor'
  const pending = isMentor ? 'pending_mentor_approval' : 'pending_super_mentor_approval'
  const query = useApi(queryKeys.leaves.list(), () => leaveService.list())
  const [selected, setSelected] = useState(null)
  const { run, busy } = useAction()
  const toast = useToast()

  const submit = async (data) => {
    if (data.action === 'reject' && !data.comment) return toast.error('A comment is required to reject this request.')
    const send = isMentor ? leaveService.mentorReview : leaveService.finalReview
    if (await run(() => send(idOf(selected), data), 'Review saved')) { setSelected(null); query.reload() }
  }

  return (
    <>
      <PageHeader title={isMentor ? 'Leave Review' : 'Final Leave Review'} />
      <Async query={query}>{(d) => (
        <LeaveTable showStudent leaves={asList(d)}
          actions={(l) => l.status === pending && <button className="link" onClick={() => setSelected(l)}>Review</button>} />
      )}</Async>
      {selected && (
        <ReviewModal title={`${selected.student?.name || 'Mentee'} — ${selected.type}`} busy={busy} onClose={() => setSelected(null)} onSubmit={submit}
          summary={<Details items={[['Dates', `${fmtDate(selected.startDate)} – ${fmtDate(selected.endDate)} (${selected.totalDays} days)`], ['Reason', selected.reason]]} />} />
      )}
    </>
  )
}
