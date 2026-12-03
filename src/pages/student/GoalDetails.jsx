import { Link, useNavigate, useParams } from 'react-router-dom'
import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import { useConfirm } from '../../context/ConfirmContext'
import goalService from '../../services/goalService'
import { queryKeys } from '../../query/queryClient'
import GoalTimeline from '../../components/shared/GoalTimeline'
import Form from '../../components/ui/Form'
import { PageHeader, Details, StatusBadge } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { EDITABLE_GOAL_STATUSES } from '../../config/constants'
import { fmtDate } from '../../utils/format'

function GoalDetailsContent({ goal, id, basePath, busy, act, remove, confirm }) {
  const isMentorGoal = basePath.startsWith('/mentor/')
  const isSuperMentorGoal = basePath.startsWith('/super-mentor/')
  const isPersonalGoal = goal.ownerRole === 'mentor' || goal.ownerRole === 'superMentor' || isMentorGoal || isSuperMentorGoal
  const timelineGoal = {
    ...goal,
    ownerRole: goal.ownerRole || (isSuperMentorGoal ? 'superMentor' : isMentorGoal ? 'mentor' : 'student'),
  }
  const canSubmitCompletion = goal.status === 'in_progress' || (isPersonalGoal && goal.completionVerification === 'rejected')
  const completionFields = isPersonalGoal
    ? [
      { name: 'completionDescription', label: 'What did you complete?', type: 'textarea', required: true },
      { name: 'whatILearned', label: 'What did you learn?', type: 'textarea', required: true },
      { name: 'supportingLink', label: 'Supporting link (optional)', type: 'url' },
    ]
    : [{ name: 'completionNote', label: 'What did you complete?', type: 'textarea', required: true }]

  const submitCompletion = async (data) => {
    if (!(await confirm('Submit goal completion for review?'))) return
    const payload = isPersonalGoal
      ? {
        completionDescription: data.completionDescription,
        whatILearned: data.whatILearned,
        ...(data.supportingLink ? { supportingLink: data.supportingLink } : {}),
      }
      : { completionNote: data.completionNote }
    act(() => goalService.complete(id, payload), 'Completion submitted for review')
  }

  return (
    <>
      <PageHeader title={goal.title}>
        {EDITABLE_GOAL_STATUSES.includes(goal.status) && <Link className="btn-ghost" to={`${basePath}/${id}/edit`}>Edit</Link>}
        {goal.status === 'draft' && <>
          <button className="btn-primary" disabled={busy} onClick={() => act(() => goalService.submit(id), 'Goal submitted')}>Submit</button>
          {!(goal.reviews || []).length && <button className="btn-danger" disabled={busy} onClick={remove}>Delete</button>}
        </>}
        {goal.status === 'approved' && <button className="btn-primary" disabled={busy} onClick={() => act(() => goalService.start(id), 'Goal started')}>Start Goal</button>}
      </PageHeader>
      <div className="space-y-4">
        <div className="card flex flex-wrap items-center justify-between gap-3">
          <StatusBadge status={goal.status} />
          <GoalTimeline goal={timelineGoal} />
        </div>
        <div className="card">
          <Details items={[
            ['Description', goal.description], ['Category', goal.category], ['Priority', goal.priority], ['Target Date', fmtDate(goal.targetDate)],
            ['Estimated Hours', goal.estimatedHours], ['Notes', goal.notes], ['Mentor Comment', goal.mentorReview?.comment],
            [isSuperMentorGoal || goal.ownerRole === 'superMentor' ? 'Admin Comment' : 'Super Mentor Comment', goal.finalReview?.comment], ['Completion', goal.completionDescription],
            ['What I learned', goal.whatILearned], ['Completion Note', goal.completionNote],
          ]} />
        </div>
        {canSubmitCompletion && goal.completionVerification !== 'pending' && (
          <div className="card">
            <h3 className="mb-3 font-semibold">Submit Goal Completion</h3>
            <Form busy={busy} actions={[{ label: 'Complete Goal', value: 'done' }]}
              fields={completionFields} onSubmit={submitCompletion} />
          </div>
        )}
      </div>
    </>
  )
}

export default function GoalDetails({ basePath = '/student/goals' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const confirm = useConfirm()
  const { run, busy } = useAction()
  const query = useApi(queryKeys.goals.detail(id), () => goalService.get(id), { enabled: Boolean(id) })
  const act = async (fn, msg) => { if (await run(fn, msg)) query.reload() }

  const remove = async () => {
    if (!(await confirm('Delete this draft goal?'))) return
    if (await run(() => goalService.remove(id), 'Goal deleted')) navigate(basePath)
  }

  return (
    <Async query={query}>{(goal) => (
      <GoalDetailsContent goal={goal} id={id} basePath={basePath} busy={busy} act={act} remove={remove} confirm={confirm} />
    )}</Async>
  )
}
