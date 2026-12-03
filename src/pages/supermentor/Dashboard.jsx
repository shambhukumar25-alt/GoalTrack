import { Users, User, Clock, CalendarDays, CheckCircle2, XCircle } from 'lucide-react'
import useApi from '../../hooks/useApi'
import reportService from '../../services/reportService'
import { queryKeys } from '../../query/queryClient'
import ReportView from '../../components/shared/ReportView'
import ProgressChart from '../../components/shared/Charts'
import StatGrid from '../common/StatGrid'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'

export default function SuperMentorDashboard() {
  const report = useApi(queryKeys.dashboard.role('superMentor'), () => reportService.superMentorDashboard())
  return (
    <>
      <PageHeader title="Super Mentor Dashboard" />
      <Async query={report}>{({ stats = {}, daily, weekly, monthly }) => (
        <>
          <StatGrid items={[
            ['Assigned Mentors', stats.totalMentors, Users], ['Total Mentees', stats.totalStudents, User],
            ['Pending Goal Approvals', stats.pendingGoalApprovals, Clock], ['Pending Leave Approvals', stats.pendingLeaveApprovals, CalendarDays],
            ['Final Approved Goals', stats.finalApprovedGoals, CheckCircle2], ['Rejected Goals', stats.rejectedGoals, XCircle],
          ]} />
          <div className="mb-6 grid gap-4 xl:grid-cols-3">
            <ProgressChart title="Daily Report" data={daily} />
            <ProgressChart title="Weekly Report" data={weekly} />
            <ProgressChart title="Monthly Report" data={monthly} />
          </div>
        </>
      )}</Async>
      <ReportView type="students" title="Mentee Performance" embedded />
      <ReportView type="mentors" title="Mentor Performance" embedded />
    </>
  )
}
