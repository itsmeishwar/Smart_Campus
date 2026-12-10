import { useEffect, useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { CalendarDays, GraduationCap, Mail, MapPin, Phone, Save, User } from 'lucide-react'
import { PageHeader, Panel, StatusBadge, inputClass } from '../admin/modules/_shared'
import { getMyProfile, updateMyProfile } from '../../api/students'

const empty = { name: '', email: '', phone: '', address: '', dob: '', blood: '' }

export default function Profile() {
  const { data: profile, isLoading } = useQuery({ queryKey: ['me'], queryFn: getMyProfile })
  const [form, setForm] = useState(empty)
  const [saved, setSaved] = useState('')

  useEffect(() => {
    if (profile) setForm({
      name: profile.name || '', email: profile.email || '', phone: profile.phone || '',
      address: profile.address || '', dob: profile.dob || '', blood: profile.blood || '',
    })
  }, [profile])

  const save = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: () => { setSaved('Profile updated successfully.'); setTimeout(() => setSaved(''), 2500) },
    onError: (e) => setSaved(e?.response?.data?.detail?.message || 'Could not update profile'),
  })

  const onChange = (key, value) => { setForm(prev => ({ ...prev, [key]: value })); setSaved('') }
  const submit = (e) => { e.preventDefault(); save.mutate(form) }

  const initial = (form.name || 'S').charAt(0).toUpperCase()

  return (
    <div className="sc-page">
      <PageHeader title="My Profile" subtitle="Manage your personal information and account settings" icon={User} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Profile overview" subtitle="Student account details" bodyClass="p-5">
          <div className="flex flex-col items-center text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-slate-900 text-2xl font-extrabold text-white">{initial}</div>
            <h3 className="mt-4 text-lg font-extrabold text-slate-800">{form.name || 'Student'}</h3>
            <p className="text-sm text-slate-500">{profile ? `${profile.program} • ${profile.section}` : '—'}</p>
            <div className="mt-3"><StatusBadge status={profile?.active ? 'Active Student' : 'Inactive'} tone={profile?.active ? 'green' : 'danger'} /></div>
          </div>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex items-center gap-3 text-slate-600"><Mail size={15} className="text-slate-400" /> {form.email || '—'}</div>
            <div className="flex items-center gap-3 text-slate-600"><Phone size={15} className="text-slate-400" /> {form.phone || '—'}</div>
            <div className="flex items-center gap-3 text-slate-600"><MapPin size={15} className="text-slate-400" /> {form.address || '—'}</div>
            <div className="flex items-center gap-3 text-slate-600"><CalendarDays size={15} className="text-slate-400" /> DOB: {form.dob || '—'}</div>
            <div className="flex items-center gap-3 text-slate-600"><GraduationCap size={15} className="text-slate-400" /> Roll: {profile?.rollNo || '—'} • Adm: {profile?.admNo || '—'}</div>
          </div>
        </Panel>

        <Panel title="Personal information" subtitle="Update your contact details" className="xl:col-span-2" bodyClass="p-5">
          {isLoading ? <p className="py-8 text-center text-slate-500">Loading profile…</p> : (
            <form onSubmit={submit}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Full name</span><input value={form.name} onChange={e => onChange('name', e.target.value)} className={inputClass} /></label>
                <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Email</span><input type="email" value={form.email} onChange={e => onChange('email', e.target.value)} className={inputClass} /></label>
                <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Phone</span><input value={form.phone} onChange={e => onChange('phone', e.target.value)} className={inputClass} /></label>
                <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Date of birth</span><input type="date" value={form.dob} onChange={e => onChange('dob', e.target.value)} className={inputClass} /></label>
                <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">Blood group</span><input value={form.blood} onChange={e => onChange('blood', e.target.value)} className={inputClass} /></label>
                <label className="block md:col-span-2"><span className="mb-1.5 block text-xs font-bold text-slate-700">Address</span><input value={form.address} onChange={e => onChange('address', e.target.value)} className={inputClass} /></label>
              </div>
              <div className="mt-5 flex items-center gap-3">
                <button type="submit" disabled={save.isPending} className="sc-btn sc-btn-primary"><Save size={15} /> {save.isPending ? 'Saving…' : 'Save changes'}</button>
                {saved && <span className="text-sm font-medium text-emerald-600">{saved}</span>}
              </div>
            </form>
          )}
        </Panel>
      </div>
    </div>
  )
}
