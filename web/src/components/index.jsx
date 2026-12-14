import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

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
    <div className="sc-overlay" onMouseDown={onClose}>
      <div className={`max-h-[90vh] w-full ${width} overflow-y-auto rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6 animate-slide-down`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={event => event.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between border-b border-[var(--sc-border)] pb-4">
          <h2 className="text-base font-bold text-[var(--sc-text-strong)]">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-[var(--sc-text-faint)] hover:bg-[var(--sc-card-subtle)] hover:text-[var(--sc-text)]" aria-label="Close dialog"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, onConfirm, onCancel, message }) {
  if (!open) return null
  return (
    <div className="sc-overlay">
      <div className="w-full max-w-sm rounded-[10px] border border-[var(--sc-border)] bg-[var(--sc-card)] p-6 animate-slide-down">
        <p className="mb-5 text-sm leading-6 text-[var(--sc-text)]">{message}</p>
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
  return <div role="status" className="fixed bottom-5 right-5 z-[110] rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl animate-toast-in">{message}</div>
}

export function DataTable({ columns, data, emptyText = 'No records found' }) {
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
          {!data.length && <tr><td colSpan={columns.length} className="sc-empty">{emptyText}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

/**
 * Row action buttons used by every admin table.
 * Pass `actions` as [{ icon, label, tone, onClick, hidden, disabled }].
 * Tone defaults map to the shared .sc-action-* classes in index.css.
 */
export function RowActions({ actions = [] }) {
  return (
    <div className="sc-actions">
      {actions.filter(Boolean).map(({ icon: Icon, label, tone = 'view', onClick, disabled }) => (
        <button
          key={label}
          type="button"
          title={label}
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
          className={`sc-action-${tone}`}
        >
          {Icon && <Icon size={14} />}
        </button>
      ))}
    </div>
  )
}

/** Toast state with auto-dismiss, replacing the per-page setTimeout copy-paste. */
export function useToast(timeout = 2800) {
  const [message, setMessage] = useState('')
  const timer = useRef(null)

  const notify = useCallback(next => {
    setMessage(typeof next === 'string' ? next : next?.message || '')
  }, [])

  useEffect(() => {
    if (!message) return undefined
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(''), timeout)
    return () => clearTimeout(timer.current)
  }, [message, timeout])

  return { message, notify, clear: () => setMessage('') }
}
