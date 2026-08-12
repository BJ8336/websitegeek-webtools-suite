// Consistent monospace textarea used by every Code & Formatting tool — both
// for pasting input and for showing read-only output.
function CodeArea({ label, value, onChange, readOnly = false, rows = 12, placeholder = '' }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>}
      <textarea
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        readOnly={readOnly}
        rows={rows}
        placeholder={placeholder}
        spellCheck={false}
        className={`w-full rounded-lg border border-slate-300 p-3 font-mono text-sm text-slate-800 focus:border-indigo-500 focus:outline-none ${
          readOnly ? 'bg-slate-50' : ''
        }`}
      />
    </label>
  )
}

export default CodeArea
