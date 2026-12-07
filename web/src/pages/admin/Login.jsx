import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useQueryClient } from '@tanstack/react-query'
export default function Login() {
  const { login } = useAuth(); const nav = useNavigate(); const qc = useQueryClient()
  const onRoleChange = (r) => { setRole(r); setU(''); setP(''); setErr('') }
  const [role, setRole] = useState('ADMIN'); const [u, setU] = useState(''); const [p, setP] = useState(''); const [err, setErr] = useState(''); const [show, setShow] = useState(false)
  const submit = async (e) => { e.preventDefault(); try { const res = await login(u, p); qc.invalidateQueries(); if (res.user.role !== role) { setErr('Role mismatch'); return } nav(res.user.role === 'TEACHER' ? '/teacher' : res.user.role === 'STUDENT' ? '/student' : '/admin') } catch { setErr('Invalid credentials') } }
  return <div className="min-h-screen flex items-center justify-center bg-gray-100"><form onSubmit={submit} className="bg-white p-6 rounded shadow w-80"><h1 className="text-xl font-bold mb-4">Login</h1><label className="block text-sm mb-1">Role</label><select className="border w-full px-3 py-2 mb-3 rounded" value={role} onChange={(e) => onRoleChange(e.target.value)}><option value="ADMIN">Admin</option><option value="TEACHER">Teacher</option><option value="STUDENT">Student</option></select><label className="block text-sm mb-1">Username</label><input className="border w-full px-3 py-2 mb-3 rounded" value={u} onChange={(e) => setU(e.target.value)} /><label className="block text-sm mb-1">Password</label><div className="relative mb-3"><input type={show?"text":"password"} className="border w-full px-3 py-2 rounded" value={p} onChange={(e)=>setP(e.target.value)} /><button type="button" onClick={()=>setShow(!show)} className="absolute right-2 top-2 text-sm text-gray-500">{show?"Hide":"Show"}</button></div>{err && <p className="text-red-600 text-sm mb-2">{err}</p>}<button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition cursor-pointer">Login</button></form></div>
}


