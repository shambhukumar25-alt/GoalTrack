import { QueryClient } from '@tanstack/react-query'

const emptyParams = () => ({})

export const queryKeys = {
  auth: {
    me: ['auth', 'me'],
  },
  dashboard: {
    root: ['dashboard'],
    role: (role) => ['dashboard', role],
  },
  reports: {
    root: ['reports'],
    students: (params) => ['reports', 'students', params || emptyParams()],
    mentors: (params) => ['reports', 'mentors', params || emptyParams()],
  },
  goals: {
    root: ['goals'],
    list: (params) => ['goals', 'list', params || emptyParams()],
    adminList: (params) => ['goals', 'admin-list', params || emptyParams()],
    detail: (id) => ['goals', 'detail', String(id)],
    createForm: ['goals', 'form', 'new'],
    review: (level, history) => ['goals', 'review', level, Boolean(history)],
  },
  assignments: {
    root: ['assignments'],
    list: (type) => ['assignments', 'list', type || 'all'],
    history: ['assignments', 'history'],
    mine: ['assignments', 'mine'],
    management: (type) => ['assignments', 'management', type],
  },
  users: {
    root: ['users'],
    list: (params) => ['users', 'list', params || emptyParams()],
    detail: (id) => ['users', 'detail', String(id)],
  },
  people: {
    root: ['people'],
    list: (params) => ['people', 'list', params || emptyParams()],
    detail: (id) => ['people', 'detail', String(id)],
  },
  attendance: {
    root: ['attendance'],
    list: (params) => ['attendance', 'list', params || emptyParams()],
    management: (date) => ['attendance', 'management', date],
  },
  leaves: {
    root: ['leaves'],
    list: (params) => ['leaves', 'list', params || emptyParams()],
  },
  ratings: {
    root: ['ratings'],
    list: (params) => ['ratings', 'list', params || emptyParams()],
    mentors: (params) => ['ratings', 'mentors', params || emptyParams()],
  },
  reflections: {
    root: ['reflections'],
    list: (params) => ['reflections', 'list', params || emptyParams()],
  },
  notifications: {
    root: ['notifications'],
    list: ['notifications', 'list'],
  },
  settings: {
    root: ['settings'],
  },
}

const policies = [
  [['auth'], { staleTime: 0, gcTime: 0, retry: false }],
  [['dashboard'], { staleTime: 60_000, gcTime: 30 * 60_000 }],
  [['reports'], { staleTime: 5 * 60_000, gcTime: 30 * 60_000 }],
  [['goals'], { staleTime: 60_000, gcTime: 30 * 60_000 }],
  [['assignments'], { staleTime: 5 * 60_000, gcTime: 30 * 60_000 }],
  [['users'], { staleTime: 5 * 60_000, gcTime: 30 * 60_000 }],
  [['people'], { staleTime: 5 * 60_000, gcTime: 30 * 60_000 }],
  [['attendance'], { staleTime: 60_000, gcTime: 30 * 60_000 }],
  [['leaves'], { staleTime: 60_000, gcTime: 30 * 60_000 }],
  [['ratings'], { staleTime: 5 * 60_000, gcTime: 30 * 60_000 }],
  [['reflections'], { staleTime: 60_000, gcTime: 30 * 60_000 }],
  [['notifications'], { staleTime: 30_000, gcTime: 5 * 60_000 }],
  [['settings'], { staleTime: 5 * 60_000, gcTime: 30 * 60_000 }],
]

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      gcTime: 30 * 60_000,
      retry: (failureCount, error) => failureCount < 1 && error.status >= 500,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: { retry: false, gcTime: 30 * 60_000 },
  },
})

for (const [queryKey, options] of policies) {
  queryClient.setQueryDefaults(queryKey, options)
}

const mutationInvalidations = [
  [/^\/(?:admin\/)?goals(?:\/|$)/, [queryKeys.goals.root, queryKeys.dashboard.root, queryKeys.reports.root]],
  [/^\/assignments(?:\/|$)/, [queryKeys.assignments.root, queryKeys.users.root, queryKeys.people.root, queryKeys.dashboard.root]],
  [/^\/(?:admin\/users|people|users\/me)(?:\/|$)/, [queryKeys.users.root, queryKeys.people.root, queryKeys.assignments.root, queryKeys.dashboard.root]],
  [/^\/attendance(?:\/|$)/, [queryKeys.attendance.root, queryKeys.dashboard.root, queryKeys.reports.root]],
  [/^\/leaves(?:\/|$)/, [queryKeys.leaves.root, queryKeys.dashboard.root]],
  [/^\/(?:ratings|mentor-ratings)(?:\/|$)/, [queryKeys.ratings.root, queryKeys.dashboard.root, queryKeys.reports.root]],
  [/^\/reflections(?:\/|$)/, [queryKeys.reflections.root, queryKeys.dashboard.root]],
  [/^\/notifications(?:\/|$)/, [queryKeys.notifications.root]],
  [/^\/admin\/settings(?:\/|$)/, [queryKeys.settings.root]],
]

export async function invalidateQueriesForMutation(url) {
  if (!url) return
  const path = new URL(url, 'http://goaltrack.local').pathname
  const targets = mutationInvalidations.find(([pattern]) => pattern.test(path))?.[1] || []
  await Promise.all(targets.map((queryKey) => queryClient.invalidateQueries({
    queryKey,
    refetchType: 'none',
  })))
}
