export const ROLES = { STUDENT: 'student', MENTOR: 'mentor', SUPER_MENTOR: 'super_mentor', ADMIN: 'admin' }

export const ROLE_LABELS = { student: 'Mentee', mentor: 'Mentor', super_mentor: 'Super Mentor', superMentor: 'Super Mentor', admin: 'Admin' }
export const ROLE_OPTIONS = [['student', 'Mentee'], ['mentor', 'Mentor'], ['superMentor', 'Super Mentor'], ['admin', 'Admin']]

// export const ROLE_HOME = { student: '/student', mentor: '/mentor', super_mentor: '/super-mentor', admin: '/admin' }
export const ROLE_HOME = {
  student: '/student',
  mentor: '/mentor',
  superMentor: '/super-mentor',
  admin: '/admin'
}
export const GOAL_STATUS = {
  draft: 'Draft',
  pending_mentor_approval: 'Pending Mentor Approval',
  mentor_approved: 'Mentor Approved',
  mentor_rejected: 'Mentor Rejected',
  pending_super_mentor_approval: 'Pending Super Mentor Approval',
  pending_admin_approval: 'Pending Admin Approval',
  approved: 'Approved',
  rejected: 'Rejected',
  in_progress: 'In Progress',
  completed: 'Completed',
}

export const EDITABLE_GOAL_STATUSES = ['draft', 'mentor_rejected', 'rejected']

export const LEAVE_STATUS = {
  pending_mentor_approval: 'Pending Mentor',
  mentor_approved: 'Mentor Approved',
  mentor_rejected: 'Mentor Rejected',
  pending_super_mentor_approval: 'Pending Super Mentor',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
}

export const LEAVE_TYPES = [
  ['home', 'Home Leave'], ['health', 'Health Leave'], ['kitchen', 'Kitchen Leave'],
  ['casual', 'Casual Leave'], ['personal', 'Personal Leave'], ['emergency', 'Emergency Leave'], ['other', 'Other Leave'],
]
export const GOAL_CATEGORIES = ['Programming', 'English', 'Academics', 'Soft Skills', 'Project', 'Personal Growth', 'Other']
export const PRIORITIES = ['low', 'medium', 'high']
export const ATTENDANCE_STATUS = { present: 'Present', absent: 'Absent', leave: 'On Leave', half_day: 'Half Day' }
