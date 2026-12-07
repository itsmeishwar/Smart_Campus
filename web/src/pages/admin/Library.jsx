import { useState } from 'react'
import { Book, Plus, Eye, Edit, Trash2 } from 'lucide-react'

export default function Library() {
  const [viewMode, setViewMode] = useState('grid')

  const books = [
    { id: 'LIB-00001', title: 'Basic Mathematics - Grade 1', author: 'R. Sharma', category: 'Mathematics', shelf: 'M-1', total: 5, available: 4, cover: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&q=80' },
    { id: 'LIB-00002', title: 'English Reader - Level 1', author: 'P. Collins', category: 'English', shelf: 'E-2', total: 6, available: 6, cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80' },
    { id: 'LIB-00004', title: 'Fun with Computers', author: 'S. Iyer', category: 'Computer Science', shelf: 'C-4', total: 3, available: 3, cover: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&q=80' },
    { id: 'LIB-00006', title: 'Atlas for Young Learners', author: 'Geo Press', category: 'Reference', shelf: 'R-2', total: 2, available: 2, cover: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&q=80' },
    { id: 'LIB-00009', title: 'Drawing & Craft Ideas', author: 'M. Das', category: 'Art & Craft', shelf: 'A-1', total: 4, available: 4, cover: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&q=80' },
    { id: 'LIB-00010', title: 'General Knowledge Today', author: 'Quiz Works', category: 'GK', shelf: 'G-2', total: 5, available: 5, cover: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&q=80' },
  ]

  return (
    <div className="sc-page">
      <div className="sc-page-header">
        <div>
          <h1 className="sc-page-title flex items-center gap-2">
            <Book size={20} className="text-blue-600" />
            Library — Books Catalog
          </h1>
          <p className="sc-page-subtitle">Manage institution books and catalog</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')} className="sc-btn sc-btn-outline sc-btn-sm">
            {viewMode === 'grid' ? 'Table View' : 'Grid View'}
          </button>
          <button className="sc-btn sc-btn-primary sc-btn-sm">
            <Plus size={16} /> Add Book
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="sc-stat-grid">
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-slate-900 text-white">
            <Book size={20} />
          </div>
          <div>
            <div className="sc-stat-value">10</div>
            <div className="sc-stat-label">Titles</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-blue-600 text-white">
            <Book size={20} />
          </div>
          <div>
            <div className="sc-stat-value">45</div>
            <div className="sc-stat-label">Total Copies</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-emerald-600 text-white">
            <Book size={20} />
          </div>
          <div>
            <div className="sc-stat-value">43</div>
            <div className="sc-stat-label">Available</div>
          </div>
        </div>
        <div className="sc-stat-card">
          <div className="sc-stat-icon bg-amber-500 text-white">
            <Book size={20} />
          </div>
          <div>
            <div className="sc-stat-value">2</div>
            <div className="sc-stat-label">Issued Out</div>
          </div>
        </div>
      </div>

      {/* Overdue alert */}
      <div className="sc-alert">
        <span className="font-semibold">⚠️ 1 book(s) overdue</span> — fine accruing so far: ₹30 (at ₹5/day).
        <button className="ml-auto bg-red-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-red-700">
          View Overdue Books
        </button>
      </div>

      {/* Grid or Table */}
      {viewMode === 'grid' ? (
        <div className="sc-card-grid">
          {books.map((b) => (
            <div key={b.id} className="sc-card">
              <div className="h-44 bg-slate-800 relative overflow-hidden">
                <img src={b.cover} alt={b.title} className="w-full h-full object-cover opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex flex-col justify-end p-3">
                  <h3 className="font-bold text-white text-sm leading-snug">{b.title}</h3>
                  <p className="text-xs text-slate-300">{b.author}</p>
                </div>
              </div>
              <div className="sc-card-body">
                <div className="text-xs text-slate-400 mb-1">{b.id} • Shelf {b.shelf}</div>
                <div className="text-xs font-medium text-slate-600 mb-2">{b.category}</div>
                <div className="sc-card-available">{b.available} OF {b.total} AVAILABLE</div>
              </div>
              <div className="sc-card-footer">
                <button className="sc-btn sc-btn-outline sc-btn-sm flex-1 mr-2">Issue</button>
                <button className="p-1 text-slate-400 hover:text-slate-600"><Edit size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead>
              <tr>
                <th>TAG</th>
                <th>BOOK TITLE</th>
                <th>AUTHOR</th>
                <th>CATEGORY</th>
                <th>SHELF</th>
                <th>AVAILABLE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id}>
                  <td className="font-mono text-xs text-blue-600">{b.id}</td>
                  <td className="font-semibold text-slate-800">{b.title}</td>
                  <td>{b.author}</td>
                  <td><span className="sc-badge sc-badge-info">{b.category}</span></td>
                  <td>{b.shelf}</td>
                  <td><span className="sc-badge sc-badge-success">{b.available} / {b.total}</span></td>
                  <td>
                    <div className="sc-actions">
                      <button className="bg-slate-100 text-slate-600 hover:bg-slate-200"><Eye size={14} /></button>
                      <button className="bg-blue-50 text-blue-600 hover:bg-blue-100"><Edit size={14} /></button>
                      <button className="bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

