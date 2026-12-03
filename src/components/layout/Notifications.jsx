import { useState } from 'react'
import { Bell } from 'lucide-react'
import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import notificationService from '../../services/notificationService'
import { queryKeys } from '../../query/queryClient'
import { asList, fmtDate, idOf } from '../../utils/format'
import { Async, Empty } from '../ui/States'

export default function Notifications() {
  const [open, setOpen] = useState(false)
  const query = useApi(queryKeys.notifications.list, () => notificationService.list())
  const { run } = useAction()
  const unread = asList(query.data).filter((n) => !n.isRead).length
  const act = async (fn) => { if (await run(fn)) query.reload() }

  return (
    <div className="relative">
      <button className="btn-ghost relative px-2" aria-label="Notifications" onClick={() => {
        setOpen(!open)
        if (!open && (!query.data || query.isStale)) query.reload()
      }}>
        <Bell size={16} />
        {unread > 0 && <span className="absolute -top-1 -right-1 rounded-full bg-gold px-1.5 text-[10px] font-bold text-bg">{unread}</span>}
      </button>
      {open && (
        <div className="card fixed top-16 right-3 left-3 z-40 max-h-96 overflow-y-auto p-2 shadow-2xl sm:absolute sm:top-11 sm:right-0 sm:left-auto sm:w-80">
          <div className="flex justify-between p-2 text-sm">
            <b>Notifications</b>
            {unread > 0 && <button className="link text-xs" onClick={() => act(notificationService.markAllRead)}>Mark all read</button>}
          </div>
          <Async query={query}>{(data) => asList(data).length === 0 ? <Empty message="No notifications" /> : asList(data).map((n) => (
            <button key={idOf(n)} disabled={n.isRead} onClick={() => act(() => notificationService.markRead(idOf(n)))}
              className={`block w-full rounded-lg p-2 text-left text-sm ${n.isRead ? 'text-muted' : 'cursor-pointer bg-panel2'}`}>
              {n.message}
              <span className="block text-xs text-muted">{fmtDate(n.createdAt)}</span>
            </button>
          ))}</Async>
        </div>
      )}
    </div>
  )
}
