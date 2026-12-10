import { useMemo, useState } from 'react'
import { BookOpen, CalendarDays, CheckCircle2, ClipboardList, Clock, Eye, FileCheck2, Filter, MapPin, Plus, Users, X } from 'lucide-react'
import { mockExams } from '../../../api/mock/modules'
import { PageHeader, Panel, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from './_shared'

const statuses = ['All', 'Upcoming', 'Ongoing', 'Completed', 'Draft']

export default function Exams() {
  const [exams, setExams] = useState(mockExams)
  const [activeStatus, setActiveStatus] = useState('All')
  const [type, setType] = useState('All Types')
  const [search, setSearch] = useState('')
  const [selectedExam, setSelectedExam] = useState(null)

  const filteredExams = useMemo(() => {
    const query = search.toLowerCase()
    return exams.filter((exam) => {
      const matchesStatus = activeStatus === 'All' || exam.status === activeStatus
      const matchesType = type === 'All Types' || exam.type === type
      const matchesSearch = `${exam.title} ${exam.course} ${exam.code} ${exam.program} ${exam.examiner}`.toLowerCase().includes(query)
      return matchesStatus && matchesType && matchesSearch
    })
  }, [exams, activeStatus, type, search])

  const updateStatus = (id, status) => setExams((current) => current.map((exam) => exam.id === id ? { ...exam, status } : exam))
  const examTypes = [...new Set(mockExams.map((exam) => exam.type))]
  const upcoming = exams.filter((exam) => exam.status === 'Upcoming')

  return (
    <div className="sc-page bg-slate-50">
      <PageHeader title="Examination Management" subtitle="Coordinate exam schedules, venues, invigilators, and completion status" icon={ClipboardList}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => { setActiveStatus('All'); setType('All Types'); setSearch('') }}><CalendarDays size={15} /> Exam calendar</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => setActiveStatus('Draft')}><Plus size={15} /> Draft exams</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Total Exams', value: exams.length, icon: FileCheck2, tone: 'navy', note: 'Current examination cycle' },
        { label: 'Upcoming', value: upcoming.length, icon: CalendarDays, tone: 'blue', note: 'Published exam schedules' },
        { label: 'Students Scheduled', value: upcoming.reduce((sum, exam) => sum + exam.students, 0), icon: Users, tone: 'purple', note: 'Across upcoming exams' },
        { label: 'Completed', value: exams.filter((exam) => exam.status === 'Completed').length, icon: CheckCircle2, tone: 'green', note: 'Ready for result processing' },
      ]} />

      <Panel title="Next examinations" subtitle="Priority schedules for the coming week" className="mb-6" bodyClass="p-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {upcoming.slice(0, 3).map((exam, index) => (
            <article key={exam.id} className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className={`absolute inset-x-0 top-0 h-1 ${index === 0 ? 'bg-blue-600' : index === 1 ? 'bg-violet-500' : 'bg-emerald-500'}`} />
              <div className="flex items-start justify-between gap-2"><span className="font-mono text-xs font-semibold text-blue-600">{exam.code}</span><StatusBadge status={exam.type} tone="info" /></div>
              <h3 className="mt-3 text-sm font-bold text-slate-800">{exam.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{exam.program}</p>
              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <p className="flex items-center gap-2"><CalendarDays size={14} className="text-slate-400" /><span className="font-semibold">{exam.date}</span> • {exam.time}</p>
                <p className="flex items-center gap-2"><MapPin size={14} className="text-slate-400" />{exam.room}</p>
                <p className="flex items-center gap-2"><Users size={14} className="text-slate-400" />{exam.students} registered students</p>
              </div>
            </article>
          ))}
        </div>
      </Panel>

      <div className="sc-filter-section">
        <h3 className="flex items-center gap-2"><Filter size={14} /> Find exam schedules</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search exam, course, examiner..." className="md:col-span-2" />
          <select value={type} onChange={(event) => setType(event.target.value)} className={inputClass}>
            <option>All Types</option>{examTypes.map((examType) => <option key={examType}>{examType}</option>)}
          </select>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {statuses.map((status) => <button key={status} onClick={() => setActiveStatus(status)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeStatus === status ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{status}{status !== 'All' && ` (${exams.filter((exam) => exam.status === status).length})`}</button>)}
        </div>
      </div>

      <div className="sc-table-wrap overflow-x-auto">
        <table className="sc-table min-w-[1200px]">
          <thead><tr><th>Exam</th><th>Program</th><th>Date & Time</th><th>Venue</th><th>Examiner</th><th>Type</th><th>Students</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filteredExams.map((exam) => (
              <tr key={exam.id}>
                <td><p className="font-semibold text-slate-800">{exam.title}</p><p className="mt-0.5 font-mono text-xs text-blue-600">{exam.id} • {exam.code}</p></td>
                <td className="text-xs font-medium text-slate-600">{exam.program}</td>
                <td><p className="whitespace-nowrap text-xs font-semibold text-slate-700">{exam.date}</p><p className="mt-1 flex items-center gap-1 whitespace-nowrap text-xs text-slate-500"><Clock size={12} />{exam.time} • {exam.duration}</p></td>
                <td className="whitespace-nowrap text-xs text-slate-600">{exam.room}</td>
                <td className="text-xs text-slate-600">{exam.examiner}</td>
                <td><StatusBadge status={exam.type} tone="info" /></td>
                <td><span className="flex items-center gap-1 text-xs font-semibold text-slate-700"><Users size={13} className="text-slate-400" />{exam.students}</span></td>
                <td><StatusBadge status={exam.status} /></td>
                <td><div className="sc-actions">
                  <button title="View exam details" onClick={() => setSelectedExam(exam)} className="bg-slate-100 text-slate-600 hover:bg-slate-200"><Eye size={14} /></button>
                  {exam.status === 'Draft' && <button title="Publish schedule" onClick={() => updateStatus(exam.id, 'Upcoming')} className="bg-blue-50 text-blue-600 hover:bg-blue-100"><CheckCircle2 size={14} /></button>}
                  {exam.status === 'Ongoing' && <button title="Mark completed" onClick={() => updateStatus(exam.id, 'Completed')} className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100"><CheckCircle2 size={14} /></button>}
                </div></td>
              </tr>
            ))}
            {filteredExams.length === 0 && <TableEmpty colSpan={9} />}
          </tbody>
        </table>
      </div>

      {selectedExam && (
        <Panel title="Exam schedule details" subtitle={`${selectedExam.id} • ${selectedExam.title}`} className="mt-5" bodyClass="p-5" action={<button onClick={() => setSelectedExam(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={18} /></button>}>
          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div><p className="text-xs font-semibold uppercase text-slate-400">Course</p><p className="mt-1 font-semibold text-slate-800">{selectedExam.course}</p><p className="text-xs text-blue-600">{selectedExam.code}</p></div>
            <div><p className="text-xs font-semibold uppercase text-slate-400">Schedule</p><p className="mt-1 font-semibold text-slate-800">{selectedExam.date}</p><p className="text-xs text-slate-500">{selectedExam.time}</p></div>
            <div><p className="text-xs font-semibold uppercase text-slate-400">Venue & examiner</p><p className="mt-1 font-semibold text-slate-800">{selectedExam.room}</p><p className="text-xs text-slate-500">{selectedExam.examiner}</p></div>
            <div className="flex items-center gap-2"><BookOpen size={18} className="text-blue-600" /><span className="text-xs text-slate-600">{selectedExam.students} students • {selectedExam.duration}</span></div>
          </div>
        </Panel>
      )}
    </div>
  )
}
