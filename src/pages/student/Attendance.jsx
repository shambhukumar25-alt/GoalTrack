import useApi from '../../hooks/useApi'
import attendanceService from '../../services/attendanceService'
import { queryKeys } from '../../query/queryClient'
import DataTable from '../../components/ui/DataTable'
import { PageHeader, StatusBadge, StatCard } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { ATTENDANCE_STATUS } from '../../config/constants'
import { useAuth } from '../../context/AuthContext'
import { asList, fmtDate, idOf } from '../../utils/format'

export default function Attendance() {
  const { user } = useAuth()
  const params = { studentId: idOf(user) }
  const query = useApi(queryKeys.attendance.list(params), () => attendanceService.list(params))
  return (
    <>
      <PageHeader title="Attendance History" />
      <Async query={query}>{(d) => {
        const list = asList(d)
        return (
          <>
            <div className="mb-4 grid gap-4 sm:grid-cols-4">
              {Object.entries(ATTENDANCE_STATUS).map(([status, label]) => (
                <StatCard
                  key={status}
                  label={label}
                  value={list.filter((record) => status === 'leave'
                    ? ['pending_leave', 'approved_leave'].includes(record.status)
                    : record.status === status).length}
                />
              ))}
            </div>
            <DataTable rows={list} exportName="attendance"
              filters={[{ key: 'status', label: 'Status', options: Object.entries(ATTENDANCE_STATUS) }]}
              columns={[
                { key: 'date', label: 'Date', value: (a) => fmtDate(a.date) },
                { key: 'status', label: 'Status', render: (a) => <StatusBadge status={a.status} /> },
                { key: 'remarks', label: 'Remarks' },
              ]} />
          </>
        )
      }}</Async>
    </>
  )
}
