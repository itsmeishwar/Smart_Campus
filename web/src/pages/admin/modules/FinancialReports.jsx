import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, BadgeDollarSign, Banknote, Download, Filter, Landmark, ReceiptText, TrendingUp, WalletCards } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { mockFeeCollections, mockFinanceMonthly, mockFinanceTransactions } from '../../../api/mock/modules'
import { PageHeader, Panel, ProgressBar, SearchInput, StatGrid, StatusBadge, TableEmpty, formatCompactNpr, formatNpr, inputClass } from './_shared'

export default function FinancialReports() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All Types')
  const income = mockFinanceMonthly.reduce((sum, item) => sum + item.income, 0)
  const expense = mockFinanceMonthly.reduce((sum, item) => sum + item.expense, 0)
  const totalBilled = mockFeeCollections.reduce((sum, item) => sum + item.billed, 0)
  const totalCollected = mockFeeCollections.reduce((sum, item) => sum + item.collected, 0)
  const filteredTransactions = useMemo(() => mockFinanceTransactions.filter(transaction =>
    `${transaction.description} ${transaction.category} ${transaction.reference}`.toLowerCase().includes(search.toLowerCase()) &&
    (type === 'All Types' || transaction.type === type),
  ), [search, type])

  return (
    <div className="sc-page">
      <PageHeader title="Financial Reports" subtitle="Monitor institutional income, expenses, fee collection, and transactions" icon={TrendingUp}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Download size={15} /> Export report</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => { setSearch(''); setType('Income') }}><ReceiptText size={15} /> View collections</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Annual Income', value: formatCompactNpr(income), icon: ArrowUpRight, tone: 'green', note: '+8.4% from last year' },
        { label: 'Annual Expenses', value: formatCompactNpr(expense), icon: ArrowDownLeft, tone: 'amber', note: `${Math.round((expense / income) * 100)}% of total income` },
        { label: 'Net Surplus', value: formatCompactNpr(income - expense), icon: BadgeDollarSign, tone: 'blue', note: 'Income minus expenses' },
        { label: 'Collection Rate', value: `${((totalCollected / totalBilled) * 100).toFixed(1)}%`, icon: WalletCards, tone: 'purple', note: `${formatCompactNpr(totalBilled - totalCollected)} outstanding` },
      ]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Income vs expenses" subtitle="Monthly financial performance • 2026" className="xl:col-span-2" bodyClass="p-5">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockFinanceMonthly} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf2f7" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={value => `${(value / 100000).toFixed(0)}L`} />
                <Tooltip formatter={value => formatNpr(value)} contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} cursor={{ fill: '#f8fafc' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="income" name="Income" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="expense" name="Expenses" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Financial health" subtitle="Key balances for the current year" bodyClass="p-5">
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 p-4"><div className="flex items-center gap-2 text-xs font-semibold text-emerald-700"><Landmark size={16} /> Available balance</div><p className="mt-2 text-2xl font-extrabold text-emerald-800">{formatCompactNpr(income - expense)}</p><p className="mt-1 text-xs text-emerald-600">Healthy operating surplus</p></div>
            <div className="rounded-xl bg-blue-50 p-4"><div className="flex items-center gap-2 text-xs font-semibold text-blue-700"><Banknote size={16} /> Fees collected</div><p className="mt-2 text-2xl font-extrabold text-blue-800">{formatCompactNpr(totalCollected)}</p><div className="mt-3"><ProgressBar value={(totalCollected / totalBilled) * 100} tone="blue" /></div></div>
            <div className="rounded-xl bg-amber-50 p-4"><div className="flex items-center gap-2 text-xs font-semibold text-amber-700"><WalletCards size={16} /> Outstanding dues</div><p className="mt-2 text-2xl font-extrabold text-amber-800">{formatCompactNpr(totalBilled - totalCollected)}</p><p className="mt-1 text-xs text-amber-600">Follow-up required</p></div>
          </div>
        </Panel>
      </div>

      <Panel title="Fee collection by program" subtitle="Billed, collected, and outstanding amounts" className="mt-6" bodyClass="p-0">
        <div className="overflow-x-auto"><table className="sc-table min-w-[900px]"><thead><tr><th>Program</th><th>Students</th><th>Total Billed</th><th>Collected</th><th>Outstanding</th><th>Collection Progress</th></tr></thead><tbody>
          {mockFeeCollections.map(item => <tr key={item.program}><td className="font-semibold text-slate-800">{item.program}</td><td>{item.students}</td><td>{formatNpr(item.billed)}</td><td className="font-semibold text-emerald-700">{formatNpr(item.collected)}</td><td className="font-semibold text-amber-700">{formatNpr(item.due)}</td><td><div className="w-40"><ProgressBar value={item.rate} label={`${item.rate}%`} tone={item.rate >= 87 ? 'green' : 'blue'} /></div></td></tr>)}
        </tbody></table></div>
      </Panel>

      <div className="sc-filter-section mt-6">
        <h3><Filter size={14} /> Transaction filters</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3"><SearchInput value={search} onChange={setSearch} placeholder="Search description, category, reference..." className="md:col-span-2" /><select value={type} onChange={event => setType(event.target.value)} className={inputClass}><option>All Types</option><option>Income</option><option>Expense</option></select></div>
      </div>

      <div className="sc-table-wrap">
        <table className="sc-table min-w-[1150px]"><thead><tr><th>Transaction</th><th>Date</th><th>Category</th><th>Reference</th><th>Method</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead><tbody>
          {filteredTransactions.map(transaction => <tr key={transaction.id}><td><p className="font-semibold text-slate-800">{transaction.description}</p><p className="mt-1 font-mono text-xs text-blue-600">{transaction.id}</p></td><td>{transaction.date}</td><td><StatusBadge status={transaction.category} tone="info" /></td><td className="font-mono text-xs">{transaction.reference}</td><td>{transaction.method}</td><td><span className={`flex items-center gap-1 text-xs font-bold ${transaction.type === 'Income' ? 'text-emerald-600' : 'text-red-600'}`}>{transaction.type === 'Income' ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}{transaction.type}</span></td><td className={`font-bold ${transaction.type === 'Income' ? 'text-emerald-700' : 'text-red-700'}`}>{transaction.type === 'Income' ? '+' : '−'} {formatNpr(transaction.amount)}</td><td><StatusBadge status={transaction.status} /></td></tr>)}
          {!filteredTransactions.length && <TableEmpty colSpan={8} />}
        </tbody></table>
      </div>
    </div>
  )
}
