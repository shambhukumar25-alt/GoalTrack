import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import userService from '../../services/userService'
import attendanceService from '../../services/attendanceService'
import { queryKeys } from '../../query/queryClient'
import DataTable from '../../components/ui/DataTable'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { ATTENDANCE_STATUS, ROLE_LABELS } from '../../config/constants'
import { asList, idOf, today } from '../../utils/format'

const PAGE_SIZE = 100
const MARKABLE_STATUSES = [
  ['present', 'Present'],
  ['absent', 'Absent'],
  ['holiday', 'Holiday'],
]
const STATUS_LABELS = {
  ...Object.fromEntries(MARKABLE_STATUSES),
  leave: ATTENDANCE_STATUS.leave,
  on_leave: ATTENDANCE_STATUS.leave,
  pending_leave: 'Pending Leave',
  approved_leave: 'Approved Leave',
}
const LEAVE_CONTROLLED_STATUSES = new Set(['leave', 'on_leave', 'pending_leave', 'approved_leave'])

const fetchAllPages = async (fetchPage) => {
  const rows = []
  for (let page = 1; ; page += 1) {
    const current = asList(await fetchPage(page))
    rows.push(...current)
    if (current.length < PAGE_SIZE) return rows
  }
}

export default function Attendance() {
  const queryClient = useQueryClient()
  const [date, setDate] = useState(today())
  const { run, busy } = useAction()
  const query = useApi(queryKeys.attendance.management(date), async () => {
    const [users, records] = await Promise.all([
      fetchAllPages((page) => {
        const params = { page, limit: PAGE_SIZE, isActive: true }
        return queryClient.fetchQuery({
          queryKey: queryKeys.users.list(params),
          queryFn: () => userService.list(params),
        })
      }),
      fetchAllPages((page) => {
        const params = { page, limit: PAGE_SIZE, from: date, to: date }
        return queryClient.fetchQuery({
          queryKey: queryKeys.attendance.list(params),
          queryFn: () => attendanceService.list(params),
        })
      }),
    ])
    const byUser = Object.fromEntries(records.map((record) => [
      idOf(record.studentId || record.student || record.user),
      record,
    ]))
    return users
      .filter((user) => (
        ['student', 'mentor', 'superMentor', 'super_mentor'].includes(user.role)
        && user.isActive !== false
        && String(user.status || '').toLowerCase() !== 'inactive'
      ))
      .map((user) => ({ ...user, record: byUser[idOf(user)] }))
  }, [date])

  const mark = async (user, status) => {
    const label = STATUS_LABELS[status] || status
    if (await run(
      () => attendanceService.mark({ entries: [{ studentId: idOf(user), date, status }] }),
      `${user.name}: ${label}`,
    )) query.reload()
  }

  return (
    <>
      <PageHeader title="Attendance Management">
        <input type="date" aria-label="Date" className="input w-auto" value={date} max={today()} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </PageHeader>
      <Async query={query}>{(rows) => (
        <DataTable rows={rows} exportName={`attendance-${date}`} columns={[
          { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' },
          { key: 'role', label: 'Role', value: (user) => ROLE_LABELS[user.role] || user.role },
          { key: 'status', label: 'Attendance', value: (user) => STATUS_LABELS[user.record?.status] || 'Not marked', render: (user) => (
            <select
              aria-label={`Attendance of ${user.name}`}
              className="input w-40"
              disabled={busy || query.loading || LEAVE_CONTROLLED_STATUSES.has(user.record?.status)}
              value={user.record?.status || ''}
              onChange={(e) => mark(user, e.target.value)}
            >
              <option value="" disabled>Not marked</option>
              {MARKABLE_STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              {user.record?.status && !MARKABLE_STATUSES.some(([value]) => value === user.record.status) && (
                <option value={user.record.status}>{STATUS_LABELS[user.record.status] || ATTENDANCE_STATUS[user.record.status] || user.record.status}</option>
              )}
            </select>
          ) },
        ]} />
      )}</Async>
    </>
  )
}
