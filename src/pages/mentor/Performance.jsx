import { Link } from 'react-router-dom'
import ReportView from '../../components/shared/ReportView'

export default function Performance() {
  return <ReportView type="students" title="Mentee Performance" actions={(_, id) => <Link className="link" to={`/mentor/students/${id}`}>Profile</Link>} />
}
