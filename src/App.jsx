import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import { ProtectedRoute, RoleRoute } from './components/layout/Guards'
import { Loading } from './components/ui/States'
import Login from './pages/auth/Login'
import { Unauthorized, NotFound } from './pages/common/Fallbacks'
import { useAuth } from './context/AuthContext'
import { ROLE_HOME } from './config/constants'

const page = (loader) => lazy(loader)
const AttendanceHistory = page(() => import('./pages/student/Attendance'))
const S = {
  Dashboard: page(() => import('./pages/student/Dashboard')),
  MentorDetails: page(() => import('./pages/student/MentorDetails')),
  GoalForm: page(() => import('./pages/student/GoalForm')),
  GoalHistory: page(() => import('./pages/student/GoalHistory')),
  GoalDetails: page(() => import('./pages/student/GoalDetails')),
  Reflection: page(() => import('./pages/student/Reflection')),
  Ratings: page(() => import('./pages/student/Ratings')),
  LeaveForm: page(() => import('./pages/student/LeaveForm')),
  LeaveHistory: page(() => import('./pages/student/LeaveHistory')),
  Attendance: AttendanceHistory,
}
const M = {
  Dashboard: page(() => import('./pages/mentor/Dashboard')),
  Attendance: AttendanceHistory,
  Profile: page(() => import('./pages/student/Profile')),
  MyGoals: page(() => import('./pages/student/GoalHistory')),
  MyGoalForm: page(() => import('./pages/student/GoalForm')),
  MyGoalDetails: page(() => import('./pages/student/GoalDetails')),
  CompletedReview: page(() => import('./pages/mentor/CompletedReview')),
  Performance: page(() => import('./pages/mentor/Performance')),
  Reflections: page(() => import('./pages/mentor/Reflections')),
}
const SM = {
  Dashboard: page(() => import('./pages/supermentor/Dashboard')),
  Attendance: AttendanceHistory,
  Profile: page(() => import('./pages/student/Profile')),
  MyGoals: page(() => import('./pages/student/GoalHistory')),
  MyGoalForm: page(() => import('./pages/student/GoalForm')),
  MyGoalDetails: page(() => import('./pages/student/GoalDetails')),
  StudentReports: page(() => import('./pages/supermentor/StudentReports')),
  RateMentor: page(() => import('./pages/supermentor/RateMentor')),
}
const A = {
  Dashboard: page(() => import('./pages/admin/Dashboard')),
  Users: page(() => import('./pages/admin/Users')),
  CreateUser: page(() => import('./pages/admin/CreateUser')),
  Roles: page(() => import('./pages/admin/Roles')),
  Assignment: page(() => import('./pages/admin/Assignment')),
  AllGoals: page(() => import('./pages/admin/AllGoals')),
  AllLeaves: page(() => import('./pages/admin/AllLeaves')),
  Attendance: page(() => import('./pages/admin/Attendance')),
  Reports: page(() => import('./pages/admin/Reports')),
  Settings: page(() => import('./pages/admin/Settings')),
  CachePerformance: page(() => import('./pages/admin/CachePerformance')),
}
const GoalReview = page(() => import('./pages/common/GoalReview'))
const LeaveReview = page(() => import('./pages/common/LeaveReview'))
const StudentProfile = page(() => import('./pages/common/StudentProfile'))
const PeopleList = page(() => import('./pages/common/PeopleList'))
const ReportView = page(() => import('./components/shared/ReportView'))
const MentorRatings = page(() => import('./pages/mentor/Ratings'))

function Home() {
  const { user } = useAuth()
  return <Navigate to={ROLE_HOME[user.role]} replace />
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route element={<AppLayout />}>
            <Route path="/student" element={<RoleRoute role="student" />}>
              <Route index element={<S.Dashboard />} />
              <Route path="mentor" element={<S.MentorDetails />} />
              <Route path="goals" element={<S.GoalHistory />} />
              <Route path="goals/new" element={<S.GoalForm />} />
              <Route path="goals/:id" element={<S.GoalDetails />} />
              <Route path="goals/:id/edit" element={<S.GoalForm />} />
              <Route path="reflection" element={<S.Reflection />} />
              <Route path="ratings" element={<S.Ratings />} />
              <Route path="leave/new" element={<S.LeaveForm />} />
              <Route path="leaves" element={<S.LeaveHistory />} />
              <Route path="attendance" element={<S.Attendance />} />
            </Route>

            <Route path="/mentor" element={<RoleRoute role="mentor" />}>
              <Route index element={<M.Dashboard />} />
              <Route path="profile" element={<M.Profile />} />
              <Route path="attendance" element={<M.Attendance />} />
              <Route path="my-goals" element={<M.MyGoals basePath="/mentor/my-goals" ownerRole="mentor" />} />
              <Route path="my-goals/new" element={<M.MyGoalForm basePath="/mentor/my-goals" />} />
              <Route path="my-goals/:id" element={<M.MyGoalDetails basePath="/mentor/my-goals" />} />
              <Route path="my-goals/:id/edit" element={<M.MyGoalForm basePath="/mentor/my-goals" />} />
              <Route path="students" element={<PeopleList title="Assigned Mentees" role="student" profileBase="/mentor/students" reviewLevel="mentor" />} />
              <Route path="students/:id" element={<StudentProfile />} />
              <Route path="goals" element={<GoalReview level="mentor" />} />
              <Route path="goals/history" element={<GoalReview level="mentor" history />} />
              <Route path="completed" element={<M.CompletedReview />} />
              <Route path="leaves" element={<LeaveReview level="mentor" />} />
              <Route path="performance" element={<M.Performance />} />
              <Route path="reflections" element={<M.Reflections />} />
              <Route path="ratings" element={<MentorRatings />} />
            </Route>

            <Route path="/super-mentor" element={<RoleRoute role="superMentor" />}>
              <Route index element={<SM.Dashboard />} />
              <Route path="profile" element={<SM.Profile />} />
              <Route path="attendance" element={<SM.Attendance />} />
              <Route path="my-goals" element={<SM.MyGoals basePath="/super-mentor/my-goals" ownerRole="superMentor" />} />
              <Route path="my-goals/new" element={<SM.MyGoalForm basePath="/super-mentor/my-goals" />} />
              <Route path="my-goals/:id" element={<SM.MyGoalDetails basePath="/super-mentor/my-goals" />} />
              <Route path="my-goals/:id/edit" element={<SM.MyGoalForm basePath="/super-mentor/my-goals" />} />
              <Route path="mentors" element={<PeopleList title="Assigned Mentors" role="mentor" reviewLevel="final" />} />
              <Route path="students" element={<PeopleList title="Mentees Under Mentors" role="student" profileBase="/super-mentor/students" showMentor reviewLevel="final" />} />
              <Route path="students/:id" element={<StudentProfile />} />
              <Route path="goals" element={<GoalReview level="final" />} />
              <Route path="goals/history" element={<GoalReview level="final" history />} />
              <Route path="leaves" element={<LeaveReview level="final" />} />
              <Route path="reports/students" element={<SM.StudentReports />} />
              <Route path="reports/mentors" element={<ReportView type="mentors" title="Mentor Performance Reports" />} />
              <Route path="rate-mentor" element={<SM.RateMentor />} />
            </Route>

            <Route path="/admin" element={<RoleRoute role="admin" />}>
              <Route index element={<A.Dashboard />} />
              <Route path="goals/review" element={<GoalReview level="admin" />} />
              <Route path="users" element={<A.Users />} />
              <Route path="users/new" element={<A.CreateUser />} />
              <Route path="roles" element={<A.Roles />} />
              <Route path="assign/student" element={<A.Assignment type="student" />} />
              <Route path="assign/mentor" element={<A.Assignment type="mentor" />} />
              <Route path="assignments" element={<A.Assignment type="all" />} />
              <Route path="goals" element={<A.AllGoals />} />
              <Route path="leaves" element={<A.AllLeaves />} />
              <Route path="attendance" element={<A.Attendance />} />
              <Route path="reports" element={<A.Reports />} />
              <Route path="settings" element={<A.Settings />} />
              <Route path="cache-performance" element={<A.CachePerformance />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
