import Modal from '../ui/Modal'
import Form from '../ui/Form'

/** Approve / reject / request changes */
export default function ReviewModal({ title, summary, allowChanges, completion, busy, onClose, onSubmit }) {
  const actions = completion
    ? [
      { label: 'Reject Completion', value: 'reject_completion', className: 'btn-danger' },
      { label: 'Verify Completion', value: 'verify_completion' },
    ]
    : [
      { label: 'Reject', value: 'reject', className: 'btn-danger' },
      ...(allowChanges ? [{ label: 'Request Changes', value: 'request_changes', className: 'btn-ghost' }] : []),
      { label: 'Approve', value: 'approve' },
    ]
  return (
    <Modal title={title} onClose={onClose}>
      {summary && <div className="mb-4 max-h-[45vh] overflow-y-auto pr-1">{summary}</div>}
      <div className="border-t border-line pt-4">
        <Form busy={busy} actions={actions}
          fields={[{ name: 'comment', label: 'Comment (required for rejection or change requests)', type: 'textarea' }]}
          onSubmit={({ comment }, action) => onSubmit({ action, comment: comment.trim() })} />
      </div>
    </Modal>
  )
}
