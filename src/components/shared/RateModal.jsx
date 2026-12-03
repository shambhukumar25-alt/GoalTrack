import Modal from '../ui/Modal'
import Form from '../ui/Form'
import useAction from '../../hooks/useAction'
import ratingService from '../../services/ratingService'

export default function RateModal({ title, userId, ratingType = 'super_mentor', onClose, onDone }) {
  const { run, busy } = useAction()
  const mentorRating = ratingType === 'mentor-performance'
  const fields = mentorRating
    ? [
      { name: 'monitoringConsistency', label: 'Monitoring consistency', type: 'rating', required: true },
      { name: 'goalReviewConsistency', label: 'Goal review consistency', type: 'rating', required: true },
      { name: 'feedbackQuality', label: 'Feedback quality', type: 'rating', required: true },
      { name: 'studentProgressMonitoring', label: 'Mentee progress monitoring', type: 'rating', required: true },
      { name: 'timelyApprovals', label: 'Timely approvals', type: 'rating', required: true },
      { name: 'studentSupport', label: 'Mentee support', type: 'rating', required: true },
      { name: 'feedback', label: 'Feedback', type: 'textarea' },
    ]
    : [
      { name: 'score', label: 'Rating (1–5)', type: 'rating', required: true, full: true },
      { name: 'comment', label: 'Feedback', type: 'textarea' },
    ]
  const save = async (values) => {
    const saveRating = mentorRating
      ? () => ratingService.rateMentor({ mentorId: userId, ...values })
      : () => ratingService.rate({ userId, ratingType, ...values })
    if (await run(saveRating, 'Rating saved')) { onDone?.(); onClose() }
  }
  return (
    <Modal title={title} onClose={onClose}>
      <Form busy={busy} onSubmit={save} fields={fields} />
    </Modal>
  )
}
