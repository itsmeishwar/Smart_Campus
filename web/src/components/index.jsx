import { X } from 'lucide-react'

export function StatCard({ title, value, icon, meta }) {
  return (
    <div className="sc-stat-card">
      {icon && <div className="sc-stat-icon">{icon}</div>}
      <div className="min-w-0">
        <div className="sc-stat-label">{title}</div>
        <div className="sc-stat-value">{value}</div>
        {meta && <div className="sc-stat-meta">{meta}</div>}
      </div>
    </div>
  )
}

export function EmptyState({ text = 'No records found', icon }) {
  return (
    <div className="sc-empty">
      {icon}
      <p>{text}</p>
    </div>
  )
}

export function FormField({ label, hint, ...props }) {
  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</label>
      <input className="sc-input" {...props} />
      {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
    </div>
  )
}

export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null
  const width = size === 'lg' ? 'max-w-2xl' : 'max-w-md'
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div className={`max-h-[90vh] w-full ${width} overflow-y-auto rounded-xl border bg-white p-6 shadow-2xl animate-slide-down`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={event => event.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between border-b pb-4">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close dialog"><X size={19} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, onConfirm, onCancel, message }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-xl border bg-white p-6 shadow-2xl animate-slide-down">
        <p className="mb-5 text-sm leading-6 text-slate-700">{message}</p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="sc-btn sc-btn-outline">Cancel</button>
          <button type="button" onClick={onConfirm} className="sc-btn sc-btn-primary">Confirm</button>
        </div>
      </div>
    </div>
  )
}

export function Toast({ message }) {
  if (!message) return null
  return <div className="fixed bottom-5 right-5 z-[110] rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl animate-slide-in-right">{message}</div>
}

export function ComingSoonCard({ icon: Icon, name, description }) {
  return (
    <div className="sc-panel p-5">
      <div className="mb-3 flex items-center gap-3">
        {Icon && <div className="sc-stat-icon"><Icon size={20} /></div>}
        <h3 className="font-bold text-slate-800">{name}</h3>
      </div>
      <p className="mb-4 text-sm leading-6 text-slate-500">{description}</p>
      <span className="sc-badge sc-badge-neutral">Planned for v2</span>
    </div>
  )
}

export function DataTable({ columns, data }) {
  return (
    <div className="sc-table-wrap">
      <table className="sc-table">
        <thead><tr>{columns.map(column => <th key={column.key}>{column.label}</th>)}</tr></thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row.id || index}>
              {columns.map(column => <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
