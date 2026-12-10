import { useMemo, useState } from 'react'
import { BadgeDollarSign, Banknote, CheckCircle2, Clock, CreditCard, Download, Filter, ReceiptText, Users, WalletCards } from 'lucide-react'
import { mockPayroll } from '../../../api/mock/modules'
import { InitialAvatar, PageHeader, Panel, ProgressBar, SearchInput, StatGrid, StatusBadge, TableEmpty, formatNpr, inputClass } from './_shared'

export default function Payroll() {
  const [payroll, setPayroll] = useState(mockPayroll)
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All Departments')
  const [status, setStatus] = useState('All Statuses')

  const departments = [...new Set(mockPayroll.map(item => item.department))]
  const filteredPayroll = useMemo(() => payroll.filter(item =>
    `${item.employee} ${item.employeeId} ${item.designation}`.toLowerCase().includes(search.toLowerCase()) &&
    (department === 'All Departments' || item.department === department) &&
    (status === 'All Statuses' || item.status === status),
  ), [payroll, search, department, status])
  const gross = payroll.reduce((sum, item) => sum + item.gross, 0)
  const deductions = payroll.reduce((sum, item) => sum + item.deductions, 0)
  const net = payroll.reduce((sum, item) => sum + item.net, 0)
  const paidCount = payroll.filter(item => item.status === 'Paid').length
  const markPaid = id => setPayroll(current => current.map(item => item.id === id ? { ...item, status: 'Paid', paymentDate: '09 Dec 2026' } : item))
  const processPending = () => setPayroll(current => current.map(item => item.status === 'Processing' ? { ...item, status: 'Paid', paymentDate: '09 Dec 2026' } : item))

  return (
    <div className="sc-page">
      <PageHeader title="Payroll & Salary Slips" subtitle="Review monthly payroll, deductions, net salary, and payment status" icon={ReceiptText}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Download size={15} /> Export register</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={processPending}><CheckCircle2 size={15} /> Process ready payroll</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Gross Payroll', value: formatNpr(gross), icon: BadgeDollarSign, tone: 'navy', note: 'November 2026' },
        { label: 'Total Deductions', value: formatNpr(deductions), icon: WalletCards, tone: 'amber', note: `${Math.round((deductions / gross) * 100)}% of gross salary` },
        { label: 'Net Disbursement', value: formatNpr(net), icon: Banknote, tone: 'green', note: 'After all deductions' },
        { label: 'Employees Paid', value: `${paidCount}/${payroll.length}`, icon: Users, tone: 'blue', note: `${payroll.length - paidCount} payments remaining` },
      ]} />

      <Panel title="November payroll progress" subtitle="Payment completion across teaching and administrative staff" className="mb-6" bodyClass="p-5">
        <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-4">
          <div className="md:col-span-3"><div className="mb-2 flex justify-between text-xs"><span className="font-semibold text-slate-600">{paidCount} employees paid</span><span className="font-bold text-slate-800">{Math.round((paidCount / payroll.length) * 100)}%</span></div><ProgressBar value={(paidCount / payroll.length) * 100} tone="green" /></div>
          <div className="flex gap-2"><StatusBadge status={`${payroll.filter(item => item.status === 'Processing').length} Processing`} tone="info" /><StatusBadge status={`${payroll.filter(item => item.status === 'Pending').length} Pending`} tone="warning" /></div>
        </div>
      </Panel>

      <div className="sc-filter-section">
        <h3><Filter size={14} /> Payroll filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search employee or designation..." />
          <select value={department} onChange={event => setDepartment(event.target.value)} className={inputClass}><option>All Departments</option>{departments.map(item => <option key={item}>{item}</option>)}</select>
          <select value={status} onChange={event => setStatus(event.target.value)} className={inputClass}><option>All Statuses</option>{['Paid', 'Processing', 'Pending'].map(item => <option key={item}>{item}</option>)}</select>
        </div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1250px]">
          <thead><tr><th>Employee</th><th>Department</th><th>Pay Month</th><th>Gross Salary</th><th>Deductions</th><th>Net Salary</th><th>Payment Date</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {filteredPayroll.map(item => <tr key={item.id}>
              <td><div className="flex items-center gap-3"><InitialAvatar name={item.employee} /><div><p className="font-semibold text-slate-800">{item.employee}</p><p className="mt-1 text-xs text-slate-400">{item.employeeId} • {item.designation}</p><p className="mt-0.5 font-mono text-[10px] text-blue-600">{item.id}</p></div></div></td>
              <td><StatusBadge status={item.department} tone="info" /></td><td>{item.month}</td><td className="font-semibold text-slate-700">{formatNpr(item.gross)}</td><td className="text-red-600">− {formatNpr(item.deductions)}</td><td className="font-bold text-emerald-700">{formatNpr(item.net)}</td><td>{item.paymentDate}</td><td><StatusBadge status={item.status} /></td>
              <td>{item.status === 'Paid' ? <span className="flex items-center gap-1 text-xs text-emerald-600"><CheckCircle2 size={14} /> Settled</span> : <button onClick={() => markPaid(item.id)} className="sc-btn sc-btn-outline sc-btn-sm whitespace-nowrap"><CreditCard size={14} /> Mark paid</button>}</td>
            </tr>)}
            {!filteredPayroll.length && <TableEmpty colSpan={9} />}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400"><Clock size={14} /> Salary values are mock figures for payroll visualization.</div>
    </div>
  )
}
