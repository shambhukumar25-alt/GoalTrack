import { Link } from 'react-router-dom'
import { Target, CheckCircle2, Clock, Star } from 'lucide-react'
import useApi from '../../hooks/useApi'
import reportService from '../../services/reportService'
import goalService from '../../services/goalService'
import assignmentService from '../../services/assignmentService'
import reflectionService from '../../services/reflectionService'
import { queryKeys } from '../../query/queryClient'
import { Async, Empty } from '../../components/ui/States'
import { PageHeader, StatusBadge, Rating } from '../../components/ui/Basics'
import ProgressChart from '../../components/shared/Charts'
import StatGrid from '../common/StatGrid'
import { asList, idOf, isSameDay } from '../../utils/format'

const Person = ({ title, person }) => (
  <div className="card">
    <h3 className="mb-2 font-semibold">{title}</h3>
    {person ? <><p>{person.name}</p><a className="link text-sm" href={`mailto:${person.email}`}>{person.email}</a></> : <p className="text-sm text-muted">No mentor assigned yet</p>}
  </div>
)

export default function StudentDashboard() {
  const report = useApi(queryKeys.dashboard.role('student'), () => reportService.studentDashboard())
  const goals = useApi(queryKeys.goals.list(), () => goalService.list())
  const mine = useApi(queryKeys.assignments.mine, () => assignmentService.mine())
  const reflections = useApi(queryKeys.reflections.list(), () => reflectionService.list())

  return (
    <>
      <PageHeader title="Mentee Dashboard"><Link className="btn-primary" to="/student/goals/new">+ New Goal</Link></PageHeader>
      <Async query={report}>{(d) => (
        <>
          <StatGrid items={[
            ['Completed Goals', d.stats?.completedGoals, CheckCircle2],
            ['Pending Goals', d.stats?.pendingGoals, Clock],
            ['Self Rating', d.stats?.selfRating, Star],
            ['Mentor Rating', d.stats?.mentorRating, Star],
            ['Super Mentor Rating', d.stats?.superMentorRating, Star],
            ['Approved Leaves', d.stats?.approvedLeaves, Target],
            ['Pending Leaves', d.stats?.pendingLeaves, Clock],
          ]} />
          <div className="mb-6 grid gap-4 xl:grid-cols-2">
            <ProgressChart title="Weekly Progress" data={d.weekly} />
            <ProgressChart title="Monthly Progress" data={d.monthly} />
          </div>
        </>
      )}</Async>
      <div className="mb-6 grid gap-4 xl:grid-cols-2">
        <div className="card">
          <h3 className="mb-3 font-semibold">Today's Goals & Approval Status</h3>
          <Async query={goals}>{(data) => {
            const list = asList(data).filter((g) => isSameDay(g.targetDate))
            return !list.length ? <Empty message="No goals due today" /> : list.map((g) => (
              <Link key={idOf(g)} to={`/student/goals/${idOf(g)}`} className="flex items-center justify-between gap-2 border-b border-line py-2 text-sm last:border-0 hover:text-gold">
                {g.title}<StatusBadge status={g.status} />
              </Link>
            ))
          }}</Async>
        </div>
        <div className="card">
          <h3 className="mb-3 font-semibold">Daily Reflection</h3>
          <Async query={reflections}>{(data) => {
            const r = asList(data).find((x) => isSameDay(x.date || x.createdAt))
            return (
              <div className="space-y-3 text-sm">
                {r ? <><p>Today's reflection has been submitted.</p><Rating value={r.selfRating} /></> : <p className="text-muted">Today's reflection is pending.</p>}
                <Link className="btn-ghost" to="/student/reflection">{r ? 'View / Edit' : 'Write a reflection'}</Link>
              </div>
            )
          }}</Async>
        </div>
      </div>
      <Async query={mine}>{(m) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <Person title="Assigned Mentor" person={m.mentor} />
          <Person title="Assigned Super Mentor" person={m.superMentor} />
        </div>
      )}</Async>
    </>
  )
}
