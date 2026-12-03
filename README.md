# GoalTrack Frontend

## Chalane ka tareeka (Node 20.19+ ya 22.12+)
```
npm install
cp .env.example .env     # API URL aur Google Client ID bharein
npm run dev              # http://localhost:5173
```

## Google setup
Google Cloud Console > Credentials > OAuth Client ID (Web application).
Authorized JavaScript origins mein `http://localhost:5173` aur production URL daalein.

## Backend zaroorat
- Endpoints `API_CONTRACT.md` mein hain (yeh assumed contract hai, apne backend se match karein).
- CORS: exact frontend origin + `credentials: true`.
- JWT HttpOnly cookie. Alag domains par `SameSite=None; Secure` aur CSRF protection (Origin check / CSRF token).
- Har API par role aur ownership check backend kare. Frontend guards sirf UX hain.
- Google ID token verify karein (audience, `email_verified`, `hd`/domain).

## Structure
`src/config` constants aur menu · `src/services` Axios API files · `src/context` auth, toast, confirm ·
`src/hooks` · `src/components` (ui, layout, shared) · `src/pages` (role-wise)

## Note
Search, filter aur pagination browser mein hote hain (poori list aati hai). Data bada ho to server-side pagination jodein.

## Complete API Endpoints List

The frontend builds request URLs from `VITE_API_BASE_URL` (`http://localhost:5000/api` in `.env.example`). Paths below include the configured `/api` prefix; the host can differ by environment. Dynamic path segments are shown as `{id}` or `{key}`. Query-string values do not create separate endpoints.

**Total unique API endpoints: 56**, counting each distinct HTTP method and path template once. Only active frontend calls are counted; commented legacy examples and endpoints documented in `API_CONTRACT.md` that are not called by the frontend are excluded.

All API requests use the Axios client in [`src/services/api.js`](src/services/api.js). No application API calls using `fetch`, `XMLHttpRequest`, or another HTTP client were found. The `fetch(request)` in [`public/service-worker.js`](public/service-worker.js) is limited to caching same-origin fingerprinted static assets, not an API endpoint.

### Authentication

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| POST | `/api/auth/google` | Sign in with a Google ID token | [`src/services/authService.js:9`](src/services/authService.js#L9) |
| GET | `/api/auth/me` | Fetch the current authenticated profile | [`src/services/authService.js:14`](src/services/authService.js#L14) |
| POST | `/api/auth/logout` | Log out and clear the session | [`src/services/authService.js:29`](src/services/authService.js#L29) |

### Users and settings

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| GET | `/api/people` | List people assigned to the current user; accepts filters | [`src/services/userService.js:35`](src/services/userService.js#L35) |
| GET | `/api/admin/users` | List/search users for admin workflows | [`src/services/userService.js:35`](src/services/userService.js#L35) |
| GET | `/api/people/{id}` | Fetch an assigned person's profile | [`src/services/userService.js:38`](src/services/userService.js#L38) |
| POST | `/api/admin/users` | Create a user | [`src/services/userService.js:40`](src/services/userService.js#L40) |
| PUT | `/api/admin/users/{id}` | Update a user | [`src/services/userService.js:42`](src/services/userService.js#L42) |
| PATCH | `/api/admin/users/{id}/role` | Change a user's role | [`src/services/userService.js:45`](src/services/userService.js#L45) |
| PATCH | `/api/admin/users/{id}/status` | Change a user's active status | [`src/services/userService.js:50`](src/services/userService.js#L50) |
| PATCH | `/api/users/me` | Update the current user's profile | [`src/services/userService.js:54`](src/services/userService.js#L54) |
| GET | `/api/admin/settings` | Fetch admin settings | [`src/services/userService.js:56`](src/services/userService.js#L56) |
| PUT | `/api/admin/settings/{key}` | Save a setting by key | [`src/services/userService.js:59`](src/services/userService.js#L59) |

### Dashboards and reports

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| GET | `/api/dashboard/admin` | Fetch admin dashboard counts and status summaries | [`src/services/dashboardService.js:7`](src/services/dashboardService.js#L7) |
| GET | `/api/reports/attendance` | Fetch monthly attendance summary for the admin dashboard | [`src/services/dashboardService.js:8`](src/services/dashboardService.js#L8) |
| GET | `/api/dashboard/super-mentor` | Fetch Super Mentor dashboard data | [`src/services/dashboardService.js:55`](src/services/dashboardService.js#L55) |
| GET | `/api/reports/goal-completion` | Fetch goal-completion report for a requested period | [`src/services/dashboardService.js:56`](src/services/dashboardService.js#L56) |
| GET | `/api/dashboard/student` | Fetch Mentee dashboard data | [`src/services/dashboardService.js:83`](src/services/dashboardService.js#L83) |
| GET | `/api/dashboard/mentor` | Fetch Mentor dashboard data | [`src/services/dashboardService.js:84`](src/services/dashboardService.js#L84) |
| GET | `/api/reports/student-ratings` | Fetch student-rating reports | [`src/services/reportService.js:10`](src/services/reportService.js#L10) |
| GET | `/api/reports/mentor-performance` | Fetch Mentor performance reports | [`src/services/reportService.js:12`](src/services/reportService.js#L12) |

### Attendance

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| GET | `/api/attendance` | Fetch attendance records, optionally filtered by date/user | [`src/services/attendanceService.js:4`](src/services/attendanceService.js#L4) |
| POST | `/api/attendance` | Create/mark attendance records | [`src/services/attendanceService.js:5`](src/services/attendanceService.js#L5) |

### Assignments

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| GET | `/api/assignments` | List assignments, optionally filtered by type | [`src/services/assignmentService.js:4`](src/services/assignmentService.js#L4) |
| GET | `/api/assignments/history` | Fetch assignment history | [`src/services/assignmentService.js:5`](src/services/assignmentService.js#L5) |
| GET | `/api/assignments/me` | Fetch the current user's assignment relationships | [`src/services/assignmentService.js:6`](src/services/assignmentService.js#L6) |
| POST | `/api/assignments/student-mentor` | Assign or reassign a Mentee to a Mentor | [`src/services/assignmentService.js:8`](src/services/assignmentService.js#L8) |
| POST | `/api/assignments/mentor-supermentor` | Assign or reassign a Mentor to a Super Mentor | [`src/services/assignmentService.js:10`](src/services/assignmentService.js#L10) |
| PUT | `/api/assignments/{id}` | Update/end an assignment | [`src/services/assignmentService.js:11`](src/services/assignmentService.js#L11) |

### Reflections

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| GET | `/api/reflections` | List reflections, optionally filtered | [`src/services/reflectionService.js:4`](src/services/reflectionService.js#L4) |
| POST | `/api/reflections` | Create a reflection | [`src/services/reflectionService.js:5`](src/services/reflectionService.js#L5) |
| PUT | `/api/reflections/{id}` | Update a reflection | [`src/services/reflectionService.js:6`](src/services/reflectionService.js#L6) |

### Ratings

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| GET | `/api/ratings` | List ratings, optionally filtered | [`src/services/ratingService.js:26`](src/services/ratingService.js#L26) |
| GET | `/api/mentor-ratings` | List Mentor-performance ratings | [`src/services/ratingService.js:29`](src/services/ratingService.js#L29) |
| POST | `/api/ratings` | Submit a rating | [`src/services/ratingService.js:31`](src/services/ratingService.js#L31) |
| POST | `/api/mentor-ratings` | Submit a Mentor-performance rating | [`src/services/ratingService.js:39`](src/services/ratingService.js#L39) |

### Leave requests

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| GET | `/api/leaves` | List leave requests, optionally filtered | [`src/services/leaveService.js:22`](src/services/leaveService.js#L22) |
| POST | `/api/leaves` | Apply for leave | [`src/services/leaveService.js:23`](src/services/leaveService.js#L23) |
| POST | `/api/leaves/{id}/cancel` | Cancel a leave request | [`src/services/leaveService.js:24`](src/services/leaveService.js#L24) |
| POST | `/api/leaves/{id}/mentor-review` | Submit a Mentor leave review | [`src/services/leaveService.js:25`](src/services/leaveService.js#L25) |
| POST | `/api/leaves/{id}/super-mentor-review` | Submit a final Super Mentor leave review | [`src/services/leaveService.js:26`](src/services/leaveService.js#L26) |

### Notifications

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| GET | `/api/notifications` | List current-user notifications | [`src/services/notificationService.js:4`](src/services/notificationService.js#L4) |
| PATCH | `/api/notifications/{id}/read` | Mark one notification as read | [`src/services/notificationService.js:5`](src/services/notificationService.js#L5) |
| PATCH | `/api/notifications/read-all` | Mark all notifications as read | [`src/services/notificationService.js:6`](src/services/notificationService.js#L6) |

### Goals

| HTTP Method | Complete API Path | Purpose | Frontend File Location |
|---|---|---|---|
| GET | `/api/goals` | List goals, optionally filtered | [`src/services/goalService.js:57`](src/services/goalService.js#L57) |
| GET | `/api/admin/goals` | Fetch the admin goal queue/list | [`src/services/goalService.js:58`](src/services/goalService.js#L58) |
| GET | `/api/goals/{id}` | Fetch a goal and its details | [`src/services/goalService.js:59`](src/services/goalService.js#L59) |
| POST | `/api/goals` | Create a goal | [`src/services/goalService.js:60`](src/services/goalService.js#L60) |
| PUT | `/api/goals/{id}` | Update a goal | [`src/services/goalService.js:61`](src/services/goalService.js#L61) |
| DELETE | `/api/goals/{id}` | Delete a goal | [`src/services/goalService.js:62`](src/services/goalService.js#L62) |
| POST | `/api/goals/{id}/submit` | Submit a goal for review | [`src/services/goalService.js:63`](src/services/goalService.js#L63) |
| POST | `/api/goals/{id}/start` | Start an approved goal | [`src/services/goalService.js:64`](src/services/goalService.js#L64) |
| POST | `/api/goals/{id}/complete` | Submit goal completion details | [`src/services/goalService.js:65`](src/services/goalService.js#L65) |
| POST | `/api/goals/{id}/mentor-review` | Submit a Mentor review | [`src/services/goalService.js:66`](src/services/goalService.js#L66) |
| POST | `/api/goals/{id}/super-mentor-review` | Submit a Super Mentor final review | [`src/services/goalService.js:67`](src/services/goalService.js#L67) |
| POST | `/api/admin/goals/{id}/review` | Submit an Admin goal review | [`src/services/goalService.js:69`](src/services/goalService.js#L69) |

### Duplicate API calls

Unique endpoint count is based on method plus path template; the following repeated calls do not increase that count.

| Duplicate endpoint | Repeated call locations | Details |
|---|---|---|
| GET `/api/reports/goal-completion` | [`src/services/dashboardService.js:56-58`](src/services/dashboardService.js#L56) | Called three times for daily, weekly, and monthly periods. |
| POST `/api/goals/{id}/super-mentor-review` | [`src/services/goalService.js:67-68`](src/services/goalService.js#L67) | Both `finalReview` and `superMentorReview` use the same endpoint. |

The following endpoints have one service definition but are reused by multiple UI call sites:

| Shared endpoint | UI call sites |
|---|---|
| GET `/api/admin/users` | [`src/pages/admin/Dashboard.jsx:24`](src/pages/admin/Dashboard.jsx#L24), [`src/pages/admin/Users.jsx:21`](src/pages/admin/Users.jsx#L21), [`src/pages/admin/Roles.jsx:17`](src/pages/admin/Roles.jsx#L17), [`src/pages/admin/Assignment.jsx:91-99`](src/pages/admin/Assignment.jsx#L91), [`src/pages/admin/Attendance.jsx:48`](src/pages/admin/Attendance.jsx#L48) |
| GET `/api/people` | [`src/pages/common/PeopleList.jsx:13`](src/pages/common/PeopleList.jsx#L13), [`src/pages/supermentor/RateMentor.jsx:15`](src/pages/supermentor/RateMentor.jsx#L15) |
| GET `/api/attendance` | [`src/pages/student/Attendance.jsx:14`](src/pages/student/Attendance.jsx#L14) (Mentee, Mentor, and Super Mentor history), [`src/pages/admin/Attendance.jsx:55`](src/pages/admin/Attendance.jsx#L55) |
| GET `/api/assignments/me` | [`src/pages/student/Dashboard.jsx:25`](src/pages/student/Dashboard.jsx#L25), [`src/pages/student/MentorDetails.jsx:27`](src/pages/student/MentorDetails.jsx#L27) |
| POST `/api/assignments/student-mentor` | [`src/pages/admin/Assignment.jsx:136`](src/pages/admin/Assignment.jsx#L136), [`src/pages/admin/Assignment.jsx:163`](src/pages/admin/Assignment.jsx#L163) |
| POST `/api/assignments/mentor-supermentor` | [`src/pages/admin/Assignment.jsx:138`](src/pages/admin/Assignment.jsx#L138), [`src/pages/admin/Assignment.jsx:164`](src/pages/admin/Assignment.jsx#L164) |
| GET `/api/goals` | [`src/pages/common/GoalReview.jsx:28`](src/pages/common/GoalReview.jsx#L28), [`src/pages/admin/AllGoals.jsx:12`](src/pages/admin/AllGoals.jsx#L12), [`src/pages/mentor/CompletedReview.jsx:14`](src/pages/mentor/CompletedReview.jsx#L14), [`src/pages/student/Dashboard.jsx:24`](src/pages/student/Dashboard.jsx#L24), [`src/pages/student/GoalHistory.jsx:12`](src/pages/student/GoalHistory.jsx#L12), [`src/pages/common/StudentProfile.jsx:21`](src/pages/common/StudentProfile.jsx#L21) |
| GET `/api/goals/{id}` | [`src/pages/student/GoalForm.jsx:51`](src/pages/student/GoalForm.jsx#L51), [`src/pages/student/GoalDetails.jsx:83`](src/pages/student/GoalDetails.jsx#L83), [`src/pages/common/GoalReview.jsx:83`](src/pages/common/GoalReview.jsx#L83) |
| POST `/api/goals/{id}/submit` | [`src/pages/student/GoalDetails.jsx:48`](src/pages/student/GoalDetails.jsx#L48), [`src/pages/student/GoalForm.jsx:64`](src/pages/student/GoalForm.jsx#L64) |
| GET `/api/reflections` | [`src/pages/student/Dashboard.jsx:26`](src/pages/student/Dashboard.jsx#L26), [`src/pages/student/Reflection.jsx:21`](src/pages/student/Reflection.jsx#L21), [`src/pages/mentor/Dashboard.jsx:17`](src/pages/mentor/Dashboard.jsx#L17), [`src/pages/mentor/Reflections.jsx:10`](src/pages/mentor/Reflections.jsx#L10), [`src/pages/common/StudentProfile.jsx:22`](src/pages/common/StudentProfile.jsx#L22) |
| GET `/api/ratings` | [`src/pages/common/StudentProfile.jsx:23`](src/pages/common/StudentProfile.jsx#L23), [`src/pages/mentor/Dashboard.jsx:18`](src/pages/mentor/Dashboard.jsx#L18), [`src/pages/mentor/Ratings.jsx:10`](src/pages/mentor/Ratings.jsx#L10), [`src/pages/student/Ratings.jsx:10`](src/pages/student/Ratings.jsx#L10) |
| GET `/api/reports/student-ratings` | [`src/pages/admin/Reports.jsx:8`](src/pages/admin/Reports.jsx#L8), [`src/pages/mentor/Dashboard.jsx:29`](src/pages/mentor/Dashboard.jsx#L29), [`src/pages/mentor/Performance.jsx:5`](src/pages/mentor/Performance.jsx#L5), [`src/pages/supermentor/Dashboard.jsx:30`](src/pages/supermentor/Dashboard.jsx#L30), [`src/pages/supermentor/StudentReports.jsx:10`](src/pages/supermentor/StudentReports.jsx#L10) |
| GET `/api/reports/mentor-performance` | [`src/pages/admin/Reports.jsx:9`](src/pages/admin/Reports.jsx#L9), [`src/pages/supermentor/Dashboard.jsx:31`](src/pages/supermentor/Dashboard.jsx#L31), [`src/App.jsx:128`](src/App.jsx#L128) |
| GET `/api/leaves` | [`src/pages/common/LeaveReview.jsx:16`](src/pages/common/LeaveReview.jsx#L16), [`src/pages/student/LeaveHistory.jsx:13`](src/pages/student/LeaveHistory.jsx#L13), [`src/pages/admin/AllLeaves.jsx:10`](src/pages/admin/AllLeaves.jsx#L10) |
| POST `/api/ratings` | [`src/pages/mentor/CompletedReview.jsx:29`](src/pages/mentor/CompletedReview.jsx#L29), [`src/pages/supermentor/StudentReports.jsx:16`](src/pages/supermentor/StudentReports.jsx#L16) (both use `RateModal`) |
