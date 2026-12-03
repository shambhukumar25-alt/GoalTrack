import { Users, Clock, CheckCircle2, XCircle, CalendarDays, Send } from 'lucide-react'
import useApi from '../../hooks/useApi'
import reportService from '../../services/reportService'
import reflectionService from '../../services/reflectionService'
import ratingService from '../../services/ratingService'
import { queryKeys } from '../../query/queryClient'
import ReflectionList from '../../components/shared/ReflectionList'
import RatingTable from '../../components/shared/RatingTable'
import ReportView from '../../components/shared/ReportView'
import StatGrid from '../common/StatGrid'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList } from '../../utils/format'

export default function MentorDashboard() {
  const report = useApi(queryKeys.dashboard.role('mentor'), () => reportService.mentorDashboard())
  const reflections = useApi(queryKeys.reflections.list(), () => reflectionService.list())
  const ratings = useApi(queryKeys.ratings.list(), () => ratingService.list())
  return (
    <>
      <PageHeader title="Mentor Dashboard" />
      <Async query={report}>{({ stats = {} }) => (
        <StatGrid items={[
          ['Assigned Mentees', stats.totalStudents, Users], ['Pending Goal Reviews', stats.pendingReviews, Clock],
          ['Approved Goals', stats.approvedGoals, CheckCircle2], ['Rejected Goals', stats.rejectedGoals, XCircle],
          ['Awaiting Super Mentor', stats.awaitingSuperMentorApprovals, Send], ['Pending Leaves', stats.pendingLeaves, CalendarDays],
        ]} />
      )}</Async>
      <ReportView type="students" title="Mentee Performance Reports" embedded />
      <div className="grid gap-6 xl:grid-cols-2">
        <section><h2 className="mb-3 text-lg font-semibold">Recent Reflections</h2><Async query={reflections}>{(d) => <ReflectionList reflections={asList(d).slice(0, 5)} />}</Async></section>
        <section className="min-w-0"><h2 className="mb-3 text-lg font-semibold">Mentee Ratings</h2><Async query={ratings}>{(d) => <RatingTable showUser ratings={asList(d)} />}</Async></section>
      </div>
    </>
  )
}
