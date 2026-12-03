import { useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import { useConfirm } from '../../context/ConfirmContext'
import userService from '../../services/userService'
import assignmentService from '../../services/assignmentService'
import { queryKeys } from '../../query/queryClient'
import DataTable from '../../components/ui/DataTable'
import { PageHeader, StatusBadge } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList, fmtDate, idOf } from '../../utils/format'

const CONFIG = {
  student: {
    title: 'Mentee Assignment',
    subtitle: 'Assign one or more mentees to a mentor',
    fromRole: 'student',
    toRole: 'mentor',
    fromLabel: 'Mentee',
    toLabel: 'Mentor',
    kind: 'student',
  },
  mentor: {
    title: 'Mentor Assignment',
    subtitle: 'Assign mentors to a super mentor',
    fromRole: 'mentor',
    toRole: 'superMentor',
    fromLabel: 'Mentor',
    toLabel: 'Super Mentor',
    kind: 'mentor',
  },
  all: {
    title: 'Assignment Management',
    subtitle: 'View, update, deactivate, and review assignment history',
    fromRole: 'student',
    toRole: 'mentor',
    fromLabel: 'Mentee',
    toLabel: 'Mentor',
    kind: 'all',
  },
}

const assignmentUsers = (assignment, kind) => {
  if (kind === 'mentor') {
    return {
      assignee: assignment.mentor || assignment.assignee,
      supervisor: assignment.superMentor || assignment.supervisor,
    }
  }
  return {
    assignee: assignment.student || assignment.assignee,
    supervisor: assignment.mentor || assignment.supervisor,
  }
}

const assignmentKind = (assignment) => (
  assignment.student || assignment.studentId || assignment.assignee?.role === 'student' ||
  assignment.type === 'student_mentor' || assignment.type === 'student-mentor'
    ? 'student'
    : 'mentor'
)

const isActive = (assignment) => assignment.status
  ? assignment.status === 'active'
  : assignment.isActive !== false

export default function Assignment({ type }) {
  const cfg = CONFIG[type] || CONFIG.all
  const queryClient = useQueryClient()
  const confirm = useConfirm()
  const { run, busy } = useAction()
  const [selectedIds, setSelectedIds] = useState([])
  const [targetId, setTargetId] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [changing, setChanging] = useState(null)
  const [changeTarget, setChangeTarget] = useState('')

  const query = useApi(queryKeys.assignments.management(cfg.kind), async () => {
    const assignmentTypes = cfg.kind === 'student'
      ? ['student_mentor']
      : cfg.kind === 'mentor'
        ? ['mentor_supermentor']
        : ['student_mentor', 'mentor_supermentor']
    const studentParams = { role: 'student', isActive: true }
    const mentorParams = { role: 'mentor', isActive: true }
    const superMentorParams = { role: 'superMentor', isActive: true }
    const [students, mentors, superMentors, assignments, history] = await Promise.all([
      queryClient.fetchQuery({
        queryKey: queryKeys.users.list(studentParams),
        queryFn: () => userService.list(studentParams),
      }),
      queryClient.fetchQuery({
        queryKey: queryKeys.users.list(mentorParams),
        queryFn: () => userService.list(mentorParams),
      }),
      queryClient.fetchQuery({
        queryKey: queryKeys.users.list(superMentorParams),
        queryFn: () => userService.list(superMentorParams),
      }),
      Promise.all(assignmentTypes.map((assignmentType) => queryClient.fetchQuery({
        queryKey: queryKeys.assignments.list(assignmentType),
        queryFn: () => assignmentService.list(assignmentType),
      }))),
      queryClient.fetchQuery({
        queryKey: queryKeys.assignments.history,
        queryFn: () => assignmentService.history(),
      }),
    ])
    return {
      students: asList(students),
      mentors: asList(mentors),
      superMentors: asList(superMentors),
      assignments: assignments.flatMap(asList),
      history: asList(history),
    }
  }, [cfg.kind])

  const sourceUsers = (data) => cfg.fromRole === 'student' ? data.students : data.mentors
  const targetUsers = (data) => cfg.toRole === 'mentor' ? data.mentors : data.superMentors
  const sourceLabel = (user) => `${user.name} (${user.email})`

  const visibleAssignments = useMemo(() => {
    if (!query.data) return []
    if (cfg.kind === 'all') return query.data.assignments
    return query.data.assignments.filter((item) => assignmentKind(item) === cfg.kind)
  }, [query.data, cfg.kind])

  const submit = async (event) => {
    event.preventDefault()
    if (!selectedIds.length || !targetId) return
    const assignedIds = []
    const submitAssignments = async () => {
      for (const assigneeId of selectedIds) {
        if (cfg.fromRole === 'student') {
          await assignmentService.assignStudentMentor(assigneeId, targetId)
        } else {
          await assignmentService.assignMentorSuperMentor(assigneeId, targetId)
        }
        assignedIds.push(assigneeId)
      }
    }
    if (await run(submitAssignments, 'Assignment(s) saved')) {
      setSelectedIds([])
      setTargetId('')
      query.reload()
    } else if (assignedIds.length) {
      setSelectedIds((ids) => ids.filter((id) => !assignedIds.includes(id)))
      query.reload()
    }
  }

  const deactivate = async (assignment) => {
    if (!(await confirm('Deactivate this assignment?'))) return
    if (await run(() => assignmentService.update(idOf(assignment), { status: 'ended' }), 'Assignment deactivated')) query.reload()
  }

  const saveChange = async (assignment) => {
    if (!changeTarget || !(await confirm(`Change the assigned ${cfg.toLabel.toLowerCase()}?`))) return
    const editor = assignmentKind(assignment)
    const assigneeId = idOf(editor === 'student' ? assignment.student || assignment.assignee : assignment.mentor || assignment.assignee)
    const change = editor === 'student'
      ? () => assignmentService.assignStudentMentor(assigneeId, changeTarget, true)
      : () => assignmentService.assignMentorSuperMentor(assigneeId, changeTarget, true)
    if (await run(change, 'Assignment updated')) {
      setChanging(null)
      setChangeTarget('')
      query.reload()
    }
  }

  const rowsFor = (data) => (showHistory ? data.history : visibleAssignments)
  const columns = [
    { key: 'assignee', label: cfg.kind === 'all' ? 'Mentee / Mentor' : cfg.fromLabel, value: (a) => assignmentUsers(a, cfg.kind === 'all' ? assignmentKind(a) : cfg.kind).assignee?.name },
    { key: 'assigneeEmail', label: 'Email', value: (a) => assignmentUsers(a, cfg.kind === 'all' ? assignmentKind(a) : cfg.kind).assignee?.email },
    { key: 'supervisor', label: cfg.kind === 'all' ? 'Mentor / Super Mentor' : cfg.toLabel, value: (a) => assignmentUsers(a, cfg.kind === 'all' ? assignmentKind(a) : cfg.kind).supervisor?.name },
    { key: 'createdAt', label: 'Assignment Date', value: (a) => fmtDate(a.createdAt || a.assignedAt) },
    { key: 'status', label: 'Status', value: (a) => a.status || (a.isActive === false ? 'inactive' : 'active'), render: (a) => <StatusBadge status={a.status || (a.isActive === false ? 'inactive' : 'active')} /> },
    ...(!showHistory ? [{
      key: 'actions',
      label: 'Actions',
      render: (a) => {
        const editor = cfg.kind === 'all' ? assignmentKind(a) : cfg.kind
        const current = assignmentUsers(a, editor)
        const newTargetOptions = editor === 'mentor' ? query.data?.superMentors : query.data?.mentors
        return (
          <div className="flex flex-wrap items-center gap-2">
            {changing === idOf(a) ? (
              <>
                <select className="input w-40" aria-label="New assignee" value={changeTarget} onChange={(e) => setChangeTarget(e.target.value)}>
                  <option value="">Select…</option>
                  {(newTargetOptions || []).map((u) => <option key={idOf(u)} value={idOf(u)}>{u.name}</option>)}
                </select>
                <button className="link" disabled={busy || !changeTarget} onClick={() => saveChange(a)}>Save</button>
                <button className="link" onClick={() => { setChanging(null); setChangeTarget('') }}>Cancel</button>
              </>
            ) : (
              <>
                {current.assignee && <button className="link" onClick={() => setChanging(idOf(a))}>Change</button>}
                {isActive(a) && <button className="cursor-pointer text-red-400 hover:underline" disabled={busy} onClick={() => deactivate(a)}>Deactivate</button>}
              </>
            )}
          </div>
        )
      },
    }] : []),
  ]

  return (
    <>
      <PageHeader title={cfg.title} subtitle={cfg.subtitle}>
        <button className={showHistory ? 'btn-ghost' : 'btn-primary'} onClick={() => setShowHistory(false)}>Current Assignments</button>
        <button className={showHistory ? 'btn-primary' : 'btn-ghost'} onClick={() => setShowHistory(true)}>Assignment History</button>
      </PageHeader>
      <Async query={query}>{(data) => {
        const from = sourceUsers(data)
        const to = targetUsers(data)
        const tableRows = rowsFor(data).filter((a) => {
          if (cfg.kind === 'all') return true
          return assignmentKind(a) === cfg.kind
        })
        return (
          <div className="space-y-4">
            {!showHistory && cfg.kind !== 'all' && (
              <form className="card space-y-4" onSubmit={submit}>
                <h2 className="font-semibold">{cfg.kind === 'mentor' ? 'Assign mentor(s) to a super mentor' : 'Assign mentee(s) to a mentor'}</h2>
                <label className="block text-sm">
                  <span className="mb-1 block">{cfg.fromLabel}s</span>
                  <select multiple required className="input min-h-36" value={selectedIds} onChange={(e) => setSelectedIds(Array.from(e.target.selectedOptions, (option) => option.value))}>
                    {from.map((user) => <option key={idOf(user)} value={idOf(user)}>{sourceLabel(user)}</option>)}
                  </select>
                  <span className="mt-1 block text-xs text-muted">Use Ctrl / Cmd to select multiple users.</span>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block">{cfg.toLabel}</span>
                  <select required className="input" value={targetId} onChange={(e) => setTargetId(e.target.value)}>
                    <option value="">Select {cfg.toLabel.toLowerCase()}…</option>
                    {to.map((user) => <option key={idOf(user)} value={idOf(user)}>{sourceLabel(user)}</option>)}
                  </select>
                </label>
                <div className="flex justify-end">
                  <button className="btn-primary" type="submit" disabled={busy || !selectedIds.length || !targetId}>Assign selected</button>
                </div>
              </form>
            )}
            <DataTable
              rows={tableRows}
              exportName={`${type}-assignments${showHistory ? '-history' : ''}`}
              filters={[{ key: 'status', label: 'status', options: [['active', 'Active'], ['ended', 'Ended']], value: (a) => a.status || 'active' }]}
              emptyMessage={showHistory ? 'No assignment history available' : 'No assignments found'}
              columns={columns}
            />
          </div>
        )
      }}</Async>
    </>
  )
}
