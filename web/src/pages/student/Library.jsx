import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listBookmarks, addBookmark, removeBookmark } from '../../api/bookmarks'
const resources = [
  { id: 1, term: 'Sem 1', course: 'Programming', unit: 1, title: 'Intro PDF', link: '#' },
  { id: 2, term: 'Sem 1', course: 'Database', unit: 2, title: 'SQL Notes', link: '#' },
]
export default function Library() {
  const [search, setSearch] = useState('')
  const { data: bms } = useQuery({ queryKey: ['bookmarks'], queryFn: listBookmarks })
  const qc = useQueryClient()
  const add = useMutation({ mutationFn: addBookmark, onSuccess: () => qc.invalidateQueries({ queryKey: ['bookmarks'] }) })
  const rem = useMutation({ mutationFn: removeBookmark, onSuccess: () => qc.invalidateQueries({ queryKey: ['bookmarks'] }) })
  const filtered = resources.filter((r) => r.title.toLowerCase().includes(search.toLowerCase()))
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Library</h1>
      <input className="border rounded px-3 py-2 mb-4 w-full" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
      {filtered.map((r) => (
        <div key={r.id} className="bg-white rounded shadow p-3 mb-2 flex justify-between">
          <span>{r.term} / {r.course} / Unit {r.unit} - {r.title}</span>
          {bms?.includes(r.id)
            ? <button onClick={() => rem.mutate(r.id)} className="text-red-600 text-sm">Unbookmark</button>
            : <button onClick={() => add.mutate(r.id)} className="text-blue-600 text-sm">Bookmark</button>}
        </div>
      ))}
    </div>
  )
}
