import ReportView from '../../components/shared/ReportView'
import { PageHeader } from '../../components/ui/Basics'

export default function Reports() {
  return (
    <>
      <PageHeader title="All Reports" />
      <ReportView type="students" title="Mentee Report" embedded />
      <ReportView type="mentors" title="Mentor Report" embedded />
    </>
  )
}


