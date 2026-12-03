import { useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useToast } from '../context/ToastContext'

/** API mutation: busy state + success/error toast */
export default function useAction() {
  const toast = useToast()
  const actions = useRef(new Map())
  const nextId = useRef(0)
  const mutation = useMutation({
    mutationFn: async (id) => {
      const action = actions.current.get(id)
      if (!action) throw new Error('The requested action is no longer available.')
      await action()
    },
  })
  const run = async (fn, successMsg) => {
    const id = ++nextId.current
    actions.current.set(id, fn)
    try {
      await mutation.mutateAsync(id)
      if (successMsg) toast.success(successMsg)
      return true
    } catch (e) {
      toast.error(e.message)
      return false
    } finally {
      actions.current.delete(id)
    }
  }
  return { run, busy: mutation.isPending }
}
