import { useQuery } from '@tanstack/react-query'

export default function useApi(queryKey, queryFn, options = {}) {
  const query = useQuery({ queryKey, queryFn, ...options })
  return {
    data: query.data ?? null,
    loading: query.isLoading,
    error: query.error,
    isStale: query.isStale,
    reload: query.refetch,
  }
}
