import { Check, Clock, X } from 'lucide-react'
import { fmtDate } from '../../utils/format'

const terminal = ['rejected', 'mentor_rejected']

export default function GoalTimeline({ goal }) {
  const ownerRole = goal.ownerRole || 'student'
  const status = goal.status
  const mentorReview = goal.mentorReview
  const finalReview = goal.finalReview
  const finalReviewer = ownerRole === 'superMentor' ? 'Admin' : 'Super Mentor'
  const completionReviewer = ownerRole === 'student' ? 'Mentor' : finalReviewer
  const completionVerification = goal.completionVerification
  const submitted = !['draft', 'cancelled'].includes(status)
  const mentorDone = Boolean(mentorReview) || [
    'mentor_approved', 'pending_super_mentor_approval', 'approved', 'in_progress', 'completed', 'mentor_rejected',
  ].includes(status)
  const finalDone = Boolean(finalReview) || ['approved', 'in_progress', 'completed', 'rejected'].includes(status)
  const approved = ['approved', 'in_progress', 'completed'].includes(status)
  const completed = ['pending', 'verified', 'rejected'].includes(completionVerification)
  const verified = completionVerification === 'verified'
  const steps = [
    { title: `${ownerRole === 'student' ? 'Mentee' : ownerRole === 'mentor' ? 'Mentor' : 'Super Mentor'} submission`, done: submitted, date: goal.submittedAt || goal.createdAt },
    ...(ownerRole === 'student' ? [
      { title: 'Mentor review', done: mentorDone, failed: terminal.includes(status), date: mentorReview?.reviewedAt || mentorReview?.createdAt, comment: mentorReview?.comment },
    ] : []),
    { title: `${finalReviewer} review`, done: finalDone, failed: status === 'rejected', date: finalReview?.reviewedAt || finalReview?.createdAt, comment: finalReview?.comment },
    { title: 'Final approval', done: approved, failed: status === 'rejected', date: approved ? finalReview?.reviewedAt || finalReview?.createdAt : null },
    { title: `${ownerRole === 'student' ? 'Mentee' : ownerRole === 'mentor' ? 'Mentor' : 'Super Mentor'} completion submission`, done: completed, date: goal.completionSubmittedAt, comment: goal.completionDescription },
    { title: `${completionReviewer} completion verification`, done: verified, failed: completionVerification === 'rejected', date: goal.completionDate, comment: goal.completionVerificationComment },
  ]

  return (
    <ol className="space-y-3">
      {steps.map((step) => {
        const state = step.failed ? 'failed' : step.done ? 'done' : 'waiting'
        return (
          <li key={step.title} className="flex gap-3">
            <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
              state === 'done' ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                : state === 'failed' ? 'border-red-500 bg-red-500/20 text-red-300'
                  : 'border-line text-muted'
            }`}>
              {state === 'done' ? <Check size={14} /> : state === 'failed' ? <X size={14} /> : <Clock size={14} />}
            </span>
            <div className="min-w-0 flex-1 border-b border-line pb-3 last:border-0">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="font-medium">{step.title}</span>
                <span className="text-xs text-muted">{step.date ? fmtDate(step.date) : state === 'waiting' ? 'Pending' : ''}</span>
              </div>
              {step.comment && <p className="mt-1 whitespace-pre-wrap text-sm text-muted">{step.comment}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
