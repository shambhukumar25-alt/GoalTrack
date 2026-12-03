import useApi from '../../hooks/useApi'
import ratingService from '../../services/ratingService'
import { queryKeys } from '../../query/queryClient'
import RatingTable from '../../components/shared/RatingTable'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList } from '../../utils/format'

export default function Ratings() {
  const query = useApi(queryKeys.ratings.list(), () => ratingService.list())
  return (
    <>
      <PageHeader title="Rating History" subtitle="Ratings for your mentees" />
      <Async query={query}>{(d) => <RatingTable showUser ratings={asList(d)} />}</Async>
    </>
  )
}
