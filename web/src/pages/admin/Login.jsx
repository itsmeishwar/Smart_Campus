import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { BookOpen, CheckCircle2, Eye, EyeOff, GraduationCap, Lock, ShieldCheck, User, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { API_URL } from '../../api/client'
import logo from '../../assets/logo.png'

const demoAccounts = {
  ADMIN: { username: 'admin', password: 'admin123', label: 'Administrator', icon: ShieldCheck },
  TEACHER: { username: 'teacher', password: 'teacher123', label: 'Teacher', icon: Users },
  STUDENT: { username: 'student', password: 'student123', label: 'Student', icon: GraduationCap },
}

export default function Login() {
  const { login, logout } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [role, setRole] = useState('ADMIN')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const changeRole = nextRole => {
    setRole(nextRole)
    setUsername('')
    setPassword('')
    setError('')
  }

  const fillDemoAccount = () => {
    setUsername(demoAccounts[role].username)
    setPassword(demoAccounts[role].password)
    setError('')
  }

  const submit = async event => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const response = await login(username, password)
      if (response.user.role !== role) {
        logout()
        setError(`This account belongs to the ${response.user.role.toLowerCase()} portal. Please select the correct role.`)
        return
      }
      queryClient.invalidateQueries()
      navigate(response.user.role === 'TEACHER' ? '/teacher' : response.user.role === 'STUDENT' ? '/student' : '/admin')
    } catch (e) {
      if (e?.response?.status === 401) {
        setError('Invalid username or password. Try one of the demo accounts below.')
      } else if (!e?.response) {
        setError(`Cannot connect to the backend server at ${API_URL}. Start it first — run .\\start-all.ps1 from the project root (or start the backend in backend/), then try again. Your username/password were not checked.`)
      } else {
        setError(`Login failed (server error ${e.response.status}). Please try again in a moment.`)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f7fb] p-4 sm:p-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.12)] lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden overflow-hidden bg-slate-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Smart Campus Logo" className="h-12 w-auto drop-shadow-lg" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }} />
              <div><p className="text-lg font-extrabold">Smart Campus</p><p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400">Institute portal</p></div>
            </div>
            <h1 className="mt-14 max-w-sm text-4xl font-extrabold leading-tight tracking-tight">One campus.<br /><span className="text-blue-400">Every connection.</span></h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">Manage academics, attendance, learning resources, and student success from one unified workspace.</p>
          </div>
          <div className="relative space-y-4">
            {['Secure role-based access', 'Real-time campus insights', 'Built for administrators, teachers, and students'].map(item => <div key={item} className="flex items-center gap-3 text-sm text-slate-300"><span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500/15 text-emerald-400"><CheckCircle2 size={14} /></span>{item}</div>)}
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mb-8 lg:hidden"><div className="flex items-center gap-3"><img src={logo} alt="Smart Campus Logo" className="h-11 w-auto" /><div><p className="font-extrabold text-slate-900">Smart Campus</p><p className="text-xs text-slate-400">Institute portal</p></div></div></div>
          <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Welcome back</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">Sign in to your account</h2><p className="mt-2 text-sm text-slate-500">Choose your portal and enter your credentials.</p></div>

          <div className="mb-6 grid grid-cols-3 gap-2">
            {Object.entries(demoAccounts).map(([key, account]) => (
              <button type="button" key={key} onClick={() => changeRole(key)} className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-xs font-bold transition ${role === key ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-100' : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'}`}>
                <account.icon size={19} />{account.label}
              </button>
            ))}
          </div>

          <form onSubmit={submit}>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Username</label>
            <div className="relative mb-4"><User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input className="sc-input h-11 pl-10" autoComplete="username" value={username} onChange={event => setUsername(event.target.value)} placeholder={`Enter ${demoAccounts[role].label.toLowerCase()} username`} required /></div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Password</label>
            <div className="relative mb-4"><Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input type={showPassword ? 'text' : 'password'} className="sc-input h-11 pl-10 pr-11" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter your password" required /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700">{error}</div>}
            <button disabled={submitting} className="sc-btn sc-btn-primary h-11 w-full">{submitting ? 'Signing in...' : `Sign in as ${demoAccounts[role].label}`}</button>
          </form>

          <div className="my-5 flex items-center gap-3"><div className="h-px flex-1 bg-slate-200" /><span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Demo access</span><div className="h-px flex-1 bg-slate-200" /></div>
          <button type="button" onClick={fillDemoAccount} className="sc-btn sc-btn-outline w-full"><BookOpen size={15} /> Fill {demoAccounts[role].label.toLowerCase()} demo credentials</button>
          <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">Demo: admin / admin123 • teacher / teacher123 • student / student123</p>
        </div>
      </div>
    </div>
  )
}
