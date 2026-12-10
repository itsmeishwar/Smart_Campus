import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BadgeCheck, GraduationCap, ShieldAlert, ShieldCheck } from 'lucide-react'
import { verifyCard } from '../api/idcards'

function Field({ label, value }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-800">{value || '—'}</p>
    </div>
  )
}

export default function VerifyIdCard() {
  const [params] = useSearchParams()
  const token = params.get('data') || ''
  const { data, isLoading, isError } = useQuery({
    queryKey: ['verify-id', token],
    queryFn: () => verifyCard(token),
    enabled: Boolean(token),
    retry: false,
  })

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.16)]">
        <div className="bg-slate-800 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-600">
              <GraduationCap size={22} />
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide">SMART CAMPUS</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-300">ID Card Verification</p>
            </div>
          </div>
        </div>

        {!token ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <ShieldAlert size={44} className="text-slate-300" />
            <p className="mt-4 font-semibold text-slate-800">No card data found</p>
            <p className="mt-1 text-sm text-slate-500">Scan a Smart Campus student ID QR code to view the verified profile.</p>
          </div>
        ) : isLoading ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">Verifying card…</div>
        ) : isError ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <ShieldAlert size={44} className="text-red-400" />
            <p className="mt-4 font-semibold text-slate-800">Verification failed</p>
            <p className="mt-1 text-sm text-slate-500">The verification service could not be reached. Please try again.</p>
          </div>
        ) : !data?.valid ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <ShieldAlert size={44} className="text-red-400" />
            <p className="mt-4 font-semibold text-slate-800">Invalid ID card</p>
            <p className="mt-1 text-sm text-slate-500">{data?.message || 'This QR code is invalid or has been tampered with.'}</p>
          </div>
        ) : (
          <>
            <div className="border-b border-slate-100 px-6 py-4">
              <div className="flex items-center gap-2 text-emerald-600">
                <BadgeCheck size={18} />
                <span className="text-sm font-semibold">Verified student</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{data.issuer?.name}{data.issuer?.academicYear ? ` • ${data.issuer.academicYear}` : ''}</p>
            </div>

            <div className="px-6 py-5">
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 text-xl font-bold text-blue-700 ring-4 ring-blue-50">
                  {data.student.name?.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '?'}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-lg font-bold text-slate-800">{data.student.name}</p>
                  <p className="font-mono text-xs font-semibold text-blue-600">{data.student.idNo}</p>
                  <span className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${data.student.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {data.student.status}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <Field label="Roll number" value={data.student.rollNo} />
                <Field label="Section" value={data.student.section} />
                <div className="col-span-2">
                  <Field label="Program" value={data.student.program} />
                </div>
                <Field label="Blood group" value={data.student.blood} />
                <Field label="Valid until" value={data.student.validUntil} />
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50 px-6 py-3 text-[11px] text-slate-500">
              <ShieldCheck size={14} className="text-emerald-500" />
              Signature verified with Smart Campus secure QR
            </div>
          </>
        )}
      </div>
    </div>
  )
}
