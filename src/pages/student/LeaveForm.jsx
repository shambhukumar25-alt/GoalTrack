import { useNavigate } from 'react-router-dom'
import useAction from '../../hooks/useAction'
import leaveService from '../../services/leaveService'
import Form from '../../components/ui/Form'
import { PageHeader } from '../../components/ui/Basics'
import { LEAVE_TYPES } from '../../config/constants'
import { daysBetween } from '../../utils/format'

const FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png']

const FIELDS = [
  { name: 'leaveType', label: 'Leave Type', type: 'select', options: LEAVE_TYPES, required: true, full: true },
  { name: 'startDate', label: 'Start Date', type: 'date', required: true },
  { name: 'endDate', label: 'End Date', type: 'date', required: true, validate: (v, all) => v < all.startDate && 'End date cannot be before the start date' },
  { name: 'totalDays', label: 'Total Days', computed: (v) => daysBetween(v.startDate, v.endDate) },
  { name: 'reason', label: 'Leave Reason', type: 'textarea', required: true },
  { name: 'additionalDetails', label: 'Additional Details', type: 'textarea' },
  { name: 'document', label: 'Supporting Document (PDF/JPG/PNG, max 5MB)', type: 'file', accept: '.pdf,.jpg,.jpeg,.png', full: true,
    validate: (f) => (!FILE_TYPES.includes(f.type) && 'Only PDF, JPG, or PNG files are allowed') || (f.size > 5 * 1024 * 1024 && 'File must be 5 MB or smaller') },
]

export default function LeaveForm() {
  const navigate = useNavigate()
  const { run, busy } = useAction()
  const submit = async (values) => {
    const form = new FormData()
    Object.entries(values).forEach(([k, v]) => v !== '' && form.append(k, v))
    if (await run(() => leaveService.apply(form), 'Leave application submitted')) navigate('/student/leaves')
  }
  return (
    <>
      <PageHeader title="Leave Application" />
      <div className="card"><Form fields={FIELDS} busy={busy} onSubmit={submit} actions={[{ label: 'Apply Leave', value: 'apply' }]} /></div>
    </>
  )
}
