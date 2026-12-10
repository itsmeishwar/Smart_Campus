import { useMemo, useState } from 'react'
import { BarChart3, BookOpenCheck, CheckCircle2, Clock, FileQuestion, Filter, HelpCircle, PlayCircle, Plus, Target, Users } from 'lucide-react'
import { mockQuestionBank, mockQuizzes } from '../../../api/mock/modules'
import { PageHeader, Panel, ProgressBar, SearchInput, StatGrid, StatusBadge, TableEmpty, inputClass } from './_shared'

export default function QuizPractice() {
  const [tab, setTab] = useState('quizzes')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Statuses')

  const filteredQuizzes = useMemo(() => mockQuizzes.filter(quiz =>
    `${quiz.title} ${quiz.course} ${quiz.code}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || quiz.status === status),
  ), [search, status])
  const filteredQuestions = useMemo(() => mockQuestionBank.filter(question =>
    `${question.question} ${question.course} ${question.topic}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All Statuses' || question.status === status),
  ), [search, status])
  const totalAttempts = mockQuizzes.reduce((sum, quiz) => sum + quiz.attempts, 0)
  const averageScore = Math.round(mockQuizzes.filter(quiz => quiz.attempts).reduce((sum, quiz) => sum + quiz.averageScore, 0) / mockQuizzes.filter(quiz => quiz.attempts).length)

  return (
    <div className="sc-page">
      <PageHeader title="Quiz & Practice" subtitle="Create practice sets, monitor attempts, and maintain the question bank" icon={HelpCircle}>
        <button className="sc-btn sc-btn-outline sc-btn-sm" onClick={() => setTab('questions')}><FileQuestion size={15} /> Question bank</button>
        <button className="sc-btn sc-btn-primary sc-btn-sm" onClick={() => { setTab('quizzes'); setStatus('Draft') }}><Plus size={15} /> Create quiz</button>
      </PageHeader>

      <StatGrid items={[
        { label: 'Practice Quizzes', value: mockQuizzes.length, icon: BookOpenCheck, tone: 'navy', note: `${mockQuizzes.filter(quiz => quiz.status === 'Active').length} currently active` },
        { label: 'Question Bank', value: mockQuestionBank.length, icon: FileQuestion, tone: 'purple', note: 'Across all subjects' },
        { label: 'Total Attempts', value: totalAttempts, icon: Users, tone: 'blue', note: 'Student practice attempts' },
        { label: 'Average Score', value: `${averageScore}%`, icon: Target, tone: 'green', note: 'Across attempted quizzes' },
      ]} />

      <div className="mb-5 flex gap-2">
        <button onClick={() => { setTab('quizzes'); setStatus('All Statuses') }} className={`sc-btn sc-btn-sm ${tab === 'quizzes' ? 'sc-btn-dark' : 'sc-btn-outline'}`}><PlayCircle size={15} /> Practice quizzes</button>
        <button onClick={() => { setTab('questions'); setStatus('All Statuses') }} className={`sc-btn sc-btn-sm ${tab === 'questions' ? 'sc-btn-dark' : 'sc-btn-outline'}`}><FileQuestion size={15} /> Question bank</button>
      </div>

      {tab === 'quizzes' && (
        <Panel title="Featured practice sets" subtitle="Most recent student practice activity" className="mb-6" bodyClass="p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {mockQuizzes.slice(0, 3).map(quiz => (
              <article key={quiz.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-3"><span className="font-mono text-xs font-bold text-blue-600">{quiz.code}</span><StatusBadge status={quiz.difficulty} tone={quiz.difficulty === 'Easy' ? 'success' : quiz.difficulty === 'Hard' ? 'danger' : 'warning'} /></div>
                <h3 className="mt-2 text-sm font-bold text-slate-800">{quiz.title}</h3>
                <p className="mt-1 text-xs text-slate-500">{quiz.questions} questions • {quiz.duration} min • Due {quiz.dueDate}</p>
                <div className="mt-4"><div className="mb-2 flex justify-between text-xs"><span className="text-slate-500">Average score</span><span className="font-bold text-slate-700">{quiz.averageScore}%</span></div><ProgressBar value={quiz.averageScore} tone={quiz.averageScore >= 80 ? 'green' : 'blue'} /></div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500"><span className="flex items-center gap-1"><Users size={13} /> {quiz.attempts} attempts</span><StatusBadge status={quiz.status} /></div>
              </article>
            ))}
          </div>
        </Panel>
      )}

      <div className="sc-filter-section">
        <h3><Filter size={14} /> {tab === 'quizzes' ? 'Quiz filters' : 'Question filters'}</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <SearchInput value={search} onChange={setSearch} placeholder={tab === 'quizzes' ? 'Search quiz or course...' : 'Search question, topic, course...'} className="md:col-span-2" />
          <select value={status} onChange={event => setStatus(event.target.value)} className={inputClass}>
            <option>All Statuses</option>
            {(tab === 'quizzes' ? ['Active', 'Draft', 'Closed'] : ['Active', 'Review', 'Archived']).map(item => <option key={item}>{item}</option>)}
          </select>
        </div>
      </div>

      {tab === 'quizzes' ? (
        <div className="sc-table-wrap">
          <table className="sc-table min-w-[1050px]">
            <thead><tr><th>Quiz</th><th>Course</th><th>Questions</th><th>Duration</th><th>Attempts</th><th>Average Score</th><th>Due Date</th><th>Status</th></tr></thead>
            <tbody>
              {filteredQuizzes.map(quiz => <tr key={quiz.id}>
                <td><p className="font-semibold text-slate-800">{quiz.title}</p><p className="mt-1 font-mono text-xs text-blue-600">{quiz.id}</p></td>
                <td><p className="max-w-56 text-xs font-medium text-slate-700">{quiz.course}</p><p className="mt-1 text-xs text-blue-600">{quiz.code}</p></td>
                <td>{quiz.questions}</td><td><span className="flex items-center gap-1"><Clock size={13} />{quiz.duration} min</span></td><td>{quiz.attempts}</td>
                <td><div className="w-32"><ProgressBar value={quiz.averageScore} label={`${quiz.averageScore}%`} tone={quiz.averageScore >= 80 ? 'green' : 'blue'} /></div></td>
                <td>{quiz.dueDate}</td><td><StatusBadge status={quiz.status} /></td>
              </tr>)}
              {!filteredQuizzes.length && <TableEmpty colSpan={8} />}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="sc-table-wrap">
          <table className="sc-table min-w-[1150px]">
            <thead><tr><th>Question</th><th>Course / Topic</th><th>Type</th><th>Difficulty</th><th>Attempts</th><th>Avg. Score</th><th>Updated</th><th>Status</th></tr></thead>
            <tbody>
              {filteredQuestions.map(question => <tr key={question.id}>
                <td><p className="max-w-md font-medium text-slate-800">{question.question}</p><p className="mt-1 font-mono text-xs text-blue-600">{question.id}</p></td>
                <td><p className="font-mono text-xs font-semibold text-blue-600">{question.course}</p><p className="mt-1 text-xs text-slate-500">{question.topic}</p></td>
                <td><StatusBadge status={question.type} tone="info" /></td><td><StatusBadge status={question.difficulty} tone={question.difficulty === 'Easy' ? 'success' : question.difficulty === 'Hard' ? 'danger' : 'warning'} /></td>
                <td>{question.attempts}</td><td><span className="flex items-center gap-1 font-semibold"><BarChart3 size={14} className="text-blue-600" />{question.averageScore}%</span></td><td>{question.updated}</td><td><StatusBadge status={question.status} /></td>
              </tr>)}
              {!filteredQuestions.length && <TableEmpty colSpan={8} />}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-400"><CheckCircle2 size={14} className="text-emerald-500" /> Quiz attempts and scores shown here are demonstration data.</div>
    </div>
  )
}
