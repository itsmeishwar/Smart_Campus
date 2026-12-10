import { Download, Printer, Ticket } from 'lucide-react'
import { mockStudentExams } from '../../../api/mock/modules'
import { PageHeader, Panel, StatGrid, StatusBadge } from '../../admin/modules/_shared'

export default function HallTickets() {
  const upcoming = mockStudentExams.filter(e => e.status === 'Upcoming')
  return (
    <div className="sc-page">
      <PageHeader title="Hall Tickets" subtitle="Download and view your exam hall tickets" icon={Ticket}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => window.print()}><Printer size={15} /> Print all</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Available Tickets', value: upcoming.length, icon: Ticket, tone: 'navy', note: 'For upcoming exams' },
        { label: 'Next Exam', value: upcoming[0]?.date?.slice(5) || '—', icon: Download, tone: 'blue', note: upcoming[0]?.course || 'No upcoming exam' },
        { label: 'Student', value: 'Aarav S.', icon: Ticket, tone: 'green', note: 'BSc CSIT • Sem IV' },
        { label: 'Status', value: 'Eligible', icon: Ticket, tone: 'purple', note: 'Attendance & fees cleared' },
      ]} />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {upcoming.map(exam => (
          <Panel key={exam.id} title={exam.course} subtitle={`${exam.exam} • ${exam.code}`} bodyClass="p-0">
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Hall Ticket</p>
                  <p className="mt-2 text-lg font-extrabold text-slate-800">Aarav Shrestha</p>
                  <p className="text-sm text-slate-500">Roll: CSIT-041 • BSc CSIT Sem IV A</p>
                </div>
                <StatusBadge status={exam.status} tone="blue" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-400">Date</p><p className="mt-1 font-semibold text-slate-800">{exam.date}</p></div>
                <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-400">Time</p><p className="mt-1 font-semibold text-slate-800">{exam.time}</p></div>
                <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-400">Room</p><p className="mt-1 font-semibold text-slate-800">{exam.room}</p></div>
                <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-400">Seat No.</p><p className="mt-1 font-semibold text-slate-800">{exam.seat}</p></div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
              <span className="font-mono text-xs text-slate-400">{exam.id}</span>
              <button className="sc-btn sc-btn-primary sc-btn-sm"><Download size={14} /> Download</button>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  )
}
