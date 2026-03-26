import { useState } from 'react'

const ETAPAS = ['Prospecto', 'Cliente']
const IDIOMAS = ['Español', 'Inglés', 'Francés', 'Portugués', 'Alemán', 'Italiano', 'Otro']

const EMPTY_FORM = {
  nombre: '', email: '', telefono: '', etapa: 'Prospecto',
  idioma: 'Español', pais: '', ciudad: '', notas: '', ingresosVinculados: 0,
}

function Badge({ text, type }) {
  const styles = {
    Cliente: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
    Prospecto: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${styles[text] || 'bg-slate-700 text-slate-300'}`}>
      {text}
    </span>
  )
}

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

function ContactForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || EMPTY_FORM)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const inputCls = "w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-colors"

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Nombre / Empresa *</label>
          <input required className={inputCls} value={form.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Empresa o nombre completo" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Email</label>
          <input type="email" className={inputCls} value={form.email} onChange={e => set('email', e.target.value)} placeholder="correo@ejemplo.com" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Teléfono</label>
          <input className={inputCls} value={form.telefono} onChange={e => set('telefono', e.target.value)} placeholder="+52 55 0000 0000" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Etapa</label>
          <select className={inputCls} value={form.etapa} onChange={e => set('etapa', e.target.value)}>
            {ETAPAS.map(e => <option key={e}>{e}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Idioma preferido</label>
          <select className={inputCls} value={form.idioma} onChange={e => set('idioma', e.target.value)}>
            {IDIOMAS.map(i => <option key={i}>{i}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">País</label>
          <input className={inputCls} value={form.pais} onChange={e => set('pais', e.target.value)} placeholder="México" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Ciudad</label>
          <input className={inputCls} value={form.ciudad} onChange={e => set('ciudad', e.target.value)} placeholder="Ciudad de México" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Notas de interacción</label>
          <textarea rows={3} className={inputCls} value={form.notas} onChange={e => set('notas', e.target.value)} placeholder="Observaciones, historial de contacto..." />
        </div>
        <div className="col-span-2">
          <label className="block text-xs text-slate-400 mb-1">Ingresos vinculados (MXN)</label>
          <input type="number" min="0" className={inputCls} value={form.ingresosVinculados} onChange={e => set('ingresosVinculados', Number(e.target.value))} />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 px-4 py-2 text-sm text-slate-400 border border-slate-600 rounded-lg hover:border-slate-500 hover:text-slate-200 transition-colors">
          Cancelar
        </button>
        <button type="submit" className="flex-1 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors">
          Guardar
        </button>
      </div>
    </form>
  )
}

function ViewModal({ cliente, onClose, onEdit }) {
  const fmt = (n) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n)
  return (
    <Modal title={cliente.nombre} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge text={cliente.etapa} />
          <span className="text-xs text-slate-400">{cliente.idioma}</span>
          {cliente.pais && <span className="text-xs text-slate-400">{cliente.ciudad}, {cliente.pais}</span>}
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {cliente.email && (
            <div>
              <p className="text-xs text-slate-500">Email</p>
              <p className="text-slate-200">{cliente.email}</p>
            </div>
          )}
          {cliente.telefono && (
            <div>
              <p className="text-xs text-slate-500">Teléfono</p>
              <p className="text-slate-200">{cliente.telefono}</p>
            </div>
          )}
          <div>
            <p className="text-xs text-slate-500">Fecha de creación</p>
            <p className="text-slate-200">{cliente.fechaCreacion}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Ingresos vinculados</p>
            <p className="text-emerald-400 font-semibold">{fmt(cliente.ingresosVinculados)}</p>
          </div>
        </div>
        {cliente.notas && (
          <div>
            <p className="text-xs text-slate-500 mb-1">Notas</p>
            <p className="text-sm text-slate-300 bg-slate-800 rounded-lg p-3">{cliente.notas}</p>
          </div>
        )}
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="flex-1 px-4 py-2 text-sm text-slate-400 border border-slate-600 rounded-lg hover:border-slate-500 transition-colors">
            Cerrar
          </button>
          <button onClick={onEdit} className="flex-1 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors">
            Editar
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function CRM({ clientes, setClientes }) {
  const [search, setSearch] = useState('')
  const [filterEtapa, setFilterEtapa] = useState('Todos')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  const fmt = (n) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n)

  const filtered = clientes.filter(c => {
    const matchSearch = !search ||
      c.nombre.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.pais?.toLowerCase().includes(search.toLowerCase())
    const matchEtapa = filterEtapa === 'Todos' || c.etapa === filterEtapa
    return matchSearch && matchEtapa
  })

  const handleSave = (form) => {
    if (editing) {
      setClientes(clientes.map(c => c.id === editing.id ? { ...editing, ...form } : c))
      setEditing(null)
    } else {
      const newC = { ...form, id: Date.now().toString(), fechaCreacion: new Date().toISOString().split('T')[0] }
      setClientes([newC, ...clientes])
    }
    setShowForm(false)
  }

  const handleDelete = (id) => {
    setClientes(clientes.filter(c => c.id !== id))
    setDeleteId(null)
    if (viewing?.id === id) setViewing(null)
  }

  return (
    <div className="space-y-5">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-3 flex-wrap">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar contacto..."
            className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 w-56"
          />
          <select
            value={filterEtapa}
            onChange={e => setFilterEtapa(e.target.value)}
            className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
          >
            <option>Todos</option>
            <option>Cliente</option>
            <option>Prospecto</option>
          </select>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo contacto
        </button>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-sm">
        <span className="text-slate-400">{clientes.filter(c => c.etapa === 'Cliente').length} <span className="text-emerald-400">clientes</span></span>
        <span className="text-slate-400">{clientes.filter(c => c.etapa === 'Prospecto').length} <span className="text-amber-400">prospectos</span></span>
        <span className="text-slate-400">{filtered.length} mostrados</span>
      </div>

      {/* Table */}
      <div className="bg-[#0f1e36] border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/50">
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide">Contacto</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide hidden md:table-cell">Etapa</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide hidden lg:table-cell">Ubicación</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide hidden md:table-cell">Ingresos</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-500 text-sm">
                    No se encontraron contactos
                  </td>
                </tr>
              ) : filtered.map(c => (
                <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <button onClick={() => setViewing(c)} className="text-left group">
                      <p className="font-medium text-slate-100 group-hover:text-blue-400 transition-colors">{c.nombre}</p>
                      <p className="text-xs text-slate-500">{c.email || c.telefono || '—'}</p>
                    </button>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <Badge text={c.etapa} />
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-slate-400 text-xs">
                    {c.ciudad && c.pais ? `${c.ciudad}, ${c.pais}` : c.pais || '—'}
                  </td>
                  <td className="px-4 py-3 text-right hidden md:table-cell">
                    <span className={Number(c.ingresosVinculados) > 0 ? 'text-emerald-400 font-semibold' : 'text-slate-600'}>
                      {fmt(c.ingresosVinculados || 0)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => { setEditing(c); setShowForm(true) }}
                        className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setDeleteId(c.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="Eliminar"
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
        <Modal title={editing ? 'Editar contacto' : 'Nuevo contacto'} onClose={() => setShowForm(false)}>
          <ContactForm
            initial={editing}
            onSave={handleSave}
            onCancel={() => setShowForm(false)}
          />
        </Modal>
      )}

      {/* View modal */}
      {viewing && !showForm && (
        <ViewModal
          cliente={viewing}
          onClose={() => setViewing(null)}
          onEdit={() => { setEditing(viewing); setViewing(null); setShowForm(true) }}
        />
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-[#0f1e36] border border-slate-700 rounded-2xl p-6 w-full max-w-sm text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">Eliminar contacto</h3>
            <p className="text-sm text-slate-400 mb-5">Esta acción no se puede deshacer.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2 text-sm border border-slate-600 text-slate-400 rounded-lg hover:border-slate-500 transition-colors">
                Cancelar
              </button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2 text-sm font-medium bg-rose-600 text-white rounded-lg hover:bg-rose-500 transition-colors">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
