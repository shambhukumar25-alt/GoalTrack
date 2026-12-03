import { useState } from 'react'
import useApi from '../../hooks/useApi'
import goalService from '../../services/goalService'
import { queryKeys } from '../../query/queryClient'
import GoalTable from '../../components/shared/GoalTable'
import Modal from '../../components/ui/Modal'
import { PageHeader, Details } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList } from '../../utils/format'

export default function AllGoals() {
  const query = useApi(queryKeys.goals.list(), () => goalService.list())
  const [view, setView] = useState(null)
  return (
    <>
      <PageHeader title="All Goals" />
      <Async query={query}>{(d) => <GoalTable showStudent exportName="all-goals" goals={asList(d)} actions={(g) => <button className="link" onClick={() => setView(g)}>View</button>} />}</Async>
      {view && <Modal title={view.title} onClose={() => setView(null)}><Details items={ [['Goal Owner', view.student?.name || view.mentor?.name || view.superMentor?.name || view.owner?.name], ['Description', view.description], ['Mentor Comment', view.mentorReview?.comment], [view.ownerRole === 'superMentor' ? 'Admin Comment' : 'Final Reviewer Comment', view.finalReview?.comment]] } /></Modal>}
    </>
  )
}
