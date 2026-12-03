import { Link } from 'react-router-dom'
import useApi from '../../hooks/useApi'
import goalService from '../../services/goalService'
import { queryKeys } from '../../query/queryClient'
import GoalTable from '../../components/shared/GoalTable'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList, idOf } from '../../utils/format'

export default function GoalHistory({ basePath = '/student/goals', ownerRole }) {
  const params = ownerRole ? { ownerRole } : undefined
  const query = useApi(queryKeys.goals.list(params), () => goalService.list(params))
  const title = ownerRole && ownerRole !== 'student' ? 'My Goals' : 'Goal History'
  return (
    <>
      <PageHeader title={title}><Link className="btn-primary" to={`${basePath}/new`}>+ New Goal</Link></PageHeader>
      <Async query={query}>{(d) => (
        <GoalTable goals={asList(d)} exportName="my-goals" actions={(g) => <Link className="link" to={`${basePath}/${idOf(g)}`}>View</Link>} />
      )}</Async>
    </>
  )
}
