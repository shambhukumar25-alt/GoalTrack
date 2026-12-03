import useApi from '../../hooks/useApi'
import reflectionService from '../../services/reflectionService'
import { queryKeys } from '../../query/queryClient'
import ReflectionList from '../../components/shared/ReflectionList'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList } from '../../utils/format'

export default function Reflections() {
  const query = useApi(queryKeys.reflections.list(), () => reflectionService.list())
  return (
    <>
      <PageHeader title="Mentee Reflections" subtitle="Reflections from your assigned mentees" />
      <Async query={query}>{(data) => <ReflectionList reflections={asList(data)} />}</Async>
    </>
  )
}
