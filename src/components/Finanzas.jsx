import { useState } from 'react'

const CATEGORIAS_INGRESOS = ['Servicios', 'Consultoría', 'Diseño', 'Marketing', 'Soporte', 'Producto', 'Otro']
const CATEGORIAS_GASTOS = ['Software', 'Infraestructura', 'Marketing', 'Personal', 'Equipamiento', 'Servicios profesionales', 'Impuestos', 'Otro']

const EMPTY_INGRESO = { monto: '', fecha: new Date().toISOString().split('T')[0], concepto: '', categoria: 'Servicios', clienteFuente: '' }
const EMPTY_GASTO = { monto: '', fecha: new Date().toISOString().split('T')[0], concepto: '', categoria: 'Software', proveedor: '', recibo: '' }

const fmt = (n) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(Number(n) || 0)

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-[#0f1e36] border border-slate-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function IngresoForm({ initial, clientes, onSave, onCancel }) {
  const [form, setForm] = useState(initial || EMPTY_INGRESO)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const inputCls = "w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-colors"

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Monto (MXN) *</label>
          <input required type="number" min="0" step="0.01" className={inputCls} value={form.monto} onChange={e => set('monto', e.target.value)} placeholder="0.00" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Fecha *</label>
          <input required type="date" className={inputCls} value={form.fecha} onChange={e => set('fecha', e.target.value)} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Concepto *</label>
          <input required className={inputCls} value={form.concepto} onChange={e => set('concepto', e.target.value)} placeholder="Descripción del ingreso" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Categoría</label>
          <select className={inputCls} value={form.categoria} onChange={e => set('categoria', e.target.value)}>
            {CATEGORIAS_INGRESOS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Cliente / Fuente</label>
          <input className={inputCls} list="clientes-list" value={form.clienteFuente} onChange={e => set('clienteFuente', e.target.value)} placeholder="Nombre del cliente" />
          <datalist id="clientes-list">
            {clientes.map(c => <option key={c.id} value={c.nombre} />)}
          </datalist>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 px-4 py-2 text-sm text-slate-400 border border-slate-600 rounded-lg hover:border-slate-500 transition-colors">
          Cancelar
        </button>
        <button type="submit" className="flex-1 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors">
          Guardar
        </button>
      </div>
    </form>
  )
}

function GastoForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || EMPTY_GASTO)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const inputCls = "w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-colors"

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Monto (MXN) *</label>
          <input required type="number" min="0" step="0.01" className={inputCls} value={form.monto} onChange={e => set('monto', e.target.value)} placeholder="0.00" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Fecha *</label>
          <input required type="date" className={inputCls} value={form.fecha} onChange={e => set('fecha', e.target.value)} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Concepto *</label>
          <input required className={inputCls} value={form.concepto} onChange={e => set('concepto', e.target.value)} placeholder="Descripción del gasto" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Categoría</label>
          <select className={inputCls} value={form.categoria} onChange={e => set('categoria', e.target.value)}>
            {CATEGORIAS_GASTOS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Proveedor</label>
          <input className={inputCls} value={form.proveedor} onChange={e => set('proveedor', e.target.value)} placeholder="Nombre del proveedor" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Recibo adjunto</label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xml"
            onChange={e => set('recibo', e.target.files[0]?.name || '')}
            className="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-600/20 file:text-blue-400 hover:file:bg-blue-600/30 cursor-pointer"
          />
          {form.recibo && <p className="text-xs text-slate-500 mt-1">Archivo: {form.recibo}</p>}
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 px-4 py-2 text-sm text-slate-400 border border-slate-600 rounded-lg hover:border-slate-500 transition-colors">
          Cancelar
        </button>
        <button type="submit" className="flex-1 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors">
          Guardar
        </button>
      </div>
    </form>
  )
}

function DeleteConfirm({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-[#0f1e36] border border-slate-700 rounded-2xl p-6 w-full max-w-sm text-center">
        <div className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-base font-semibold text-white mb-2">Eliminar registro</h3>
        <p className="text-sm text-slate-400 mb-5">Esta acción no se puede deshacer.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2 text-sm border border-slate-600 text-slate-400 rounded-lg hover:border-slate-500 transition-colors">
            Cancelar
          </button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2 text-sm font-medium bg-rose-600 text-white rounded-lg hover:bg-rose-500 transition-colors">
            Eliminar
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Finanzas({ ingresos, setIngresos, gastos, setGastos, clientes }) {
  const [tab, setTab] = useState('ingresos')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [search, setSearch] = useState('')

  const isIngresos = tab === 'ingresos'
  const data = isIngresos ? ingresos : gastos
  const setData = isIngresos ? setIngresos : setGastos

  const filtered = data.filter(r => {
    if (!search) return true
    const q = search.toLowerCase()
    return r.concepto?.toLowerCase().includes(q) ||
      r.categoria?.toLowerCase().includes(q) ||
      (isIngresos ? r.clienteFuente : r.proveedor)?.toLowerCase().includes(q)
  })

  const total = data.reduce((s, r) => s + Number(r.monto), 0)
  const totalFiltered = filtered.reduce((s, r) => s + Number(r.monto), 0)

  const handleSave = (form) => {
    if (editing) {
      setData(data.map(r => r.id === editing.id ? { ...editing, ...form } : r))
      setEditing(null)
    } else {
      setData([{ ...form, id: Date.now().toString() }, ...data])
    }
    setShowForm(false)
  }

  const handleDelete = (id) => {
    setData(data.filter(r => r.id !== id))
    setDeleteId(null)
  }

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-1 bg-slate-800/60 rounded-xl p-1 w-fit">
        {['ingresos', 'gastos'].map(t => (
          <button
            key={t}
            onClick={() => { setTab(t); setSearch('') }}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              tab === t
                ? t === 'ingresos'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-amber-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-[#0f1e36] border border-slate-700/50 rounded-xl px-4 py-3">
          <p className="text-xs text-slate-500">Total {isIngresos ? 'ingresos' : 'gastos'}</p>
          <p className={`text-xl font-bold mt-0.5 ${isIngresos ? 'text-emerald-400' : 'text-amber-400'}`}>{fmt(total)}</p>
        </div>
        <div className="bg-[#0f1e36] border border-slate-700/50 rounded-xl px-4 py-3">
          <p className="text-xs text-slate-500">Registros</p>
          <p className="text-xl font-bold mt-0.5 text-slate-200">{data.length}</p>
        </div>
        <div className="bg-[#0f1e36] border border-slate-700/50 rounded-xl px-4 py-3 hidden sm:block">
          <p className="text-xs text-slate-500">Filtrado</p>
          <p className="text-xl font-bold mt-0.5 text-slate-200">{fmt(totalFiltered)}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={isIngresos ? 'Buscar por concepto, categoría, cliente...' : 'Buscar por concepto, categoría, proveedor...'}
          className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 w-full sm:w-72"
        />
        <button
          onClick={() => { setEditing(null); setShowForm(true) }}
          className={`flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
            isIngresos ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-amber-600 hover:bg-amber-500'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {isIngresos ? 'Nuevo ingreso' : 'Nuevo gasto'}
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#0f1e36] border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/50">
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide">Concepto</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide hidden sm:table-cell">Categoría</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide hidden md:table-cell">
                  {isIngresos ? 'Cliente / Fuente' : 'Proveedor'}
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide hidden lg:table-cell">Fecha</th>
                {!isIngresos && (
                  <th className="text-center px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide hidden md:table-cell">Recibo</th>
                )}
                <th className="text-right px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide">Monto</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    No hay registros
                  </td>
                </tr>
              ) : [...filtered].sort((a, b) => b.fecha.localeCompare(a.fecha)).map(r => (
                <tr key={r.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-100">{r.concepto}</p>
                    <p className="text-xs text-slate-500 sm:hidden">{r.categoria}</p>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs px-2 py-1 rounded-md bg-slate-700/60 text-slate-300">{r.categoria}</span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-slate-400 text-xs">
                    {isIngresos ? r.clienteFuente || '—' : r.proveedor || '—'}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-slate-400 text-xs">
                    {new Date(r.fecha + 'T12:00:00').toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  {!isIngresos && (
                    <td className="px-4 py-3 text-center hidden md:table-cell">
                      {r.recibo ? (
                        <span className="text-xs text-blue-400 flex items-center justify-center gap-1">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                          </svg>
                          {r.recibo}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-600">—</span>
                      )}
                    </td>
                  )}
                  <td className="px-4 py-3 text-right">
                    <span className={`font-semibold ${isIngresos ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {isIngresos ? '+' : '-'}{fmt(r.monto)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => { setEditing(r); setShowForm(true) }}
                        className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setDeleteId(r.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form modal */}
      {showForm && (
        <Modal
          title={editing ? `Editar ${isIngresos ? 'ingreso' : 'gasto'}` : `Nuevo ${isIngresos ? 'ingreso' : 'gasto'}`}
          onClose={() => setShowForm(false)}
        >
          {isIngresos
            ? <IngresoForm initial={editing} clientes={clientes} onSave={handleSave} onCancel={() => setShowForm(false)} />
            : <GastoForm initial={editing} onSave={handleSave} onCancel={() => setShowForm(false)} />
          }
        </Modal>
      )}

      {/* Delete confirm */}
      {deleteId && <DeleteConfirm onConfirm={() => handleDelete(deleteId)} onCancel={() => setDeleteId(null)} />}
    </div>
  )
}
