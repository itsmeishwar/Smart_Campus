import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { QRCodeSVG } from 'qrcode.react'
import { AlertTriangle, CheckCircle2, Clock, CreditCard, Filter, GraduationCap, LayoutGrid, List, Printer, ShieldCheck, XCircle } from 'lucide-react'
import { listIdCards } from '../../../api/idcards'
import { Toast } from '../../../components'
import { EmptyState, InitialAvatar, PageHeader, RowActions, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass, useToast } from './_shared'

const decorateCard = (card) => ({
  ...card,
  initials: initialsOf(card.name),
  printCount: card.printCount || 0,
  issuedOn: card.issuedOn || null,
})

function initialsOf(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || '?'
}

export default function IdCards() {
  const { data: fetched = [], isLoading } = useQuery({ queryKey: ['id-cards'], queryFn: listIdCards })
  const [cards, setCards] = useState([])
  const [search, setSearch] = useState('')
  const [program, setProgram] = useState('All Programs')
  const [status, setStatus] = useState('All Statuses')
  const [view, setView] = useState('grid')
  const { message: toast, notify } = useToast()

  useEffect(() => {
    setCards(fetched.map(card => ({
      ...card,
      initials: initialsOf(card.name),
      printCount: card.printCount || 0,
      issuedOn: card.issuedOn || null,
    })))
  }, [fetched])

  const programs = [...new Set(cards.map(card => card.program).filter(Boolean))]
  const filteredCards = useMemo(() => cards.filter(card => {
    const matchesSearch = `${card.name} ${card.studentId} ${card.idNo}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (program === 'All Programs' || card.program === program) && (status === 'All Statuses' || card.status === status)
  }), [cards, search, program, status])

  const printCard = (id) => {
    const card = cards.find(item => item.id === id)
    setCards(current => current.map(item => item.id === id ? { ...item, status: 'Printed', issuedOn: item.issuedOn || new Date().toLocaleDateString(), printCount: (item.printCount || 0) + 1 } : item))
    notify(card?.status === 'Printed' ? `Reprinted card for ${card.name}` : `Printed card for ${card?.name || 'student'}`)
  }
  const advanceCard = (id) => {
    const card = cards.find(item => item.id === id)
    setCards(current => current.map(item => item.id === id ? { ...item, status: 'Ready to Print', validUntil: item.status === 'Expired' ? '31 Jul 2027' : item.validUntil } : item))
    notify(card?.status === 'Expired' ? `Renewed card for ${card.name}` : `Approved card for ${card?.name || 'student'}`)
  }
  const rejectCard = (id) => {
    const card = cards.find(item => item.id === id)
    setCards(current => current.map(item => item.id === id ? { ...item, status: 'Pending Approval' } : item))
    notify(`Card for ${card?.name || 'student'} sent back for corrections`)
  }
  const printReady = () => {
    const ready = cards.filter(card => card.status === 'Ready to Print')
    if (!ready.length) {
      notify('No approved cards are waiting in the print queue')
      return
    }
    setCards(current => current.map(card => card.status === 'Ready to Print' ? { ...card, status: 'Printed', issuedOn: new Date().toLocaleDateString(), printCount: (card.printCount || 0) + 1 } : card))
    notify(`Printing ${ready.length} approved card${ready.length > 1 ? 's' : ''}`)
  }

  const queue = () => {
    setStatus('Ready to Print')
    notify(`${cards.filter(card => card.status === 'Ready to Print').length} cards in the print queue`)
  }

  return (
    <div className="sc-page bg-slate-50">
      <PageHeader title="Student ID Cards" subtitle="Review digital card previews and manage approval and print queues" icon={CreditCard}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={queue}><Clock size={15} /> Print queue</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={printReady}><Printer size={15} /> Print ready cards</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Student Cards', value: cards.length, icon: CreditCard, tone: 'navy', note: 'Current card registry' },
        { label: 'Printed & Issued', value: cards.filter(card => card.status === 'Printed').length, icon: CheckCircle2, tone: 'green', note: `${cards.reduce((sum, card) => sum + card.printCount, 0)} total print jobs` },
        { label: 'Ready to Print', value: cards.filter(card => card.status === 'Ready to Print').length, icon: Printer, tone: 'blue', note: 'Approved card artwork' },
        { label: 'Needs Attention', value: cards.filter(card => ['Pending Approval', 'Expired'].includes(card.status)).length, icon: AlertTriangle, tone: 'amber', note: 'Approval or renewal required' },
      ]} />

      <div className="sc-filter-section">
        <h3 className="flex items-center gap-2"><Filter size={14} /> Card directory</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-12">
          <SearchInput value={search} onChange={setSearch} placeholder="Search student or ID number..." className="lg:col-span-4" />
          <select value={program} onChange={event => setProgram(event.target.value)} className={`${inputClass} lg:col-span-3`}><option>All Programs</option>{programs.map(item => <option key={item}>{item}</option>)}</select>
          <select value={status} onChange={event => setStatus(event.target.value)} className={`${inputClass} lg:col-span-3`}><option>All Statuses</option>{['Printed', 'Ready to Print', 'Pending Approval', 'Expired'].map(item => <option key={item}>{item}</option>)}</select>
          <div className="flex gap-2 lg:col-span-2"><button onClick={() => setView('grid')} className={`sc-btn sc-btn-sm flex-1 ${view === 'grid' ? 'sc-btn-primary' : 'sc-btn-outline'}`} title="Card previews"><LayoutGrid size={15} /></button><button onClick={() => setView('list')} className={`sc-btn sc-btn-sm flex-1 ${view === 'list' ? 'sc-btn-primary' : 'sc-btn-outline'}`} title="List view"><List size={15} /></button></div>
        </div>
      </div>

      {isLoading ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading ID cards…</div> : view === 'grid' ? filteredCards.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredCards.map(card => (
            <article key={card.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="bg-slate-800 p-4 text-white">
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600"><GraduationCap size={20} /></div><div><p className="text-sm font-bold tracking-wide">SMART CAMPUS</p><p className="text-[9px] uppercase tracking-[0.2em] text-slate-300">Student Identity Card</p></div></div><span className="font-mono text-[10px] text-slate-400">{card.issuer?.academicYear || '2026/27'}</span></div>
              </div>
              <div className="relative p-5">
                <div className="absolute inset-y-0 left-0 w-1 bg-blue-600" />
                <div className="flex gap-4">
                  <InitialAvatar name={card.name} initials={card.initials} className="h-20 w-20 rounded-lg bg-[var(--sc-accent-soft)] text-xl text-[var(--sc-accent)] ring-2 ring-[var(--sc-border)]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-bold text-slate-800">{card.name}</p>
                    <p className="mt-1 font-mono text-xs font-semibold text-blue-600">{card.idNo || card.studentId}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                      <div><p className="text-slate-400">ROLL NO</p><p className="mt-0.5 font-semibold text-slate-700">{card.rollNo || '—'}</p></div>
                      <div><p className="text-slate-400">PROGRAM</p><p className="mt-0.5 font-semibold text-slate-700">{card.program}</p></div>
                      <div><p className="text-slate-400">SECTION</p><p className="mt-0.5 font-semibold text-slate-700">{card.section || '—'}</p></div>
                      <div><p className="text-slate-400">BLOOD GROUP</p><p className="mt-0.5 font-semibold text-slate-700">{card.bloodGroup || card.blood || '—'}</p></div>
                      <div><p className="text-slate-400">DATE OF BIRTH</p><p className="mt-0.5 font-semibold text-slate-700">{card.dob || '—'}</p></div>
                      <div><p className="text-slate-400">VALID UNTIL</p><p className="mt-0.5 font-semibold text-slate-700">{card.validUntil}</p></div>
                      <div className="col-span-2"><p className="text-slate-400">ADDRESS</p><p className="mt-0.5 font-semibold text-slate-700">{card.address || '—'}</p></div>
                      <div className="col-span-2"><p className="text-slate-400">MOBILE</p><p className="mt-0.5 font-semibold text-slate-700">{card.mobile || '—'}</p></div>
                    </div>
                  </div>
                  <div className="shrink-0 self-end rounded bg-white p-1"><QRCodeSVG value={card.qrUrl || card.qrData || JSON.stringify(card)} size={64} /></div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3"><div><StatusBadge status={card.status} /><p className="mt-1 text-[10px] text-slate-400">{card.issuedOn ? `Issued ${card.issuedOn} • ${card.printCount} print${card.printCount === 1 ? '' : 's'}` : 'Not issued yet'}</p></div>
                {card.status === 'Ready to Print' || card.status === 'Printed' ? <button onClick={() => printCard(card.id)} className="sc-btn sc-btn-primary sc-btn-sm"><Printer size={14} />{card.status === 'Printed' ? 'Reprint' : 'Print card'}</button> : <button onClick={() => advanceCard(card.id)} className="sc-btn sc-btn-outline sc-btn-sm"><ShieldCheck size={14} />{card.status === 'Expired' ? 'Renew card' : 'Approve card'}</button>}
              </div>
            </article>
          ))}
        </div>
      ) : <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">No ID cards match the selected filters.</div> : (
        <div className="sc-table-wrap overflow-x-auto"><table className="sc-table min-w-[1000px]"><thead><tr><th>Student</th><th>Student ID</th><th>Program</th><th>Valid Until</th><th>Issued On</th><th>Prints</th><th>Status</th><th>Action</th></tr></thead><tbody>
          {filteredCards.map(card => <tr key={card.id}><td><div className="flex items-center gap-2"><InitialAvatar name={card.name} initials={card.initials} /><span className="font-semibold text-slate-800">{card.name}</span></div></td><td className="font-mono text-xs font-semibold text-blue-600">{card.idNo || card.studentId}</td><td><p className="text-xs font-semibold text-slate-700">{card.program}</p><p className="text-xs text-slate-400">{card.section}</p></td><td className="text-xs text-slate-600">{card.validUntil}</td><td className="text-xs text-slate-600">{card.issuedOn || '—'}</td><td className="text-xs font-semibold text-slate-700">{card.printCount}</td><td><StatusBadge status={card.status} /></td><td><RowActions actions={[
            { icon: Printer, label: card.status === 'Printed' ? 'Reprint' : 'Print', tone: 'edit', hidden: !['Ready to Print', 'Printed'].includes(card.status), onClick: () => printCard(card.id) },
            { icon: ShieldCheck, label: card.status === 'Expired' ? 'Renew' : 'Approve', tone: 'success', hidden: ['Ready to Print', 'Printed'].includes(card.status), onClick: () => advanceCard(card.id) },
            { icon: XCircle, label: 'Send back for corrections', tone: 'danger', hidden: card.status !== 'Ready to Print', onClick: () => rejectCard(card.id) },
          ]} /></td></tr>)}
          {filteredCards.length === 0 && <TableEmpty colSpan={8} />}
        </tbody></table></div>
      )}
      <Toast message={toast} />
    </div>
  )
}
