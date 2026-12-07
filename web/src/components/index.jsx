export function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-xl border p-5 shadow-sm flex items-center justify-between">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">{title}</div>
        <div className="text-2xl font-bold text-slate-800">{value}</div>
      </div>
      {icon && <div className="p-3 bg-slate-50 rounded-xl">{icon}</div>}
    </div>
  )
}
export function EmptyState({ text }) { return <div className="text-center text-gray-500 py-8">{text}</div> }
export function FormField({ label, ...props }) { return <div className="mb-3"><label className="block text-sm mb-1">{label}</label><input className="border rounded w-full px-3 py-2" {...props} /></div> }
export function Modal({ open, onClose, title, children }) { if (!open) return null; return <div className="fixed inset-0 bg-black/40 flex items-center justify-center"><div className="bg-white rounded p-6 w-full max-w-md"><div className="flex justify-between mb-4"><h2 className="font-bold">{title}</h2><button onClick={onClose}>X</button></div>{children}</div></div> }
export function ConfirmDialog({ open, onConfirm, onCancel, message }) { if (!open) return null; return <div className="fixed inset-0 bg-black/40 flex items-center justify-center"><div className="bg-white rounded p-6"><p className="mb-4">{message}</p><div className="flex gap-2 justify-end"><button onClick={onCancel} className="px-3 py-1 border rounded">Cancel</button><button onClick={onConfirm} className="px-3 py-1 bg-red-600 text-white rounded">Confirm</button></div></div></div> }
export function Toast({ message }) { if (!message) return null; return <div className="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded">{message}</div> }
export function ComingSoonCard({ icon: Icon, name, description }) { return <div className="bg-white rounded shadow p-4"><div className="flex items-center gap-2 mb-2">{Icon && <Icon size={20} />}<h3 className="font-bold">{name}</h3></div><p className="text-sm text-gray-600 mb-2">{description}</p><span className="text-xs bg-gray-200 px-2 py-1 rounded">Planned for v2</span></div> }
export function DataTable({ columns, data }) { return <table className="w-full bg-white rounded shadow"><thead><tr>{columns.map((c) => <th key={c.key} className="text-left p-3 border-b">{c.label}</th>)}</tr></thead><tbody>{data.map((row, i) => <tr key={i}>{columns.map((c) => <td key={c.key} className="p-3 border-b">{c.render ? c.render(row) : row[c.key]}</td>)}</tr>)}</tbody></table> }
