import { BadgeDollarSign, CalendarDays, Download, Landmark, WalletCards } from 'lucide-react'
import { mockTeacherSalary } from '../../../api/mock/modules'
import { PageHeader, Panel, StatGrid, StatusBadge, formatNpr } from '../../admin/modules/_shared'

export default function SalarySlip() {
  const s = mockTeacherSalary
  return (
    <div className="sc-page">
      <PageHeader title="My Salary Slip" subtitle="View your salary details, deductions, and payment history" icon={BadgeDollarSign}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Download size={15} /> Download slip</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Gross Salary', value: formatNpr(s.gross), icon: WalletCards, tone: 'navy', note: s.month },
        { label: 'Deductions', value: formatNpr(s.deductions), icon: Landmark, tone: 'amber', note: 'Tax, PF, insurance' },
        { label: 'Net Pay', value: formatNpr(s.net), icon: BadgeDollarSign, tone: 'green', note: `Paid on ${s.paidOn}` },
        { label: 'Status', value: s.status, icon: CalendarDays, tone: 'blue', note: s.month },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Salary slip" subtitle={`${s.month} • ${s.employeeId}`} className="xl:col-span-2" bodyClass="p-5">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p className="text-lg font-extrabold text-slate-800">{s.employee}</p>
              <p className="mt-1 text-sm text-slate-500">{s.designation} • {s.department}</p>
              <p className="mt-1 text-xs text-slate-400">Employee ID: {s.employeeId}</p>
            </div>
            <div className="text-right">
              <StatusBadge status={s.status} />
              <p className="mt-2 text-xs text-slate-500">Payment date: {s.paidOn}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Earnings</h3>
              <div className="space-y-2">
                {s.earnings.map(item => (
                  <div key={item.label} className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-sm">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="font-semibold text-emerald-700">{formatNpr(item.amount)}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-slate-200 px-3 pt-3 text-sm font-bold text-slate-800">
                  <span>Gross Total</span><span>{formatNpr(s.gross)}</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Deductions</h3>
              <div className="space-y-2">
                {s.deductionItems.map(item => (
                  <div key={item.label} className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 text-sm">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="font-semibold text-amber-700">- {formatNpr(item.amount)}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-slate-200 px-3 pt-3 text-sm font-bold text-slate-800">
                  <span>Total Deductions</span><span className="text-amber-700">- {formatNpr(s.deductions)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between rounded-xl bg-slate-900 px-5 py-4 text-white">
            <span className="text-sm font-semibold text-slate-200">Net Pay</span>
            <span className="text-2xl font-extrabold">{formatNpr(s.net)}</span>
          </div>
        </Panel>

        <Panel title="Payment history" subtitle="Recent salary payments" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table">
              <thead><tr><th>Month</th><th>Net Pay</th><th>Status</th></tr></thead>
              <tbody>
                {s.history.map(item => (
                  <tr key={item.month}>
                    <td className="font-medium text-slate-800">{item.month}</td>
                    <td className="font-semibold text-slate-700">{formatNpr(item.net)}</td>
                    <td><StatusBadge status={item.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  )
}
