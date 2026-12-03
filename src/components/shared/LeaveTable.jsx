import { useState } from 'react'
import DataTable from '../ui/DataTable'
import Modal from '../ui/Modal'
import { Details, StatusBadge } from '../ui/Basics'
import ApprovalProgress from './ApprovalProgress'
import { LEAVE_STATUS, LEAVE_TYPES } from '../../config/constants'
import { fmtDate } from '../../utils/format'

const safeUrl = (u) => /^https?:\/\//i.test(u || '')

export default function LeaveTable({ leaves, showStudent, actions, exportName }) {
  const [open, setOpen] = useState(null)
  const columns = [
    ...(showStudent ? [{ key: 'student', label: 'Mentee', value: (l) => l.student?.name }] : []),
    { key: 'leaveType', label: 'Type', value: (l) => LEAVE_TYPES.find(([value]) => value === l.leaveType)?.[1] || l.leaveType },
    { key: 'startDate', label: 'From', value: (l) => fmtDate(l.startDate) },
    { key: 'endDate', label: 'To', value: (l) => fmtDate(l.endDate) },
    { key: 'totalDays', label: 'Days' },
    { key: 'status', label: 'Status', value: (l) => LEAVE_STATUS[l.status] || l.status, render: (l) => <StatusBadge status={l.status} /> },
    { key: 'actions', label: '', render: (l) => (
      <div className="flex flex-wrap gap-3"><button className="link" onClick={() => setOpen(l)}>View</button>{actions?.(l)}</div>
    ) },
  ]
  return (
    <>
      <DataTable columns={columns} rows={leaves} exportName={exportName} emptyMessage="No leave records found"
        filters={[{ key: 'status', label: 'Status', options: Object.entries(LEAVE_STATUS) }, { key: 'leaveType', label: 'Types', options: LEAVE_TYPES }]} />
      {open && (
        <Modal title={`${open.type} — ${open.totalDays} days`} onClose={() => setOpen(null)}>
          <div className="space-y-4">
            <ApprovalProgress status={open.status} mentorReview={open.mentorReview} finalReview={open.finalReview} />
            <Details items={[
              ['Mentee', open.student?.name], ['Dates', `${fmtDate(open.startDate)} – ${fmtDate(open.endDate)}`],
              ['Reason', open.reason], ['Additional Details', open.additionalDetails],
              ['Mentor Comment', open.mentorReview?.comment], ['Super Mentor Comment', open.finalReview?.comment],
            ]} />
            {safeUrl(open.documentUrl) && <a className="link text-sm" href={open.documentUrl} target="_blank" rel="noopener noreferrer">View supporting document</a>}
          </div>
        </Modal>
      )}
    </>
  )
}
