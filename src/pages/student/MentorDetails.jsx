import useApi from '../../hooks/useApi'
import assignmentService from '../../services/assignmentService'
import { queryKeys } from '../../query/queryClient'
import { PageHeader, StatusBadge } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { fmtDate } from '../../utils/format'

function AssignedPerson({ title, person, assignment }) {
  return (
    <section className="card">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {person ? (
        <div className="space-y-2 text-sm">
          <p className="text-base font-medium">{person.name || '—'}</p>
          {person.email && <a className="link" href={`mailto:${person.email}`}>{person.email}</a>}
          <dl className="grid gap-2 border-t border-line pt-3 sm:grid-cols-2">
            <div><dt className="text-xs text-muted">Assignment date</dt><dd>{fmtDate(assignment?.createdAt || assignment?.assignedAt)}</dd></div>
            <div><dt className="text-xs text-muted">Status</dt><dd><StatusBadge status={assignment?.status || 'active'} /></dd></div>
          </dl>
        </div>
      ) : <p className="text-sm text-muted">No assignment found.</p>}
    </section>
  )
}

export default function MentorDetails() {
  const query = useApi(queryKeys.assignments.mine, () => assignmentService.mine())
  return (
    <>
      <PageHeader title="My Mentor Details" subtitle="Your assigned mentor and super mentor" />
      <Async query={query}>{(data) => (
        <div className="grid gap-4 md:grid-cols-2">
          <AssignedPerson title="Assigned Mentor" person={data?.mentor} assignment={data?.studentMentorAssignment || data?.mentorAssignment} />
          <AssignedPerson title="Assigned Super Mentor" person={data?.superMentor} assignment={data?.mentorSuperMentorAssignment || data?.superMentorAssignment} />
        </div>
      )}</Async>
    </>
  )
}
