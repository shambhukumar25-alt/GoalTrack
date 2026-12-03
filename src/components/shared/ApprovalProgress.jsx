import { Check, X } from 'lucide-react'

/** Submitted → Mentor → Super Mentor */
export default function ApprovalProgress({ status, mentorReview, finalReview }) {
  const decided = (review, bad) => (review?.action === 'approve' ? 'done' : bad || review?.action === 'reject' ? 'failed' : 'waiting')
  const submitted = status !== 'draft' && status !== 'cancelled'
  const mentorPassed = ['mentor_approved', 'pending_super_mentor_approval', 'approved', 'in_progress', 'completed'].includes(status)
  const finalPassed = ['approved', 'in_progress', 'completed'].includes(status)
  const steps = [
    ['Submitted', submitted ? 'done' : 'waiting'],
    ['Mentor', mentorPassed ? 'done' : decided(mentorReview, status === 'mentor_rejected')],
    ['Super Mentor', finalPassed ? 'done' : decided(finalReview, status === 'rejected')],
  ]
  const style = { done: 'border-emerald-500 bg-emerald-500/20', failed: 'border-red-500 bg-red-500/20', waiting: 'border-line' }
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {steps.map(([label, state], i) => (
        <li key={label} className="flex items-center gap-2">
          <span className={`flex h-7 w-7 items-center justify-center rounded-full border ${style[state]}`}>
            {state === 'done' ? <Check size={14} /> : state === 'failed' ? <X size={14} /> : i + 1}
          </span>
          {label}
          {i < 2 && <span className="h-px w-6 bg-line" />}
        </li>
      ))}
    </ol>
  )
}
