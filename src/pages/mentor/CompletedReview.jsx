import { useState } from 'react'
import useApi from '../../hooks/useApi'
import goalService from '../../services/goalService'
import { queryKeys } from '../../query/queryClient'
import GoalTable from '../../components/shared/GoalTable'
import RateModal from '../../components/shared/RateModal'
import Modal from '../../components/ui/Modal'
import { PageHeader, Details, Rating } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList, idOf } from '../../utils/format'

export default function CompletedReview() {
  const params = { status: 'completed' }
  const query = useApi(queryKeys.goals.list(params), () => goalService.list(params))
  const [view, setView] = useState(null)
  const [rate, setRate] = useState(null)
  return (
    <>
      <PageHeader title="Completed Goal Review" subtitle="Review completed goals and provide ratings" />
      <Async query={query}>{(d) => (
        <GoalTable showStudent goals={asList(d)} actions={(g) => (
          <div className="flex items-center gap-3">
            <button className="link" onClick={() => setView(g)}>View</button>
            {g.mentorRating ? <Rating value={g.mentorRating} /> : <button className="link" onClick={() => setRate(g)}>Rate</button>}
          </div>
        )} />
      )}</Async>
      {view && <Modal title={view.title} onClose={() => setView(null)}><Details items={[['Mentee', view.student?.name], ['Description', view.description], ['Completion Details', view.completionDescription], ['What I Learned', view.whatILearned]]} /></Modal>}
      {rate && <RateModal title={`Rate: ${rate.title}`} userId={idOf(rate.student)} ratingType="mentor" onClose={() => setRate(null)} onDone={query.reload} />}
    </>
  )
}
