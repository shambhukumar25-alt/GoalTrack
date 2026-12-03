import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, User, Shield, Activity, Target, Clock, CalendarDays, Link2, UserX } from 'lucide-react'
import useApi from '../../hooks/useApi'
import reportService from '../../services/reportService'
import userService from '../../services/userService'
import { queryKeys } from '../../query/queryClient'
import ProgressChart from '../../components/shared/Charts'
import StatGrid from '../common/StatGrid'
import { PageHeader, StatusBadge } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { ROLE_LABELS } from '../../config/constants'
import { asList, idOf } from '../../utils/format'

const USER_PAGE_SIZE = 20
const displayValue = (value) => (
  value == null || String(value).trim() === '' ? '—' : value
)

export default function AdminDashboard() {
  const report = useApi(queryKeys.dashboard.role('admin'), () => reportService.dashboard())
  const [usersPage, setUsersPage] = useState(1)
  const userParams = { page: usersPage, limit: USER_PAGE_SIZE }
  const users = useApi(queryKeys.users.list(userParams), () => userService.list(userParams))
  const totalUsers = report.data?.stats?.totalUsers || 0
  const totalUserPages = Math.max(1, Math.ceil(totalUsers / USER_PAGE_SIZE))

  return (
    <>
      <PageHeader title="Admin Dashboard"><Link className="btn-primary" to="/admin/users/new">+ Create User</Link></PageHeader>
      <Async query={report}>{({ stats = {}, attendance, goalStatuses }) => (
        <>
          <StatGrid items={[
            ['Total Users', stats.totalUsers, Users],
            ['Total SOP Students', stats.totalSopStudents, User],
            ['Total SOB Students', stats.totalSobStudents, User],
            ['Total Mentees', stats.totalStudents, User],
            ['Total Mentors', stats.totalMentors, Users],
            ['Total Super Mentors', stats.totalSuperMentors, Shield],
            ['Active Users', stats.activeUsers, Activity],
            ['Total Goals', stats.totalGoals, Target], ['Pending Approvals', stats.pendingApprovals, Clock],
            ['Active Assignments', stats.activeAssignments ?? stats.totalAssignments, Link2],
            ['Unassigned Mentees', stats.unassignedStudents, UserX], ['Unassigned Mentors', stats.unassignedMentors, UserX],
            ['Leave Applications', stats.totalLeaves, CalendarDays],
          ]} />
          <div className="grid gap-4 xl:grid-cols-2">
            <ProgressChart title="Attendance Overview" data={attendance} bars={[['present', 'Present'], ['absent', 'Absent'], ['leave', 'Leave']]} />
            <ProgressChart title="Goals by Status" data={goalStatuses} bars={ [['count', 'Goals']] } />
          </div>
        </>
      )}</Async>
      <section className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">All Users</h2>
        <Async query={users}>{(data) => {
          const visibleUsers = asList(data)
          const firstUser = visibleUsers.length ? (usersPage - 1) * USER_PAGE_SIZE + 1 : 0
          const lastUser = visibleUsers.length ? firstUser + visibleUsers.length - 1 : 0
          return (
            <div className="card p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-muted">
                    <tr>
                      {['Name', 'Email', 'Phone Number', 'Campus', 'Student Type', 'Role', 'Account Status'].map((label) => (
                        <th key={label} className="px-4 py-3 font-medium whitespace-nowrap">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleUsers.map((user) => (
                      <tr key={idOf(user)} className="border-t border-line hover:bg-panel2">
                        <td className="px-4 py-3">{displayValue(user.name)}</td>
                        <td className="px-4 py-3">{displayValue(user.email)}</td>
                        <td className="px-4 py-3">{displayValue(user.phone)}</td>
                        <td className="px-4 py-3">{displayValue(user.campus)}</td>
                        <td className="px-4 py-3">{displayValue(user.studentType)}</td>
                        <td className="px-4 py-3">{ROLE_LABELS[user.role] || displayValue(user.role)}</td>
                        <td className="px-4 py-3">
                          <span className="capitalize"><StatusBadge status={user.status} /></span>
                        </td>
                      </tr>
                    ))}
                    {!visibleUsers.length && (
                      <tr><td className="px-4 py-6 text-center text-muted" colSpan={7}>No users found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
                <span>Showing {firstUser}–{lastUser} of {totalUsers} users</span>
                <div className="flex gap-2">
                  <button
                    className="btn-ghost py-1"
                    disabled={usersPage <= 1}
                    onClick={() => setUsersPage((page) => page - 1)}
                  >Prev</button>
                  <span className="self-center">Page {usersPage}/{totalUserPages}</span>
                  <button
                    className="btn-ghost py-1"
                    disabled={usersPage >= totalUserPages}
                    onClick={() => setUsersPage((page) => page + 1)}
                  >Next</button>
                </div>
              </div>
            </div>
          )
        }}</Async>
      </section>
    </>
  )
}
