import useApi from '../../hooks/useApi'
import leaveService from '../../services/leaveService'
import { queryKeys } from '../../query/queryClient'
import LeaveTable from '../../components/shared/LeaveTable'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList } from '../../utils/format'

export default function AllLeaves() {
  const query = useApi(queryKeys.leaves.list(), () => leaveService.list())
  return (
    <>
      <PageHeader title="All Leave Records" />
      <Async query={query}>{(d) => <LeaveTable showStudent exportName="all-leaves" leaves={asList(d)} />}</Async>
    </>
  )
}
