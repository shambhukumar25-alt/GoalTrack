import { useParams } from 'react-router-dom'
import useApi from '../../hooks/useApi'
import userService from '../../services/userService'
import goalService from '../../services/goalService'
import reflectionService from '../../services/reflectionService'
import ratingService from '../../services/ratingService'
import { queryKeys } from '../../query/queryClient'
import UserProfile from '../../components/shared/UserProfile'
import GoalTable from '../../components/shared/GoalTable'
import ReflectionList from '../../components/shared/ReflectionList'
import RatingTable from '../../components/shared/RatingTable'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList } from '../../utils/format'

export default function StudentProfile() {
  const { id } = useParams()
  const studentParams = { studentId: id }
  const ratingParams = { userId: id }
  const user = useApi(queryKeys.people.detail(id), () => userService.get(id), { enabled: Boolean(id) })
  const goals = useApi(queryKeys.goals.list(studentParams), () => goalService.list(studentParams), { enabled: Boolean(id) })
  const reflections = useApi(queryKeys.reflections.list(studentParams), () => reflectionService.list(studentParams), { enabled: Boolean(id) })
  const ratings = useApi(queryKeys.ratings.list(ratingParams), () => ratingService.list(ratingParams), { enabled: Boolean(id) })
  return (
    <>
      <PageHeader title="Mentee Profile" />
      <div className="space-y-6">
        <Async query={user}>{(u) => <UserProfile user={u.user || u} />}</Async>
        <section><h2 className="mb-3 text-lg font-semibold">Goals</h2><Async query={goals}>{(d) => <GoalTable goals={asList(d)} />}</Async></section>
        <section><h2 className="mb-3 text-lg font-semibold">Reflections</h2><Async query={reflections}>{(d) => <ReflectionList reflections={asList(d)} />}</Async></section>
        <section><h2 className="mb-3 text-lg font-semibold">Ratings</h2><Async query={ratings}>{(d) => <RatingTable ratings={asList(d)} />}</Async></section>
      </div>
    </>
  )
}
