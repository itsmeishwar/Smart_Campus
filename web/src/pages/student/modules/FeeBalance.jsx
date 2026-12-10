import { BadgeDollarSign, CalendarDays, CreditCard, Download, ReceiptText } from 'lucide-react'
import { mockStudentFees } from '../../../api/mock/modules'
import { PageHeader, Panel, StatGrid, StatusBadge, formatNpr } from '../../admin/modules/_shared'

export default function FeeBalance() {
  const f = mockStudentFees
  const pct = Math.round((f.paid / f.total) * 100)
  return (
    <div className="sc-page">
      <PageHeader title="Fee Balance" subtitle="Your fee summary, installments, and payment history" icon={CreditCard}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Download size={15} /> Download statement</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Fees', value: formatNpr(f.total), icon: BadgeDollarSign, tone: 'navy', note: f.program },
        { label: 'Paid', value: formatNpr(f.paid), icon: ReceiptText, tone: 'green', note: `${pct}% paid` },
        { label: 'Due Balance', value: formatNpr(f.due), icon: CreditCard, tone: 'amber', note: 'Remaining amount' },
        { label: 'Next Due Date', value: f.nextDueDate, icon: CalendarDays, tone: 'blue', note: 'Term 2 installment' },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Installments" subtitle="Payment schedule" className="xl:col-span-2" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table">
              <thead><tr><th>Installment</th><th>Due Date</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead>
              <tbody>
                {f.installments.map(item => (
                  <tr key={item.name}>
                    <td className="font-semibold text-slate-800">{item.name}</td>
                    <td className="text-sm text-slate-600">{item.dueDate}</td>
                    <td>{formatNpr(item.amount)}</td>
                    <td className="font-semibold text-emerald-700">{formatNpr(item.paid)}</td>
                    <td className="font-semibold text-amber-700">{formatNpr(item.amount - item.paid)}</td>
                    <td><StatusBadge status={item.status} tone={item.status === 'Paid' ? 'green' : item.status === 'Partial' ? 'warning' : 'default'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Payment history" subtitle="Recent receipts" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table">
              <thead><tr><th>Receipt</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {f.payments.map(p => (
                  <tr key={p.id}>
                    <td><p className="font-mono text-xs font-semibold text-blue-600">{p.id}</p><p className="mt-1 text-xs text-slate-400">{p.date} • {p.method}</p></td>
                    <td className="font-semibold text-slate-800">{formatNpr(p.amount)}</td>
                    <td><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-200 p-4">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-semibold text-blue-700">Payment note</p>
              <p className="mt-1 text-xs leading-5 text-blue-700/80">For online payment or fee queries, contact the accounts office or use the student portal payment option.</p>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
