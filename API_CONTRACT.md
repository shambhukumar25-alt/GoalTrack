# API Contract

Base URL: `VITE_API_BASE_URL` (for example, `http://localhost:5000/api`). Authentication uses an HttpOnly cookie. The backend responds with `{ success, data, message, meta }`; the frontend API client unwraps `data`. Paginated endpoints return `{ items, meta }` inside `data`.

The frontend's service worker caches only fingerprinted static files under `/assets/` in a bounded 30-day Cache Storage cache. It never caches navigations or `/api/*` responses. Successful API GET results are reused in the in-memory TanStack Query cache with category-specific freshness periods; mutation responses invalidate affected query groups, and the query cache is cleared on logout. API data is not persisted to localStorage, IndexedDB, or the service-worker cache. Browser HTTP caching remains governed by backend response headers.

Backend roles are `student`, `mentor`, `superMentor`, and `admin`. The frontend may display the Super Mentor role as `super_mentor`. List and detail access is always scoped by the signed-in user's live assignments; admin operations remain under `/admin/*`.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/google` | Sign in with `{ idToken }` |
| GET | `/auth/me` | Current user |
| POST | `/auth/logout` | Clear the session |
| GET | `/people?role=student\|mentor` | Assigned people only; role options depend on caller |
| GET | `/people/:id` | Assigned student or mentor profile |
| GET | `/goals` | Scoped goal list; supports `status, studentId, ownerRole, category, priority, search, page, limit` |
| POST | `/goals` | Student, mentor, or Super Mentor creates an own draft. Super Mentor body fields: `title, description, category, targetDate, estimatedTime?, priority?, additionalNotes?`; owner role comes from the session, not the request |
| GET | `/goals?ownerRole=superMentor` | Super Mentor's own goals; status and review history are included |
| GET | `/goals/:id` | Goal with review history |
| PUT | `/goals/:id` | Owner edits own draft or rejected goal (`mentor_rejected` or `rejected`); backend must enforce ownership |
| DELETE | `/goals/:id` | Owner deletes own draft only; goals with review history cannot be deleted |
| POST | `/goals/:id/submit` | Student → mentor; mentor → assigned Super Mentor; Super Mentor → active admins. Resubmitted rejected goals must re-enter the appropriate owner-role approval stage |
| POST | `/goals/:id/start` | Owner starts an approved goal |
| POST | `/goals/:id/complete` | Owner submits completion fields `completionDescription`, `whatILearned`, optional `supportingLink` and `attachment` |
| POST | `/goals/:id/mentor-review` | Mentor review: `approve`, `reject`, `request_changes`, `verify_completion`, `reject_completion` |
| POST | `/goals/:id/super-mentor-review` | Super Mentor final approval for student goals and approval/completion verification for mentor-owned goals |
| GET | `/admin/goals?ownerRole=superMentor` | Admin queue/list for Super Mentor-owned goals; frontend filters `pending_admin_approval` and `completionVerification=pending` |
| POST | `/admin/goals/:id/review` | Admin review body `{ action, comment? }`; actions: `approve`, `reject`, `request_changes`, `verify_completion`, `reject_completion`. Reject, request-changes, and reject-completion require a non-empty comment |
| POST / GET | `/reflections` | Create/list scoped reflections |
| GET / PUT | `/reflections/:id` | Read/update a reflection |
| POST | `/reflections/:id/mentor-feedback` | Mentor feedback |
| POST | `/reflections/:id/super-mentor-feedback` | Super Mentor feedback |
| POST / GET | `/ratings` | Student self-ratings and assigned mentor/Super Mentor ratings |
| POST / GET | `/mentor-ratings` | Super Mentor rates assigned mentors across six criteria; mentors and Super Mentors can view scoped ratings |
| POST | `/leaves` | Apply with `leaveType,startDate,endDate,reason,additionalDetails`; optional multipart `document` |
| GET | `/leaves` | Scoped list; supports `status, leaveType, studentId, from, to` |
| GET | `/leaves/:id` | Scoped leave details and review history |
| POST | `/leaves/:id/mentor-review` | Mentor `approve` or `reject` |
| POST | `/leaves/:id/super-mentor-review` | Super Mentor final `approve` or `reject` |
| POST | `/leaves/:id/cancel` | Student cancels an eligible request |
| POST / GET | `/attendance` | Record or view attendance |
| GET | `/assignments?type=student_mentor\|mentor_supermentor` | Active, role-scoped assignments filtered by relationship type |
| GET | `/assignments/history` | Visible assignment history |
| GET | `/assignments/me` | Current mentor/Super Mentor relationship |
| POST | `/assignments/student-mentor` | Admin assigns student to mentor; `{ studentId, mentorId, replace }` |
| POST | `/assignments/mentor-supermentor` | Admin assigns mentor to Super Mentor; `{ mentorId, superMentorId, replace }` |
| PUT | `/assignments/:id` | Admin ends/corrects an assignment; historical records are retained |
| GET | `/notifications` | Current user's notifications |
| PATCH | `/notifications/:id/read` | Mark notification read |
| PATCH | `/notifications/read-all` | Mark all notifications read |
| GET | `/dashboard/{student\|mentor\|super-mentor\|admin}` | Role-specific dashboard |
| GET | `/reports/:type` | Scoped report; supports `period, from, to, studentId, mentorId` |
| GET | `/files/:filename` | Authenticated, scope-checked download |

Admin-only endpoints include user management, dashboard, goals, leaves, reports, settings, and audit logs under `/admin/*`. The admin authorization guard is intentional; mentor/Super Mentor screens use `/people` and scoped reports instead.

Goal review bodies accept `comment` or `comments`; `reason` is also accepted for request-changes and rejection flows. Leave reviews accept `comment` or `comments`; rejection requires a reason/comment. Student goal completion is verified by the assigned mentor, mentor-owned goal completion by the assigned Super Mentor, and Super Mentor-owned goal completion by an admin.

Super Mentor-owned goal flow: create → `draft`; submit → `pending_admin_approval`; admin approval → `approved`; owner starts → `in_progress`; completion submission → `completionVerification=pending`; admin verifies or rejects completion. Admin detail reads use `GET /goals/:id`, while queue and review operations stay under `/admin/*`.

## Workflow statuses

- Goals: `draft`, `pending_mentor_approval`, `mentor_approved`, `mentor_rejected`, `pending_super_mentor_approval`, `pending_admin_approval`, `approved`, `rejected`, `in_progress`, `completed`.
- Completion verification: `none`, `pending`, `verified`, `rejected`.
- Leaves: `pending_mentor_approval`, `mentor_approved`, `mentor_rejected`, `pending_super_mentor_approval`, `approved`, `rejected`, `cancelled`.
- Attendance: `present`, `absent`, `holiday`, `pending_leave`, `approved_leave`.
- Assignments: `active`, `ended`; reassignment ends the previous record and preserves it as history.
