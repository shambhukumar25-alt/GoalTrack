import { useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import goalService from '../../services/goalService'
import { queryKeys } from '../../query/queryClient'
import Form from '../../components/ui/Form'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { GOAL_CATEGORIES, PRIORITIES, EDITABLE_GOAL_STATUSES } from '../../config/constants'
import { idOf, today } from '../../utils/format'

const FIELDS = [
  { name: 'title', label: 'Goal Title', required: true, full: true, validate: (v) => v.trim().length < 5 && 'Enter at least 5 characters' },
  { name: 'description', label: 'Goal Description', type: 'textarea', required: true },
  { name: 'category', label: 'Category', type: 'select', options: GOAL_CATEGORIES, required: true },
  { name: 'priority', label: 'Priority', type: 'select', options: PRIORITIES, required: true },
  { name: 'targetDate', label: 'Target Date', type: 'date', required: true },
  { name: 'estimatedHours', label: 'Estimated Time (hours)', type: 'number', min: 0.5, step: 0.5, required: true, validate: (v) => !(Number(v) > 0) && 'Enter a value greater than 0' },
  { name: 'notes', label: 'Additional Notes', type: 'textarea' },
]

export default function GoalForm({ basePath = '/student/goals' }) {
  const isSuperMentorGoal = basePath.startsWith('/super-mentor/')
  const minTargetDate = today()
  const fields = FIELDS.map((field) => {
    if (field.name === 'targetDate') {
      return {
        ...field,
        min: minTargetDate,
        validate: (value) => value < minTargetDate && 'Choose today or a future date',
      }
    }
    if (field.name === 'estimatedHours' && isSuperMentorGoal) {
      return { ...field, name: 'estimatedTime', label: 'Estimated Time (optional)', type: 'text', required: false, validate: undefined }
    }
    if (field.name === 'priority' && isSuperMentorGoal) return { ...field, required: false }
    return field
  })
  const { id } = useParams()
  const navigate = useNavigate()
  const { run, busy } = useAction()
  const savedId = useRef(id) // submit fail ho to retry par duplicate goal na bane
  const query = useApi(id ? queryKeys.goals.detail(id) : queryKeys.goals.createForm, () => (
    id ? goalService.get(id) : Promise.resolve({})
  ))

  const save = async (values, action) => {
    const payload = { ...values, estimatedHours: values.estimatedHours ? Number(values.estimatedHours) : undefined, targetDate: values.targetDate || undefined }
    const ok = await run(async () => {
      if (savedId.current) await goalService.update(savedId.current, payload)
      else {
        const created = await goalService.create(payload)
        const createdId = idOf(created)
        if (!createdId) throw new Error('Goal was created but the server did not return its ID')
        savedId.current = createdId
      }
      if (action === 'submit') await goalService.submit(savedId.current)
    }, action === 'submit' ? 'Goal submitted for approval' : 'Goal saved')
    if (ok) navigate(basePath)
  }

  return (
    <>
      <PageHeader title={id ? (basePath.startsWith('/mentor/') || isSuperMentorGoal ? 'Edit My Goal' : 'Edit Goal') : (basePath.startsWith('/mentor/') || isSuperMentorGoal ? 'Create My Goal' : 'Create Goal')} />
      <Async query={query}>{(g) => {
        if (id && !EDITABLE_GOAL_STATUSES.includes(g.status)) return <p className="card text-sm">This goal cannot be edited in its current status.</p>
        const feedback = g.finalReview?.comment || g.mentorReview?.comment
        const isRejected = g.status === 'mentor_rejected' || g.status === 'rejected'
        return (
          <div className="card">
            {feedback && <p className="mb-4 rounded-lg bg-amber-500/10 p-3 text-sm text-amber-200">Feedback: {feedback}</p>}
            <Form fields={fields} busy={busy} onSubmit={save}
              initial={{ ...g, targetDate: g.targetDate?.slice(0, 10) }}
              actions={[
                { label: isRejected ? 'Resubmit for Approval' : 'Submit for Approval', value: 'submit' },
                { label: isRejected ? 'Save Changes' : 'Save Draft', value: 'draft', className: 'btn-ghost', skipValidation: !id },
              ]} />
          </div>
        )
      }}</Async>
    </>
  )
}
