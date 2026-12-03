import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import { useToast } from '../../context/ToastContext'
import goalService from '../../services/goalService'
import { queryKeys } from '../../query/queryClient'
import GoalTable from '../../components/shared/GoalTable'
import GoalTimeline from '../../components/shared/GoalTimeline'
import ReviewModal from '../../components/shared/ReviewModal'
import Modal from '../../components/ui/Modal'
import { PageHeader, Details, StatusBadge } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { ROLE_LABELS } from '../../config/constants'
import { asList, idOf, fmtDate } from '../../utils/format'

function GoalReviewDetails({ goal }) {
  const reviews = Array.isArray(goal.reviews) ? goal.reviews : []
  const owner = goal.student?.name || goal.mentor?.name || goal.superMentor?.name || goal.owner?.name

  return (
    <div className="space-y-5">
      <Details items={[
        ['Goal Owner', owner],
        ['Description', goal.description],
        ['Category', goal.category],
        ['Target Date', fmtDate(goal.targetDate)],
        ['Notes', goal.notes],
        ['Status', <StatusBadge status={goal.status} />],
        ['Priority', goal.priority],
        ['Estimated Hours', goal.estimatedHours],
        ['Completion', goal.completionDescription],
        ['What I Learned', goal.whatILearned],
        ...(!reviews.length && (goal.mentorReview?.comment || goal.finalReview?.comment) ? [
          ['Mentor Comment', goal.mentorReview?.comment],
          [goal.ownerRole === 'superMentor' ? 'Admin Comment' : 'Super Mentor Comment', goal.finalReview?.comment],
        ] : []),
      ]} />
      <div>
        <h3 className="mb-2 font-semibold">Approval Progress</h3>
        <GoalTimeline goal={goal} />
      </div>
      <section>
        <h3 className="mb-2 font-semibold">Review History</h3>
        {reviews.length ? (
          <ol className="space-y-3">
            {reviews.map((review, index) => {
              const comment = review.comments || review.comment || review.rejectionReason || review.reason
              const reviewer = review.reviewer?.name || ROLE_LABELS[review.reviewerRole] || review.reviewerRole || 'Reviewer'
              return (
                <li key={review._id || `${review.reviewerRole}-${review.reviewedAt || index}`} className="rounded-lg border border-line p-3">
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-medium">{reviewer} · <span className="capitalize">{review.action?.replace(/_/g, ' ') || 'Review'}</span></span>
                    <span className="text-xs text-muted">{fmtDate(review.reviewedAt)}</span>
                  </div>
                  {comment && <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{comment}</p>}
                </li>
              )
            })}
          </ol>
        ) : <p className="text-sm text-muted">No previous reviews.</p>}
      </section>
    </div>
  )
}

/** level: 'mentor' | 'final' | 'admin' */
export default function GoalReview({ level, history = false, embedded = false }) {
  const queryClient = useQueryClient()
  const isMentor = level === 'mentor'
  const isAdmin = level === 'admin'
  const pending = isMentor
    ? ['pending_mentor_approval']
    : isAdmin ? ['pending_admin_approval'] : ['pending_super_mentor_approval']
  const fetchGoals = (params) => {
    const normalizedParams = params || {}
    return queryClient.fetchQuery({
      queryKey: queryKeys.goals.list(normalizedParams),
      queryFn: () => goalService.list(normalizedParams),
    })
  }
  const query = useApi(queryKeys.goals.review(level, history), async () => {
    if (isMentor) {
      const goals = history ? await fetchGoals() : await fetchGoals({ ownerRole: 'student', status: pending[0] })
      return { goals, completionGoals: [] }
    }
    if (isAdmin) {
      const params = { ownerRole: 'superMentor' }
      const goals = await queryClient.fetchQuery({
        queryKey: queryKeys.goals.adminList(params),
        queryFn: () => goalService.adminList(params),
      })
      const scopedGoals = goals.map((goal) => ({ ...goal, ownerRole: goal.ownerRole || 'superMentor' }))
      return {
        goals: history ? scopedGoals : scopedGoals.filter((goal) => pending.includes(goal.status)),
        completionGoals: history ? [] : scopedGoals.filter((goal) => goal.completionVerification === 'pending'),
      }
    }
    if (history) return { goals: await fetchGoals(), completionGoals: [] }
    const [goals, mentorGoals] = await Promise.all([
      fetchGoals({ status: pending[0] }),
      fetchGoals({ ownerRole: 'mentor' }),
    ])
    return {
      goals,
      completionGoals: mentorGoals
        .filter((goal) => goal.completionVerification === 'pending')
        .map((goal) => ({ ...goal, ownerRole: goal.ownerRole || 'mentor' })),
    }
  }, [level, history])
  const [selected, setSelected] = useState(null)
  const { run, busy } = useAction()
  const toast = useToast()

  const submit = async (data) => {
    if (['reject', 'request_changes', 'reject_completion'].includes(data.action) && !data.comment) {
      return toast.error('A comment is required for this action.')
    }
    const send = isMentor
      ? goalService.mentorReview
      : isAdmin
        ? goalService.adminReview
        : selected.ownerRole === 'mentor' ? goalService.superMentorReview : goalService.finalReview
    if (await run(() => send(idOf(selected), data), 'Review saved')) { setSelected(null); query.reload() }
  }

  const selectGoal = async (goal) => {
    let details
    if (await run(async () => {
      const id = idOf(goal)
      details = await queryClient.fetchQuery({
        queryKey: queryKeys.goals.detail(id),
        queryFn: () => goalService.get(id),
      })
    })) {
      setSelected({ ...details, ownerRole: details.ownerRole || goal.ownerRole })
    }
  }

  const title = history
    ? (isMentor ? 'Goal Review History' : 'Goal Approval History')
    : (isMentor ? 'Goal Review' : isAdmin ? 'Super Mentor Goal Approval' : 'Final Goal Review')
  const subtitle = history
    ? 'Submitted goals and their review decisions'
    : 'Open View to inspect a goal and approve, reject, or request changes'

  return (
    <>
      {embedded
        ? <div className="mb-4"><h2 className="text-xl font-semibold">{title}</h2><p className="text-sm text-muted">{subtitle}</p></div>
        : <PageHeader title={title} subtitle={subtitle} />}
      <Async query={query}>{(d) => (
        <div className="space-y-6">
          <GoalTable showStudent goals={asList(d?.goals).filter((g) => history
            ? g.status !== 'draft'
            : pending.includes(g.status))}
            emptyMessage={isMentor
              ? 'No submitted Mentee goals are awaiting Mentor review.'
              : isAdmin
                ? 'No Super Mentor goals are awaiting Admin review.'
                : 'No goals are awaiting Super Mentor review. Mentee goals appear after Mentor approval; Mentor goals appear after submission.'}
            actions={(g) => <button className="link" disabled={busy} onClick={() => selectGoal(g)}>View</button>} />
          {!history && asList(d?.completionGoals).length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">Completion Verification</h2>
              <GoalTable showStudent goals={asList(d.completionGoals)}
                emptyMessage="No goal completions are awaiting verification."
                actions={(g) => <button className="link" disabled={busy} onClick={() => selectGoal(g)}>View</button>} />
            </section>
          )}
        </div>
      )}</Async>
      {selected && (
        history ? (
          <Modal title={selected.title} onClose={() => setSelected(null)}>
            <GoalReviewDetails goal={selected} />
          </Modal>
        ) : (
          <ReviewModal title={selected.title} allowChanges completion={selected.completionVerification === 'pending' && (isAdmin ? selected.ownerRole === 'superMentor' : !isMentor && selected.ownerRole === 'mentor')} busy={busy} onClose={() => setSelected(null)} onSubmit={submit}
            summary={<GoalReviewDetails goal={selected} />} />
        )
      )}
    </>
  )
}
