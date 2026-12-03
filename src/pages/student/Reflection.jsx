import useApi from '../../hooks/useApi'
import useAction from '../../hooks/useAction'
import reflectionService from '../../services/reflectionService'
import { queryKeys } from '../../query/queryClient'
import Form from '../../components/ui/Form'
import ReflectionList from '../../components/shared/ReflectionList'
import { PageHeader } from '../../components/ui/Basics'
import { Async } from '../../components/ui/States'
import { asList, idOf, isSameDay, today } from '../../utils/format'

const FIELDS = [
  { name: 'learned', label: 'What did I learn today?', type: 'textarea', required: true },
  { name: 'completed', label: 'What did I complete today?', type: 'textarea', required: true },
  { name: 'difficulties', label: 'What difficulties did I face?', type: 'textarea', required: true },
  { name: 'improve', label: 'What could I improve?', type: 'textarea', required: true },
  { name: 'tomorrow', label: 'What will I do tomorrow?', type: 'textarea', required: true },
  { name: 'selfRating', label: 'Self Rating (1–5)', type: 'rating', required: true, full: true },
]

export default function Reflection() {
  const query = useApi(queryKeys.reflections.list(), () => reflectionService.list())
  const { run, busy } = useAction()
  return (
    <>
      <PageHeader title="Daily Reflection" />
      <Async query={query}>{(d) => {
        const list = asList(d)
        const todays = list.find((r) => isSameDay(r.date || r.createdAt))
        const save = async (v) => {
          const ok = await run(() => (todays ? reflectionService.update(idOf(todays), v) : reflectionService.create({ ...v, date: today() })), 'Reflection saved')
          if (ok) query.reload()
        }
        return (
          <>
            <div className="card mb-6">
              <Form key={idOf(todays) || 'new'} fields={FIELDS} initial={todays} busy={busy} onSubmit={save}
                actions={[{ label: todays ? 'Update Reflection' : 'Submit Reflection', value: 'save' }]} />
            </div>
            <h2 className="mb-3 text-lg font-semibold">Previous Reflections</h2>
            <ReflectionList reflections={list} />
          </>
        )
      }}</Async>
    </>
  )
}
