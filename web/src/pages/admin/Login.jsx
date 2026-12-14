import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Eye, EyeOff, GraduationCap, Lock, ShieldCheck, User, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import BrandLogo from '../../components/BrandLogo'

const demoAccounts = {
  ADMIN: { username: 'admin', password: 'admin123', label: 'Administrator', icon: ShieldCheck },
  TEACHER: { username: 'teacher', password: 'teacher123', label: 'Teacher', icon: Users },
  STUDENT: { username: 'student', password: 'student123', label: 'Student', icon: GraduationCap },
}

export default function Login() {
  const { login, logout } = useAuth()
  const { palette, mode } = useTheme()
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
      setError(e?.message === 'Invalid credentials'
        ? 'Invalid username or password. Try one of the demo accounts below.'
        : 'Sign-in failed. Make sure the backend is running (npm run dev in the project root), then try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-[var(--sc-bg)]">
      {/* Brand panel — flat solid colour, no gradient or glow */}
      <aside className="hidden w-[44%] flex-col justify-between border-r border-[var(--sc-border)] p-12 lg:flex" style={{ backgroundColor: 'var(--sc-primary)' }}>
        <BrandLogo size="lg" name="Smart Campus" subtitle="Institute portal" onDark />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--sc-on-primary)] opacity-55">Unified campus workspace</p>
          <h1 className="mt-4 max-w-sm text-[34px] font-extrabold leading-[1.15] tracking-tight text-[var(--sc-on-primary)]">
            One campus.<br />Every connection.
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-7 text-[var(--sc-on-primary)] opacity-65">
            Academics, attendance, learning resources and student success — managed from a single console.
          </p>
        </div>
        <div className="space-y-3">
          {['Role-based secure access', 'Real-time campus insights', 'Built for admins, teachers and students'].map(item => (
            <div key={item} className="flex items-center gap-3 text-[13px] text-[var(--sc-on-primary)] opacity-70">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sc-on-primary)] opacity-70" />
              {item}
            </div>
          ))}
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 lg:hidden">
            <BrandLogo size="md" name="Smart Campus" subtitle="Institute portal" />
          </div>

          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--sc-accent)]">Welcome back</p>
          <h2 className="mt-2 text-[26px] font-extrabold tracking-tight text-[var(--sc-text-strong)]">Sign in to your account</h2>
          <p className="mt-2 text-[13px] text-[var(--sc-text-muted)]">Choose your portal and enter your credentials.</p>

          <div className="mt-7 grid grid-cols-3 gap-2">
            {Object.entries(demoAccounts).map(([key, account]) => {
              const selected = role === key
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => changeRole(key)}
                  aria-pressed={selected}
                  className={`flex flex-col items-center gap-2 rounded-lg border px-2 py-3 text-[11px] font-bold transition ${selected
                    ? 'border-[var(--sc-accent)] bg-[var(--sc-accent-soft)] text-[var(--sc-accent)]'
                    : 'border-[var(--sc-border)] bg-[var(--sc-card)] text-[var(--sc-text-muted)] hover:border-[var(--sc-border-strong)] hover:text-[var(--sc-text)]'}`}
                >
                  <account.icon size={18} />
                  {account.label}
                </button>
              )
            })}
          </div>

          <form onSubmit={submit} className="mt-6">
            <label htmlFor="login-username" className="mb-1.5 block text-[11px] font-bold text-[var(--sc-text)]">Username</label>
            <div className="relative mb-4">
              <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--sc-text-faint)]" aria-hidden="true" />
              <input
                id="login-username"
                className="h-11 w-full rounded-lg border border-[var(--sc-border-strong)] bg-[var(--sc-card)] pl-10 pr-3 text-[13px] text-[var(--sc-text)] outline-none transition placeholder:text-[var(--sc-text-faint)] focus:border-[var(--sc-accent)]"
                autoComplete="username"
                value={username}
                onChange={event => setUsername(event.target.value)}
                placeholder={`Enter ${demoAccounts[role].label.toLowerCase()} username`}
                required
              />
            </div>

            <label htmlFor="login-password" className="mb-1.5 block text-[11px] font-bold text-[var(--sc-text)]">Password</label>
            <div className="relative mb-4">
              <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--sc-text-faint)]" aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="h-11 w-full rounded-lg border border-[var(--sc-border-strong)] bg-[var(--sc-card)] pl-10 pr-11 text-[13px] text-[var(--sc-text)] outline-none transition placeholder:text-[var(--sc-text-faint)] focus:border-[var(--sc-accent)]"
                autoComplete="current-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[var(--sc-text-faint)] transition hover:text-[var(--sc-text)]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {error && <div role="alert" className="mb-4 rounded-lg border border-[var(--sc-danger-border)] bg-[var(--sc-danger-bg)] px-3 py-2.5 text-xs leading-5 text-[var(--sc-danger)]">{error}</div>}

            <button type="submit" disabled={submitting} className="sc-btn sc-btn-primary h-11 w-full">
              {submitting ? 'Signing in...' : <>Sign in as {demoAccounts[role].label} <ArrowRight size={15} /></>}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--sc-border)]" />
            <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[var(--sc-text-faint)]">Demo access</span>
            <div className="h-px flex-1 bg-[var(--sc-border)]" />
          </div>

          <button type="button" onClick={fillDemoAccount} className="sc-btn sc-btn-outline w-full">
            Fill {demoAccounts[role].label.toLowerCase()} demo credentials
          </button>

          <p className="mt-4 text-center text-[11px] leading-5 text-[var(--sc-text-faint)]">
            admin / admin123 • teacher / teacher123 • student / student123
          </p>
          <p className="mt-1 text-center text-[10px] uppercase tracking-[0.1em] text-[var(--sc-text-faint)]">
            {palette} theme • {mode} mode
          </p>
        </div>
      </main>
    </div>
  )
}
