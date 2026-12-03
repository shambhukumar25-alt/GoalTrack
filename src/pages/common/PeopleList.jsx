import { Link } from 'react-router-dom'
import useApi from '../../hooks/useApi'
import userService from '../../services/userService'
import { queryKeys } from '../../query/queryClient'
import DataTable from '../../components/ui/DataTable'
import { PageHeader, StatusBadge } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList, idOf } from '../../utils/format'
import GoalReview from './GoalReview'

/** The backend returns only people assigned to the logged-in user. */
export default function PeopleList({ title, role, profileBase, showMentor, reviewLevel }) {
  const params = { role, assignedToMe: true }
  const query = useApi(queryKeys.people.list(params), () => userService.list(params))
  return (
    <>
      <PageHeader title={title} />
      <Async query={query}>{(d) => (
        <DataTable rows={asList(d)} columns={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          ...(showMentor ? [{ key: 'mentor', label: 'Mentor', value: (u) => u.mentor?.name }] : []),
          { key: 'campus', label: 'Campus' },
          { key: 'status', label: 'Status', value: (u) => u.status || (u.isActive === false ? 'inactive' : 'active'), render: (u) => <StatusBadge status={u.status || (u.isActive === false ? 'inactive' : 'active')} /> },
          ...(profileBase ? [{ key: 'actions', label: '', render: (u) => <Link className="link" to={`${profileBase}/${idOf(u)}`}>Profile</Link> }] : []),
        ]} />
      )}</Async>
      {reviewLevel && <GoalReview level={reviewLevel} embedded />}
    </>
  )
}
