import { useState, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'

const CATEGORIAS_PRODUCTO = ['Todos', 'Servicios', 'Productos', 'Suscripciones', 'Consultoría', 'Licencias']

const sampleProductos = [
  { id: 'p1', nombre: 'Consultoría hora', precio: 80, categoria: 'Consultoría', stock: null, descripcion: 'Hora de consultoría especializada' },
  { id: 'p2', nombre: 'Desarrollo web básico', precio: 1200, categoria: 'Servicios', stock: null, descripcion: 'Landing page o sitio corporativo' },
  { id: 'p3', nombre: 'Plan mensual soporte', precio: 350, categoria: 'Suscripciones', stock: null, descripcion: 'Soporte técnico mensual' },
  { id: 'p4', nombre: 'Licencia software anual', precio: 500, categoria: 'Licencias', stock: null, descripcion: 'Licencia de uso anual' },
  { id: 'p5', nombre: 'Auditoría de sistemas', precio: 900, categoria: 'Consultoría', stock: null, descripcion: 'Revisión completa de infraestructura' },
  { id: 'p6', nombre: 'Capacitación equipo', precio: 600, categoria: 'Servicios', stock: null, descripcion: 'Taller de capacitación 4h' },
]

function formatMXN(n) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n)
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export default function POS({ clientes, ingresos, setIngresos }) {
  const [productos, setProductos] = useLocalStorage('pos_productos', sampleProductos)
  const [ventas, setVentas] = useLocalStorage('pos_ventas', [])

  const [carrito, setCarrito] = useState([])
  const [clienteSeleccionado, setClienteSeleccionado] = useState('')
  const [metodoPago, setMetodoPago] = useState('Efectivo')
  const [descuento, setDescuento] = useState(0)
  const [busquedaProducto, setBusquedaProducto] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todos')
  const [vista, setVista] = useState('pos') // 'pos' | 'productos' | 'historial'
  const [ticketModal, setTicketModal] = useState(null)

  // Formulario nuevo producto
  const [formProd, setFormProd] = useState({ nombre: '', precio: '', categoria: 'Servicios', descripcion: '', stock: '' })
  const [showFormProd, setShowFormProd] = useState(false)
  const [editProdId, setEditProdId] = useState(null)

  const productosFiltrados = useMemo(() => {
    return productos.filter(p => {
      const matchCat = categoriaFiltro === 'Todos' || p.categoria === categoriaFiltro
      const matchBusq = p.nombre.toLowerCase().includes(busquedaProducto.toLowerCase())
      return matchCat && matchBusq
    })
  }, [productos, categoriaFiltro, busquedaProducto])

  const subtotal = carrito.reduce((s, i) => s + i.precio * i.cantidad, 0)
  const descuentoMonto = subtotal * (descuento / 100)
  const total = subtotal - descuentoMonto

  function agregarAlCarrito(prod) {
    setCarrito(prev => {
      const existe = prev.find(i => i.id === prod.id)
      if (existe) return prev.map(i => i.id === prod.id ? { ...i, cantidad: i.cantidad + 1 } : i)
      return [...prev, { ...prod, cantidad: 1 }]
    })
  }

  function cambiarCantidad(id, delta) {
    setCarrito(prev => {
      return prev
        .map(i => i.id === id ? { ...i, cantidad: i.cantidad + delta } : i)
        .filter(i => i.cantidad > 0)
    })
  }

  function quitarDelCarrito(id) {
    setCarrito(prev => prev.filter(i => i.id !== id))
  }

  function procesarVenta() {
    if (carrito.length === 0) return
    const cliente = clientes.find(c => c.id === clienteSeleccionado)
    const ahora = new Date()
    const fechaStr = ahora.toISOString().slice(0, 10)
    const ventaId = genId()

    const nuevaVenta = {
      id: ventaId,
      fecha: ahora.toISOString(),
      items: carrito.map(i => ({ ...i })),
      subtotal,
      descuento,
      descuentoMonto,
      total,
      metodoPago,
      clienteId: clienteSeleccionado || null,
      clienteNombre: cliente ? cliente.nombre : 'Cliente general',
    }

    // Registrar como ingreso en Finanzas
    const nuevoIngreso = {
      id: genId(),
      monto: total,
      fecha: fechaStr,
      concepto: `Venta POS #${ventaId.slice(-6).toUpperCase()} - ${carrito.map(i => i.nombre).join(', ')}`,
      categoria: 'Ventas POS',
      clienteFuente: cliente ? cliente.nombre : 'Cliente general',
      clienteId: clienteSeleccionado || null,
    }

    setVentas(prev => [nuevaVenta, ...prev])
    setIngresos(prev => [nuevoIngreso, ...prev])
    setTicketModal(nuevaVenta)
    setCarrito([])
    setClienteSeleccionado('')
    setDescuento(0)
  }

  function guardarProducto() {
    if (!formProd.nombre || !formProd.precio) return
    const prod = {
      id: editProdId || genId(),
      nombre: formProd.nombre,
      precio: parseFloat(formProd.precio),
      categoria: formProd.categoria,
      descripcion: formProd.descripcion,
      stock: formProd.stock ? parseInt(formProd.stock) : null,
    }
    if (editProdId) {
      setProductos(prev => prev.map(p => p.id === editProdId ? prod : p))
    } else {
      setProductos(prev => [...prev, prod])
    }
    setFormProd({ nombre: '', precio: '', categoria: 'Servicios', descripcion: '', stock: '' })
    setShowFormProd(false)
    setEditProdId(null)
  }

  function editarProducto(prod) {
    setFormProd({ nombre: prod.nombre, precio: prod.precio, categoria: prod.categoria, descripcion: prod.descripcion || '', stock: prod.stock || '' })
    setEditProdId(prod.id)
    setShowFormProd(true)
  }

  function eliminarProducto(id) {
    setProductos(prev => prev.filter(p => p.id !== id))
  }

  const catColors = {
    'Servicios': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'Suscripciones': 'bg-violet-500/20 text-violet-400 border-violet-500/30',
    'Consultoría': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'Licencias': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'Productos': 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  }

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Sub-nav */}
      <div className="flex items-center gap-2">
        {[['pos', 'Punto de Venta'], ['productos', 'Catálogo'], ['historial', 'Historial']].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setVista(id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${vista === id ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ===== POS VIEW ===== */}
      {vista === 'pos' && (
        <div className="flex gap-4 flex-1 min-h-0">
          {/* Left: producto grid */}
          <div className="flex-1 flex flex-col gap-3 min-w-0">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Buscar producto..."
                value={busquedaProducto}
                onChange={e => setBusquedaProducto(e.target.value)}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {CATEGORIAS_PRODUCTO.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoriaFiltro(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${categoriaFiltro === cat ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 overflow-y-auto pr-1">
              {productosFiltrados.map(prod => (
                <button
                  key={prod.id}
                  onClick={() => agregarAlCarrito(prod)}
                  className="text-left bg-slate-800 border border-slate-700 hover:border-blue-500/60 rounded-xl p-4 transition-all hover:bg-slate-750 group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${catColors[prod.categoria] || 'bg-slate-700 text-slate-400 border-slate-600'}`}>
                      {prod.categoria}
                    </span>
                    <span className="text-emerald-400 font-bold text-sm">{formatMXN(prod.precio)}</span>
                  </div>
                  <p className="font-medium text-slate-200 text-sm leading-tight">{prod.nombre}</p>
                  {prod.descripcion && <p className="text-xs text-slate-500 mt-1 truncate">{prod.descripcion}</p>}
                  <div className="mt-3 flex items-center gap-1 text-xs text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    Agregar
                  </div>
                </button>
              ))}
              {productosFiltrados.length === 0 && (
                <div className="col-span-full text-center py-12 text-slate-500 text-sm">Sin productos</div>
              )}
            </div>
          </div>

          {/* Right: carrito */}
          <div className="w-80 flex-shrink-0 flex flex-col gap-3">
            <div className="bg-slate-800 border border-slate-700 rounded-xl flex-1 flex flex-col overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
                <span className="font-semibold text-slate-200 text-sm">Carrito</span>
                {carrito.length > 0 && (
                  <button onClick={() => setCarrito([])} className="text-xs text-slate-500 hover:text-rose-400 transition-colors">Limpiar</button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {carrito.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-32 text-slate-600 text-sm gap-2">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    Agrega productos
                  </div>
                )}
                {carrito.map(item => (
                  <div key={item.id} className="bg-slate-700/50 rounded-lg p-2.5 flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-200 truncate">{item.nombre}</p>
                      <p className="text-xs text-slate-400">{formatMXN(item.precio)} c/u</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => cambiarCantidad(item.id, -1)} className="w-6 h-6 rounded bg-slate-600 hover:bg-slate-500 text-slate-200 flex items-center justify-center text-xs transition-colors">−</button>
                      <span className="w-6 text-center text-sm font-medium text-slate-200">{item.cantidad}</span>
                      <button onClick={() => cambiarCantidad(item.id, 1)} className="w-6 h-6 rounded bg-slate-600 hover:bg-slate-500 text-slate-200 flex items-center justify-center text-xs transition-colors">+</button>
                    </div>
                    <div className="text-right min-w-[60px]">
                      <p className="text-sm font-semibold text-emerald-400">{formatMXN(item.precio * item.cantidad)}</p>
                    </div>
                    <button onClick={() => quitarDelCarrito(item.id)} className="text-slate-600 hover:text-rose-400 transition-colors ml-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
              </div>

              {/* Summary + checkout */}
              <div className="border-t border-slate-700 p-4 space-y-3">
                {/* Cliente */}
                <select
                  value={clienteSeleccionado}
                  onChange={e => setClienteSeleccionado(e.target.value)}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="">Cliente general</option>
                  {clientes.filter(c => c.etapa === 'Cliente').map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>

                {/* Método de pago */}
                <div className="grid grid-cols-3 gap-1">
                  {['Efectivo', 'Tarjeta', 'Transferencia'].map(mp => (
                    <button
                      key={mp}
                      onClick={() => setMetodoPago(mp)}
                      className={`py-1.5 rounded-lg text-xs font-medium transition-all border ${metodoPago === mp ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-700 border-slate-600 text-slate-400 hover:text-white'}`}
                    >
                      {mp}
                    </button>
                  ))}
                </div>

                {/* Descuento */}
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-400 whitespace-nowrap">Descuento %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={descuento}
                    onChange={e => setDescuento(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Totales */}
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span>{formatMXN(subtotal)}</span>
                  </div>
                  {descuento > 0 && (
                    <div className="flex justify-between text-rose-400">
                      <span>Descuento ({descuento}%)</span>
                      <span>−{formatMXN(descuentoMonto)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-white text-base border-t border-slate-700 pt-2 mt-2">
                    <span>Total</span>
                    <span className="text-emerald-400">{formatMXN(total)}</span>
                  </div>
                </div>

                <button
                  onClick={procesarVenta}
                  disabled={carrito.length === 0}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm transition-all"
                >
                  Cobrar {carrito.length > 0 ? formatMXN(total) : ''}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== CATÁLOGO VIEW ===== */}
      {vista === 'productos' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">{productos.length} productos en catálogo</p>
            <button
              onClick={() => { setShowFormProd(true); setEditProdId(null); setFormProd({ nombre: '', precio: '', categoria: 'Servicios', descripcion: '', stock: '' }) }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium text-white transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Nuevo producto
            </button>
          </div>

          {showFormProd && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h3 className="font-semibold text-slate-200 mb-4">{editProdId ? 'Editar producto' : 'Nuevo producto'}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs text-slate-400 block mb-1">Nombre *</label>
                  <input value={formProd.nombre} onChange={e => setFormProd(p => ({ ...p, nombre: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Precio *</label>
                  <input type="number" value={formProd.precio} onChange={e => setFormProd(p => ({ ...p, precio: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Categoría</label>
                  <select value={formProd.categoria} onChange={e => setFormProd(p => ({ ...p, categoria: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500">
                    {CATEGORIAS_PRODUCTO.filter(c => c !== 'Todos').map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-slate-400 block mb-1">Descripción</label>
                  <input value={formProd.descripcion} onChange={e => setFormProd(p => ({ ...p, descripcion: e.target.value }))}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={guardarProducto} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm text-white font-medium transition-all">Guardar</button>
                <button onClick={() => { setShowFormProd(false); setEditProdId(null) }} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm text-slate-300 transition-all">Cancelar</button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 xl:grid-cols-3 gap-3">
            {productos.map(prod => (
              <div key={prod.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${catColors[prod.categoria] || 'bg-slate-700 text-slate-400 border-slate-600'}`}>{prod.categoria}</span>
                  <span className="text-emerald-400 font-bold">{formatMXN(prod.precio)}</span>
                </div>
                <p className="font-medium text-slate-200 text-sm">{prod.nombre}</p>
                {prod.descripcion && <p className="text-xs text-slate-500 mt-1">{prod.descripcion}</p>}
                <div className="flex gap-2 mt-3">
                  <button onClick={() => editarProducto(prod)} className="flex-1 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs text-slate-300 transition-all">Editar</button>
                  <button onClick={() => eliminarProducto(prod.id)} className="flex-1 py-1.5 rounded-lg bg-slate-700 hover:bg-rose-900/40 text-xs text-slate-400 hover:text-rose-400 transition-all">Eliminar</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== HISTORIAL VIEW ===== */}
      {vista === 'historial' && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <p className="text-xs text-slate-400">Ventas totales</p>
              <p className="text-2xl font-bold text-white mt-1">{ventas.length}</p>
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <p className="text-xs text-slate-400">Ingresos por POS</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">{formatMXN(ventas.reduce((s, v) => s + v.total, 0))}</p>
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <p className="text-xs text-slate-400">Ticket promedio</p>
              <p className="text-2xl font-bold text-blue-400 mt-1">{formatMXN(ventas.length ? ventas.reduce((s, v) => s + v.total, 0) / ventas.length : 0)}</p>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400 text-xs">
                  <th className="text-left px-4 py-3">Fecha</th>
                  <th className="text-left px-4 py-3">Cliente</th>
                  <th className="text-left px-4 py-3">Items</th>
                  <th className="text-left px-4 py-3">Pago</th>
                  <th className="text-right px-4 py-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {ventas.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-12 text-slate-500">Sin ventas aún</td></tr>
                )}
                {ventas.map(v => (
                  <tr key={v.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{new Date(v.fecha).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</td>
                    <td className="px-4 py-3 text-slate-200">{v.clienteNombre}</td>
                    <td className="px-4 py-3 text-slate-400">{v.items.length} item{v.items.length !== 1 ? 's' : ''}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs bg-slate-700 text-slate-300">{v.metodoPago}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-400">{formatMXN(v.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Ticket modal */}
      {ticketModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-sm p-6">
            <div className="flex flex-col items-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <svg className="w-7 h-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </div>
              <div className="text-center">
                <p className="font-bold text-white text-lg">Venta exitosa</p>
                <p className="text-slate-400 text-sm">Ingreso registrado en Finanzas</p>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Cliente</span>
                <span className="text-slate-200">{ticketModal.clienteNombre}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Método</span>
                <span className="text-slate-200">{ticketModal.metodoPago}</span>
              </div>
              {ticketModal.descuento > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Descuento</span>
                  <span className="text-rose-400">−{formatMXN(ticketModal.descuentoMonto)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base border-t border-slate-700 pt-2 mt-2">
                <span className="text-white">Total cobrado</span>
                <span className="text-emerald-400">{formatMXN(ticketModal.total)}</span>
              </div>
            </div>

            <div className="mb-4 text-xs text-slate-500 space-y-1">
              {ticketModal.items.map(i => (
                <div key={i.id} className="flex justify-between">
                  <span>{i.nombre} ×{i.cantidad}</span>
                  <span>{formatMXN(i.precio * i.cantidad)}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setTicketModal(null)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-all"
            >
              Nueva venta
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
