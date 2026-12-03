import { useState } from 'react'
import { Link } from 'react-router-dom'
import ReportView from '../../components/shared/ReportView'
import RateModal from '../../components/shared/RateModal'

export default function StudentReports() {
  const [target, setTarget] = useState(null)
  return (
    <>
      <ReportView type="students" title="Mentee Performance Reports" actions={(row, id) => (
        <div className="flex gap-3">
          <Link className="link" to={`/super-mentor/students/${id}`}>Profile</Link>
          <button className="link" onClick={() => setTarget({ id, name: row.name })}>Rate</button>
        </div>
      )} />
      {target && <RateModal title={`Rate ${target.name}`} userId={target.id} onClose={() => setTarget(null)} />}
    </>
  )
}
