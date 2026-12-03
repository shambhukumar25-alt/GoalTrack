import { createContext, useContext, useState } from 'react'
import Modal from '../components/ui/Modal'

const ConfirmContext = createContext(null)
export const useConfirm = () => useContext(ConfirmContext)

export function ConfirmProvider({ children }) {
  const [req, setReq] = useState(null)
  const confirm = (message, title = 'Confirm') => new Promise((resolve) => setReq({ message, title, resolve }))
  const close = (answer) => { req.resolve(answer); setReq(null) }
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {req && (
        <Modal title={req.title} onClose={() => close(false)}>
          <p className="mb-5 text-sm text-muted">{req.message}</p>
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={() => close(false)}>Cancel</button>
            <button className="btn-primary" onClick={() => close(true)}>Confirm</button>
          </div>
        </Modal>
      )}
    </ConfirmContext.Provider>
  )
}
