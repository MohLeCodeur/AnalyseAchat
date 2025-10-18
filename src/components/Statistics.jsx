import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, DollarSign, Package, Calendar, Award, Target } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, subMonths } from 'date-fns'
import { fr } from 'date-fns/locale'

const Statistics = ({ purchases }) => {
  // Couleurs pour les graphiques
  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#06b6d4']

  // Statistiques par catégorie
  const categoryStats = purchases.reduce((acc, purchase) => {
    const category = purchase.category
    if (!acc[category]) {
      acc[category] = {
        name: category.charAt(0).toUpperCase() + category.slice(1),
        total: 0,
        count: 0,
      }
    }
    acc[category].total += purchase.price
    acc[category].count += 1
    return acc
  }, {})

  const categoryData = Object.values(categoryStats)

  // Dépenses totales par catégorie pour le pie chart
  const pieData = categoryData.map(cat => ({
    name: cat.name,
    value: cat.total,
  }))

  // Consommation journalière moyenne par catégorie
  const consumptionData = purchases.reduce((acc, purchase) => {
    const category = purchase.category
    if (!acc[category]) {
      acc[category] = {
        name: category.charAt(0).toUpperCase() + category.slice(1),
        consumption: 0,
      }
    }
    acc[category].consumption += purchase.dailyConsumption
    return acc
  }, {})

  const consumptionChartData = Object.values(consumptionData)

  // Prix moyen par catégorie
  const avgPriceData = categoryData.map(cat => ({
    name: cat.name,
    prix: Math.round(cat.total / cat.count),
  }))

  // Statistiques globales
  const totalSpent = purchases.reduce((sum, p) => sum + p.price, 0)
  const totalItems = purchases.length
  const avgPrice = totalItems > 0 ? totalSpent / totalItems : 0
  const mostExpensive = purchases.length > 0 
    ? purchases.reduce((max, p) => p.price > max.price ? p : max, purchases[0])
    : null

  const stats = [
    {
      label: 'Dépense totale',
      value: `${totalSpent.toLocaleString()} FCFA`,
      icon: DollarSign,
      color: 'from-blue-500 to-indigo-600',
    },
    {
      label: 'Prix moyen',
      value: `${Math.round(avgPrice).toLocaleString()} FCFA`,
      icon: TrendingUp,
      color: 'from-purple-500 to-pink-600',
    },
    {
      label: 'Total articles',
      value: totalItems,
      icon: Package,
      color: 'from-green-500 to-emerald-600',
    },
    {
      label: 'Plus cher',
      value: mostExpensive ? `${mostExpensive.price.toLocaleString()} FCFA` : 'N/A',
      icon: Award,
      color: 'from-orange-500 to-red-600',
    },
  ]

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  if (purchases.length === 0) {
    return (
      <div className="card text-center py-16">
        <BarChart className="w-20 h-20 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-700 mb-2">Aucune statistique disponible</h3>
        <p className="text-gray-500">Ajoutez des achats pour voir les statistiques</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div
              key={index}
              className={`stat-card bg-gradient-to-br ${stat.color}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white/80 text-sm font-medium mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <div className="bg-white/20 p-3 rounded-lg">
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dépenses par catégorie - Pie Chart */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Target className="w-6 h-6 mr-2 text-blue-600" />
            Répartition des dépenses
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Prix moyen par catégorie - Bar Chart */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <DollarSign className="w-6 h-6 mr-2 text-blue-600" />
            Prix moyen par catégorie
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={avgPriceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="prix" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={1} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Nombre d'articles par catégorie */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <Package className="w-6 h-6 mr-2 text-blue-600" />
            Articles par catégorie
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="url(#colorGradient2)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="colorGradient2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity={1} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Consommation journalière par catégorie */}
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-blue-600" />
            Consommation journalière
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={consumptionChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="consumption" 
                stroke="#f59e0b" 
                strokeWidth={3}
                dot={{ fill: '#f59e0b', r: 6 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tableau détaillé */}
      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <Calendar className="w-6 h-6 mr-2 text-blue-600" />
          Détails par catégorie
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Catégorie</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Articles</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Total dépensé</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">Prix moyen</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">% du budget</th>
              </tr>
            </thead>
            <tbody>
              {categoryData.map((cat, index) => {
                const percentage = (cat.total / totalSpent) * 100
                return (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-medium text-gray-900">{cat.name}</span>
                    </td>
                    <td className="text-right py-3 px-4 text-gray-700">{cat.count}</td>
                    <td className="text-right py-3 px-4 font-semibold text-gray-900">
                      {cat.total.toLocaleString()} FCFA
                    </td>
                    <td className="text-right py-3 px-4 text-gray-700">
                      {Math.round(cat.total / cat.count).toLocaleString()} FCFA
                    </td>
                    <td className="text-right py-3 px-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                        {percentage.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Statistics
