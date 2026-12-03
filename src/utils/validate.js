export function validate(values, fields) {
  const errors = {}
  for (const f of fields) {
    const v = values[f.name]
    const empty = v === undefined || v === null || String(v).trim() === ''
    if (f.required && empty) errors[f.name] = `${f.label} is required`
    else if (!empty && f.validate) {
      const msg = f.validate(v, values)
      if (msg) errors[f.name] = msg
    }
  }
  return errors
}
