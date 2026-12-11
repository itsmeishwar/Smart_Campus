import { Inbox, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

// Reuse the global toast state hook so pages don't re-implement timers.
export { useToast } from '../../../components'

export const inputClass = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

export function PageHeader({ title, subtitle, icon: Icon, children }) {
  return (
    <div className="sc-page-header flex-wrap gap-4">
      <div>
        <h1 className="sc-page-title flex items-center gap-2">
          {Icon && <Icon size={22} className="text-blue-600" />}
          {title}
        </h1>
        <p className="sc-page-subtitle mt-1">{subtitle}</p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}

const iconTones = {
  blue: 'bg-blue-600 text-white',
  navy: 'bg-slate-800 text-white',
  green: 'bg-emerald-600 text-white',
  amber: 'bg-amber-500 text-white',
  red: 'bg-red-500 text-white',
  purple: 'bg-violet-600 text-white',
}

export function StatGrid({ items }) {
  return (
    <div className="sc-stat-grid">
      {items.map(({ label, value, icon: Icon, tone = 'blue', note }) => (
        <div className="sc-stat-card" key={label}>
          <div className={`sc-stat-icon ${iconTones[tone] || iconTones.blue}`}>
            <Icon size={20} />
          </div>
          <div className="min-w-0">
            <div className="sc-stat-value truncate">{value}</div>
            <div className="sc-stat-label">{label}</div>
            {note && <div className="mt-0.5 text-[11px] text-slate-400">{note}</div>}
          </div>
        </div>
      ))}
    </div>
  )
}

const successStatuses = ['active', 'completed', 'published', 'paid', 'verified', 'printed', 'pass', 'graded', 'confirmed', 'open']
const dangerStatuses = ['cancelled', 'expired', 'overdue', 'failed', 'supplementary', 'rejected']
const warningStatuses = ['pending', 'pending review', 'pending approval', 'draft', 'awaiting confirmation', 'ready to print', 'review', 'processing', 'submission open', 'full', 'grading']
const infoStatuses = ['scheduled', 'in progress', 'ongoing', 'upcoming']

export function StatusBadge({ status, tone }) {
  const normalized = String(status).toLowerCase()
  let variant = tone
  if (!variant) {
    if (successStatuses.includes(normalized)) variant = 'success'
    else if (dangerStatuses.includes(normalized)) variant = 'danger'
    else if (warningStatuses.includes(normalized)) variant = 'warning'
    else if (infoStatuses.includes(normalized)) variant = 'info'
    else variant = 'dark'
  }
  return <span className={`sc-badge sc-badge-${variant}`}>{status}</span>
}

export function Panel({ title, subtitle, action, children, className = '', bodyClass = '' }) {
  return (
    <section className={`overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            {title && <h2 className="text-sm font-bold text-slate-800">{title}</h2>}
            {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`${inputClass} pl-9`}
      />
    </div>
  )
}

export function EmptyState({ title = 'No records found', message = 'Try changing your search or filters.' }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-400">
        <Inbox size={21} />
      </div>
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{message}</p>
    </div>
  )
}

export function TableEmpty({ colSpan, title, message }) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-0">
        <EmptyState title={title} message={message} />
      </td>
    </tr>
  )
}

/** Header button that *navigates* somewhere — used for real cross-page actions. */
export function RouteButton({ to, icon: Icon, children, variant = 'outline' }) {
  return (
    <Link to={to} className={`sc-btn sc-btn-${variant} sc-btn-sm`}>
      {Icon && <Icon size={15} />} {children}
    </Link>
  )
}

// The row-action buttons live in the shared components barrel; re-exported so module
// pages import everything from one place.
export { RowActions } from '../../../components'

/** Segmented tab bar shared by Academic Structure, Enrollment, Skills, Attendance, etc. */
export function TabBar({ tabs, value, onChange, className = '' }) {
  return (
    <div className={`sc-tabbar ${className}`} role="tablist">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={`sc-tab ${value === id ? 'is-active' : ''}`}
        >
          {Icon && <Icon size={14} />} {label}
        </button>
      ))}
    </div>
  )
}

/** Small pill chips used for day / status quick filters. */
export function ChipGroup({ items, value, onChange, getLabel }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${value === item ? 'bg-slate-800 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          {getLabel ? getLabel(item) : item}
        </button>
      ))}
    </div>
  )
}

export function ProgressBar({ value, tone = 'blue', label }) {
  const colors = { blue: 'bg-blue-600', green: 'bg-emerald-500', amber: 'bg-amber-500', red: 'bg-red-500' }
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <div className="w-full">
      {label && <div className="mb-1 flex justify-between text-[11px] text-slate-500"><span>{label}</span><span>{safeValue}%</span></div>}
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${colors[tone] || colors.blue}`} style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  )
}

export function InitialAvatar({ name, initials, className = '' }) {
  const fallback = name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  return (
    <div className={`grid shrink-0 place-items-center rounded-full bg-blue-100 font-bold text-blue-700 ${className || 'h-9 w-9 text-xs'}`}>
      {initials || fallback}
    </div>
  )
}

export function formatNpr(value) {
  return `NPR ${Number(value || 0).toLocaleString('en-IN')}`
}

export function formatCompactNpr(value) {
  const amount = Number(value || 0)
  if (amount >= 10000000) return `NPR ${(amount / 10000000).toFixed(1)}Cr`
  if (amount >= 100000) return `NPR ${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `NPR ${(amount / 1000).toFixed(0)}K`
  return formatNpr(amount)
}
