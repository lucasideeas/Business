import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

function formatCurrency(amount) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

function KPICard({ title, value, subtitle, color, icon }) {
  return (
    <div className={`bg-[#0f1e36] border border-slate-700/50 rounded-xl p-5 flex items-start gap-4`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1e2d4a] border border-slate-600 rounded-lg p-3 shadow-xl">
        <p className="text-slate-300 text-sm font-medium mb-2">{label}</p>
        {payload.map((entry) => (
          <p key={entry.name} style={{ color: entry.color }} className="text-sm">
            {entry.name}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard({ clientes, ingresos, gastos }) {
  const now = new Date()

  // Last 6 months chart data
  const chartData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
    const mes = MESES[d.getMonth()]
    const año = d.getFullYear()
    const label = `${mes} ${String(año).slice(2)}`

    const totalIngresos = ingresos
      .filter((ing) => {
        const fd = new Date(ing.fecha)
        return fd.getMonth() === d.getMonth() && fd.getFullYear() === d.getFullYear()
      })
      .reduce((sum, ing) => sum + Number(ing.monto), 0)

    const totalGastos = gastos
      .filter((g) => {
        const fd = new Date(g.fecha)
        return fd.getMonth() === d.getMonth() && fd.getFullYear() === d.getFullYear()
      })
      .reduce((sum, g) => sum + Number(g.monto), 0)

    return { mes: label, Ingresos: totalIngresos, Gastos: totalGastos }
  })

  // KPI: Ingreso Neto últimos 30 días
  const hace30Dias = new Date()
  hace30Dias.setDate(hace30Dias.getDate() - 30)
  const ingresos30d = ingresos
    .filter((i) => new Date(i.fecha) >= hace30Dias)
    .reduce((sum, i) => sum + Number(i.monto), 0)
  const gastos30d = gastos
    .filter((g) => new Date(g.fecha) >= hace30Dias)
    .reduce((sum, g) => sum + Number(g.monto), 0)
  const ingresoNeto30d = ingresos30d - gastos30d

  // KPI: MRR (Gasto Recurrente Mensual) - gastos del mes actual
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()
  const mrrGastos = gastos
    .filter((g) => {
      const fd = new Date(g.fecha)
      return fd.getMonth() === currentMonth && fd.getFullYear() === currentYear
    })
    .reduce((sum, g) => sum + Number(g.monto), 0)

  // KPI: Total Clientes Activos (etapa === 'Cliente')
  const clientesActivos = clientes.filter((c) => c.etapa === 'Cliente').length
  const totalProspectos = clientes.filter((c) => c.etapa === 'Prospecto').length

  // Recent transactions
  const recentIngresos = [...ingresos]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, 5)

  const recentGastos = [...gastos]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, 5)

  // Category breakdown for current month ingresos
  const categoriaIngresos = ingresos
    .filter((i) => {
      const fd = new Date(i.fecha)
      return fd.getMonth() === currentMonth && fd.getFullYear() === currentYear
    })
    .reduce((acc, i) => {
      acc[i.categoria] = (acc[i.categoria] || 0) + Number(i.monto)
      return acc
    }, {})

  const totalIngresosActual = Object.values(categoriaIngresos).reduce((s, v) => s + v, 0)

  const CATEGORY_COLORS = ['bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-cyan-500', 'bg-teal-500', 'bg-sky-500']

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard
          title="Ingreso Neto (30 días)"
          value={formatCurrency(ingresoNeto30d)}
          subtitle={`Ingresos: ${formatCurrency(ingresos30d)} | Gastos: ${formatCurrency(gastos30d)}`}
          color={ingresoNeto30d >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
        <KPICard
          title="Gasto Recurrente Mensual"
          value={formatCurrency(mrrGastos)}
          subtitle={`Mes: ${MESES[currentMonth]} ${currentYear}`}
          color="bg-amber-500/20 text-amber-400"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
            </svg>
          }
        />
        <KPICard
          title="Clientes Activos"
          value={clientesActivos}
          subtitle={`${totalProspectos} prospecto${totalProspectos !== 1 ? 's' : ''} en seguimiento`}
          color="bg-blue-500/20 text-blue-400"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
      </div>

      {/* Chart */}
      <div className="bg-[#0f1e36] border border-slate-700/50 rounded-xl p-6">
        <h2 className="text-base font-semibold text-white mb-1">Ingresos vs Gastos</h2>
        <p className="text-xs text-slate-400 mb-5">Comparativo de los últimos 6 meses</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
            <XAxis dataKey="mes" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: '16px', fontSize: '12px', color: '#94a3b8' }}
            />
            <Bar dataKey="Ingresos" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Gastos" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom grid: Recent Activity + Category breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Ingresos */}
        <div className="bg-[#0f1e36] border border-slate-700/50 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
            Últimos Ingresos
          </h3>
          <div className="space-y-3">
            {recentIngresos.map((ing) => (
              <div key={ing.id} className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm text-slate-200 truncate">{ing.concepto}</p>
                  <p className="text-xs text-slate-500">{ing.clienteFuente}</p>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className="text-sm font-semibold text-emerald-400">{formatCurrency(ing.monto)}</p>
                  <p className="text-xs text-slate-500">{new Date(ing.fecha + 'T12:00:00').toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Gastos */}
        <div className="bg-[#0f1e36] border border-slate-700/50 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            Últimos Gastos
          </h3>
          <div className="space-y-3">
            {recentGastos.map((g) => (
              <div key={g.id} className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm text-slate-200 truncate">{g.concepto}</p>
                  <p className="text-xs text-slate-500">{g.proveedor}</p>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className="text-sm font-semibold text-rose-400">{formatCurrency(g.monto)}</p>
                  <p className="text-xs text-slate-500">{new Date(g.fecha + 'T12:00:00').toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-[#0f1e36] border border-slate-700/50 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            Ingresos por Categoría
          </h3>
          <p className="text-xs text-slate-500 mb-3">Mes actual</p>
          {Object.entries(categoriaIngresos).length === 0 ? (
            <p className="text-sm text-slate-500">Sin datos este mes</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(categoriaIngresos)
                .sort(([, a], [, b]) => b - a)
                .map(([cat, total], idx) => {
                  const pct = totalIngresosActual > 0 ? Math.round((total / totalIngresosActual) * 100) : 0
                  return (
                    <div key={cat}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">{cat}</span>
                        <span className="text-slate-400">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
