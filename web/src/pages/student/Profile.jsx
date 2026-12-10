import { useState } from 'react'
import { CalendarDays, GraduationCap, Lock, Mail, MapPin, Phone, Save, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { PageHeader, Panel, StatusBadge, inputClass } from '../admin/modules/_shared'

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    name: user?.name || 'Aarav Shrestha',
    email: 'aarav.s@student.sc.edu',
    phone: '+977-9811111111',
    address: 'Kathmandu, Nepal',
    dob: '2006-03-15',
  })
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' })
  const [saved, setSaved] = useState(false)

  const onChange = (key, value) => { setForm(prev => ({ ...prev, [key]: value })); setSaved(false) }
  const save = (e) => { e.preventDefault(); setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="sc-page">
      <PageHeader title="My Profile" subtitle="Manage your personal information and account settings" icon={User} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Profile overview" subtitle="Student account details" bodyClass="p-5">
          <div className="flex flex-col items-center text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-slate-900 text-2xl font-extrabold text-white">A</div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-800">{form.name}</h3>
            <p className="text-sm text-slate-500">BSc CSIT • Semester IV • Section A</p>
            <div className="mt-3"><StatusBadge status="Active Student" tone="green" /></div>
          </div>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex items-center gap-3 text-slate-600"><Mail size={15} className="text-slate-400" /> {form.email}</div>
            <div className="flex items-center gap-3 text-slate-600"><Phone size={15} className="text-slate-400" /> {form.phone}</div>
            <div className="flex items-center gap-3 text-slate-600"><MapPin size={15} className="text-slate-400" /> {form.address}</div>
            <div className="flex items-center gap-3 text-slate-600"><CalendarDays size={15} className="text-slate-400" /> DOB: {form.dob}</div>
            <div className="flex items-center gap-3 text-slate-600"><GraduationCap size={15} className="text-slate-400" /> Roll: CSIT-041 • Adm: 2024-00000001</div>
          </div>
        </Panel>

        <Panel title="Personal information" subtitle="Update your contact details" className="xl:col-span-2" bodyClass="p-5">
          <form onSubmit={save}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Full name</span><input value={form.name} onChange={e => onChange('name', e.target.value)} className={inputClass} /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Email</span><input type="email" value={form.email} onChange={e => onChange('email', e.target.value)} className={inputClass} /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Phone</span><input value={form.phone} onChange={e => onChange('phone', e.target.value)} className={inputClass} /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Date of birth</span><input type="date" value={form.dob} onChange={e => onChange('dob', e.target.value)} className={inputClass} /></label>
              <label className="block md:col-span-2"><span className="mb-1.5 block text-xs font-bold text-slate-700">Address</span><input value={form.address} onChange={e => onChange('address', e.target.value)} className={inputClass} /></label>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <button type="submit" className="sc-btn sc-btn-primary"><Save size={15} /> Save changes</button>
              {saved && <span className="text-sm font-medium text-emerald-600">Profile updated (demo).</span>}
            </div>
          </form>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Lock size={16} /> Change password</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Current password</span><input type="password" value={passwords.current} onChange={e => setPasswords(p=>({...p,current:e.target.value}))} className={inputClass} /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">New password</span><input type="password" value={passwords.next} onChange={e => setPasswords(p=>({...p,next:e.target.value}))} className={inputClass} /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Confirm password</span><input type="password" value={passwords.confirm} onChange={e => setPasswords(p=>({...p,confirm:e.target.value}))} className={inputClass} /></label>
            </div>
            <button type="button" className="sc-btn sc-btn-outline mt-4" onClick={() => setPasswords({ current:'', next:'', confirm:'' })}>Update password (demo)</button>
          </div>
        </Panel>
      </div>
    </div>
  )
}
