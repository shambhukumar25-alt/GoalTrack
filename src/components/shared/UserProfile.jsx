import { Details, StatusBadge } from '../ui/Basics'
import { ROLE_LABELS } from '../../config/constants'

export default function UserProfile({ user, showProfileFields = false }) {
  return (
    <div className="card">
      <div className="mb-5 flex items-center gap-4">
        {user.avatar
          ? <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="h-14 w-14 rounded-full" />
          : <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/20 text-xl text-gold">{user.name?.[0]}</span>}
        <div>
          <p className="text-lg font-semibold">{user.name}</p>
          <p className="text-sm text-muted">{user.email}</p>
        </div>
      </div>
      <Details items={[
        ['Role', ROLE_LABELS[user.role]], ['Status', <StatusBadge key="s" status={user.isActive === false ? 'inactive' : 'active'} />],
        ...(showProfileFields ? [
          ['Phone', user.phone], ['Campus', user.campus], ['Student Type', user.studentType], ['About', user.about ?? user.bio],
        ] : []),
      ]} />
    </div>
  )
}
