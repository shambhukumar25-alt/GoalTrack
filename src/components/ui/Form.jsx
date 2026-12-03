import { useState } from 'react'
import { validate } from '../../utils/validate'
import { Rating } from './Basics'

/**
 * Config-driven form.
 * fields: [{ name, label, type, required, options, full, validate, computed(values), accept }]
 * actions: [{ label, value, className, skipValidation }]
 */
export default function Form({ fields, initial = {}, actions = [{ label: 'Save', value: 'save' }], onSubmit, busy }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? (f.type === 'checkbox' ? false : '')])))
  const [errors, setErrors] = useState({})
  const set = (name, v) => { setValues((s) => ({ ...s, [name]: v })); setErrors((e) => ({ ...e, [name]: undefined })) }

  const submit = (e) => {
    e.preventDefault()
    const action = actions.find((a) => a.value === e.nativeEvent.submitter?.value) || actions[0]
    const full = { ...values }
    fields.forEach((f) => { if (f.computed) full[f.name] = f.computed(values) })
    const checked = action.skipValidation ? fields.map((f) => (f.name === 'title' ? f : { ...f, required: false })) : fields
    const errs = validate(full, checked)
    setErrors(errs)
    if (!Object.keys(errs).length) onSubmit(full, action.value)
  }

  const control = (f) => {
    const common = { id: f.name, className: 'input', value: values[f.name], onChange: (e) => set(f.name, e.target.value), disabled: f.disabled }
    if (f.type === 'textarea') return <textarea {...common} rows={3} />
    if (f.type === 'select') return (
      <select {...common}>
        <option value="">Select…</option>
        {f.options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option> })}
      </select>
    )
    if (f.type === 'rating') return <div><Rating value={values[f.name]} onChange={(n) => set(f.name, n)} /></div>
    if (f.type === 'checkbox') return <input id={f.name} type="checkbox" className="h-5 w-5 accent-gold" checked={!!values[f.name]} onChange={(e) => set(f.name, e.target.checked)} />
    if (f.type === 'file') return <input id={f.name} type="file" accept={f.accept} className="input" onChange={(e) => set(f.name, e.target.files[0] || '')} />
    if (f.computed) return <input {...common} value={f.computed(values)} readOnly />
    return <input {...common} type={f.type || 'text'} min={f.min} max={f.max} step={f.step} />
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name} className={f.full || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
          <label htmlFor={f.name} className="mb-1 block text-sm font-medium">{f.label}{f.required && <span className="text-gold"> *</span>}</label>
          {control(f)}
          {errors[f.name] && <p className="mt-1 text-xs text-red-400">{errors[f.name]}</p>}
        </div>
      ))}
      <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
        {actions.map((a) => (
          <button key={a.value} type="submit" value={a.value} disabled={busy} className={a.className || 'btn-primary'}>{busy ? 'Please wait…' : a.label}</button>
        ))}
      </div>
    </form>
  )
}
