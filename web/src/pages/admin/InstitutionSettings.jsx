import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getInstitution, updateInstitution, resetDemoData } from '../../api/institution'
import { FormField } from '../../components'
export default function InstitutionSettings() {
  const { data } = useQuery({ queryKey: ['inst'], queryFn: getInstitution })
  const qc = useQueryClient()
  const [name, setName] = useState(data?.name || '')
  const save = useMutation({ mutationFn: () => updateInstitution({ name }), onSuccess: () => qc.invalidateQueries({ queryKey: ['inst'] }) })
  const reset = useMutation({ mutationFn: resetDemoData, onSuccess: () => { qc.invalidateQueries(); window.location.reload() } })
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Institution Settings</h1>
      <div className="bg-white rounded shadow p-4 mb-4">
        <FormField label="Institution name" value={name || data?.name || ''} onChange={(e) => setName(e.target.value)} />
        <button onClick={() => save.mutate()} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition cursor-pointer">Save</button>
      </div>
      <button onClick={() => reset.mutate()} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition cursor-pointer">Reset demo data</button>
    </div>
  )
}
