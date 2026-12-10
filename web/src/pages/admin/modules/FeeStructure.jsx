import { useState } from 'react'
import { BadgeDollarSign, BookOpen, CalendarDays, CheckCircle2, CreditCard, FilePlus2, GraduationCap, Layers3, Users, WalletCards } from 'lucide-react'
import { mockFeeStructures } from '../../../api/mock/modules'
import { PageHeader, Panel, StatGrid, StatusBadge, formatNpr } from './_shared'

export default function FeeStructure() {
  const [fees, setFees] = useState(mockFeeStructures)
  const [selectedId, setSelectedId] = useState(mockFeeStructures[0].id)
  const selectedFee = fees.find(fee => fee.id === selectedId) || fees[0]
  const totalStudents = fees.reduce((sum, fee) => sum + fee.students, 0)
  const annualValue = fees.reduce((sum, fee) => sum + fee.total * fee.students, 0)

  const activateFee = id => {
    setFees(current => current.map(fee => fee.id === id ? { ...fee, status: 'Active' } : fee))
    setSelectedId(id)
  }

  return (
    <div className="sc-page">
      <PageHeader title="Fee Structure" subtitle="Configure program-wise annual fees, installments, and due schedules" icon={WalletCards}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><FilePlus2 size={15} /> Print structures</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => setSelectedId(fees.find(fee => fee.status === 'Draft')?.id || fees[0].id)}><CreditCard size={15} /> Review draft</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Fee Structures', value: fees.length, icon: Layers3, tone: 'navy', note: `${fees.filter(fee => fee.status === 'Active').length} active structures` },
        { label: 'Covered Students', value: totalStudents, icon: Users, tone: 'blue', note: 'Across all programs' },
        { label: 'Annual Fee Value', value: formatNpr(annualValue), icon: BadgeDollarSign, tone: 'green', note: 'Total configured value' },
        { label: 'Installment Plans', value: fees.reduce((sum, fee) => sum + fee.installments.length, 0), icon: CalendarDays, tone: 'purple', note: 'Scheduled payment terms' },
      ]} />

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {fees.map(fee => (
          <article key={fee.id} className={`rounded-xl border bg-white p-5 shadow-sm transition ${selectedId === fee.id ? 'border-blue-400 ring-2 ring-blue-100' : 'border-slate-200'}`}>
            <div className="flex items-start justify-between gap-3"><div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-100 text-blue-700"><GraduationCap size={20} /></div><StatusBadge status={fee.status} /></div>
            <h3 className="mt-4 text-base font-bold text-slate-800">{fee.shortName}</h3>
            <p className="mt-1 min-h-8 text-xs leading-4 text-slate-500">{fee.program}</p>
            <p className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">{formatNpr(fee.total)}</p>
            <p className="mt-1 text-xs text-slate-400">Annual total • {fee.duration}</p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500"><span>{fee.students} students</span><button onClick={() => setSelectedId(fee.id)} className="font-bold text-blue-600 hover:text-blue-800">View installments →</button></div>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title={`${selectedFee.shortName} fee breakdown`} subtitle={selectedFee.program} className="xl:col-span-1" bodyClass="p-5">
          <div className="space-y-3">
            {[['Tuition fee', selectedFee.tuition, BookOpen], ['Admission fee', selectedFee.admission, FilePlus2], ['Laboratory fee', selectedFee.lab, Layers3], ['Examination fee', selectedFee.exam, CheckCircle2]].map(([label, amount, Icon]) => (
              <div key={label} className="flex items-center justify-between rounded-lg bg-slate-50 p-3"><span className="flex items-center gap-2 text-xs text-slate-600"><Icon size={15} className="text-blue-600" />{label}</span><span className="text-xs font-bold text-slate-800">{formatNpr(amount)}</span></div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4"><span className="text-sm font-bold text-slate-800">Annual total</span><span className="text-lg font-extrabold text-blue-600">{formatNpr(selectedFee.total)}</span></div>
          {selectedFee.status === 'Draft' && <button onClick={() => activateFee(selectedFee.id)} className="sc-btn sc-btn-primary sc-btn-sm mt-5 w-full"><CheckCircle2 size={15} /> Activate structure</button>}
        </Panel>

        <Panel title="Installment schedule" subtitle={`Payment terms for ${selectedFee.shortName} • Academic year 2026/27`} className="xl:col-span-2" bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="sc-table min-w-[620px]">
              <thead><tr><th>Installment</th><th>Due Date</th><th>Amount</th><th>Share</th><th>Status</th></tr></thead>
              <tbody>{selectedFee.installments.map(installment => <tr key={installment.name}><td className="font-semibold text-slate-800">{installment.name}</td><td>{installment.dueDate}</td><td className="font-bold text-slate-800">{formatNpr(installment.amount)}</td><td>{Math.round((installment.amount / selectedFee.total) * 100)}%</td><td><StatusBadge status={installment.status} /></td></tr>)}</tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Panel title="Program comparison" subtitle="Annual fee totals and enrollment coverage" className="mt-6" bodyClass="p-0">
        <div className="overflow-x-auto"><table className="sc-table min-w-[900px]"><thead><tr><th>Program</th><th>Duration</th><th>Tuition</th><th>Other Fees</th><th>Annual Total</th><th>Students</th><th>Status</th></tr></thead><tbody>
          {fees.map(fee => <tr key={fee.id}><td><p className="font-semibold text-slate-800">{fee.shortName}</p><p className="mt-1 text-xs text-slate-400">{fee.program}</p></td><td>{fee.duration}</td><td>{formatNpr(fee.tuition)}</td><td>{formatNpr(fee.admission + fee.lab + fee.exam)}</td><td className="font-bold text-blue-600">{formatNpr(fee.total)}</td><td>{fee.students}</td><td><StatusBadge status={fee.status} /></td></tr>)}
        </tbody></table></div>
      </Panel>
    </div>
  )
}
