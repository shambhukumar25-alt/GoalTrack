import { useState } from 'react'
import useApi from '../../hooks/useApi'
import userService from '../../services/userService'
import ratingService from '../../services/ratingService'
import { queryKeys } from '../../query/queryClient'
import DataTable from '../../components/ui/DataTable'
import RateModal from '../../components/shared/RateModal'
import RatingTable from '../../components/shared/RatingTable'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList, idOf } from '../../utils/format'

export default function RateMentor() {
  const mentorParams = { role: 'mentor', assignedToMe: true }
  const mentors = useApi(queryKeys.people.list(mentorParams), () => userService.list(mentorParams))
  const ratings = useApi(queryKeys.ratings.mentors(), () => ratingService.listMentorRatings())
  const [target, setTarget] = useState(null)
  return (
    <>
      <PageHeader title="Mentor Rating" />
      <Async query={mentors}>{(d) => (
        <DataTable rows={asList(d)} columns={[
          { key: 'name', label: 'Mentor' }, { key: 'email', label: 'Email' },
          { key: 'actions', label: '', render: (m) => <button className="link" onClick={() => setTarget(m)}>Rate</button> },
        ]} />
      )}</Async>
      <h2 className="mt-6 mb-3 text-lg font-semibold">Given Ratings</h2>
      <Async query={ratings}>{(d) => <RatingTable showUser ratings={asList(d)} />}</Async>
      {target && <RateModal title={`Rate ${target.name}`} userId={idOf(target)} ratingType="mentor-performance" onClose={() => setTarget(null)} onDone={ratings.reload} />}
    </>
  )
}
