import { AlertCircle, Calendar, TrendingUp, Clock, Target, Zap, CheckCircle, XCircle, Flame, Coffee, Droplet, Package } from 'lucide-react'
import { format, addDays, differenceInDays } from 'date-fns'
import { fr } from 'date-fns/locale'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'

const Predictions = ({ purchases, calculateEndDate, getDaysRemaining }) => {
  const getCategoryIcon = (category) => {
    const icons = {
      gaz: Flame,
      electricite: Zap,
      the: Coffee,
      cafe: Coffee,
      eau: Droplet,
      autre: Package,
    }
    return icons[category] || Package
  }

  const getCategoryColor = (category) => {
    const colors = {
      gaz: 'from-orange-500 to-red-500',
      electricite: 'from-yellow-500 to-orange-500',
      the: 'from-green-500 to-emerald-500',
      cafe: 'from-amber-600 to-orange-600',
      eau: 'from-blue-500 to-cyan-500',
      autre: 'from-purple-500 to-pink-500',
    }
    return colors[category] || 'from-gray-500 to-gray-600'
  }

  // Trier les achats par jours restants
  const sortedPurchases = [...purchases].sort((a, b) => 
    getDaysRemaining(a) - getDaysRemaining(b)
  )

  // Catégoriser les achats
  const critical = sortedPurchases.filter(p => getDaysRemaining(p) < 3)
  const warning = sortedPurchases.filter(p => getDaysRemaining(p) >= 3 && getDaysRemaining(p) < 7)
  const good = sortedPurchases.filter(p => getDaysRemaining(p) >= 7)

  // Générer des données pour le graphique de consommation projetée
  const generateProjectionData = (purchase) => {
    const data = []
    const days = Math.min(30, Math.ceil(purchase.currentStock / purchase.dailyConsumption) + 5)
    
    for (let i = 0; i <= days; i++) {
      const stock = Math.max(0, purchase.currentStock - (purchase.dailyConsumption * i))
      data.push({
        day: i,
        stock: stock.toFixed(2),
        date: format(addDays(new Date(), i), 'dd/MM', { locale: fr }),
      })
    }
    
    return data
  }

  // Calculer le coût de réapprovisionnement estimé
  const calculateReorderCost = () => {
    return critical.reduce((sum, p) => sum + p.price, 0) + 
           warning.reduce((sum, p) => sum + p.price, 0)
  }

  const reorderCost = calculateReorderCost()

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="text-sm font-semibold text-gray-900">Jour {payload[0].payload.day}</p>
          <p className="text-sm text-blue-600">Stock: {payload[0].value}</p>
          <p className="text-xs text-gray-500">{payload[0].payload.date}</p>
        </div>
      )
    }
    return null
  }

  if (purchases.length === 0) {
    return (
      <div className="card text-center py-16">
        <TrendingUp className="w-20 h-20 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-700 mb-2">Aucune prédiction disponible</h3>
        <p className="text-gray-500">Ajoutez des achats pour voir les prédictions</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Vue d'ensemble */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card bg-gradient-to-br from-red-500 to-orange-600">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/80 text-sm font-medium mb-1">Critique</p>
              <p className="text-4xl font-bold text-white mb-2">{critical.length}</p>
              <p className="text-white/90 text-xs">Moins de 3 jours</p>
            </div>
            <div className="bg-white/20 p-3 rounded-lg">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-orange-500 to-yellow-500">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/80 text-sm font-medium mb-1">Attention</p>
              <p className="text-4xl font-bold text-white mb-2">{warning.length}</p>
              <p className="text-white/90 text-xs">3 à 7 jours</p>
            </div>
            <div className="bg-white/20 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-green-500 to-emerald-600">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/80 text-sm font-medium mb-1">Bon état</p>
              <p className="text-4xl font-bold text-white mb-2">{good.length}</p>
              <p className="text-white/90 text-xs">Plus de 7 jours</p>
            </div>
            <div className="bg-white/20 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Coût de réapprovisionnement estimé */}
      {reorderCost > 0 && (
        <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center">
                <Target className="w-5 h-5 mr-2 text-blue-600" />
                Coût de réapprovisionnement estimé
              </h3>
              <p className="text-sm text-gray-600">
                Pour les articles nécessitant un réapprovisionnement dans les 7 prochains jours
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-blue-600">{reorderCost.toLocaleString()} FCFA</p>
              <p className="text-sm text-gray-600">{critical.length + warning.length} article{critical.length + warning.length > 1 ? 's' : ''}</p>
            </div>
          </div>
        </div>
      )}

      {/* Articles critiques */}
      {critical.length > 0 && (
        <div className="card border-2 border-red-200 bg-red-50">
          <h3 className="text-xl font-bold text-red-900 mb-4 flex items-center">
            <AlertCircle className="w-6 h-6 mr-2 animate-pulse" />
            🚨 Articles critiques - Action immédiate requise
          </h3>
          <div className="space-y-4">
            {critical.map((purchase) => {
              const Icon = getCategoryIcon(purchase.category)
              const daysRemaining = getDaysRemaining(purchase)
              const endDate = calculateEndDate(purchase)
              const projectionData = generateProjectionData(purchase)

              return (
                <div key={purchase.id} className="bg-white rounded-xl p-5 shadow-md">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`bg-gradient-to-br ${getCategoryColor(purchase.category)} p-3 rounded-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-lg">{purchase.name}</h4>
                        <p className="text-sm text-gray-600 capitalize">{purchase.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-700 animate-pulse">
                        {daysRemaining} jour{daysRemaining > 1 ? 's' : ''}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        {format(endDate, 'dd MMM yyyy', { locale: fr })}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Stock actuel</p>
                      <p className="font-bold text-gray-900">{purchase.currentStock} {purchase.unit}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Consommation/jour</p>
                      <p className="font-bold text-gray-900">{purchase.dailyConsumption} {purchase.unit}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Prix</p>
                      <p className="font-bold text-gray-900">{purchase.price.toLocaleString()} FCFA</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Restant</p>
                      <p className="font-bold text-red-600">{Math.round((purchase.currentStock / purchase.quantity) * 100)}%</p>
                    </div>
                  </div>

                  {/* Graphique de projection */}
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Projection de consommation</p>
                    <ResponsiveContainer width="100%" height={150}>
                      <AreaChart data={projectionData}>
                        <defs>
                          <linearGradient id={`gradient-${purchase.id}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="date" stroke="#9ca3af" style={{ fontSize: '12px' }} />
                        <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area 
                          type="monotone" 
                          dataKey="stock" 
                          stroke="#ef4444" 
                          strokeWidth={2}
                          fill={`url(#gradient-${purchase.id})`}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Articles en attention */}
      {warning.length > 0 && (
        <div className="card border-2 border-orange-200 bg-orange-50">
          <h3 className="text-xl font-bold text-orange-900 mb-4 flex items-center">
            <Clock className="w-6 h-6 mr-2" />
            ⚠️ Articles nécessitant une attention
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {warning.map((purchase) => {
              const Icon = getCategoryIcon(purchase.category)
              const daysRemaining = getDaysRemaining(purchase)
              const endDate = calculateEndDate(purchase)

              return (
                <div key={purchase.id} className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`bg-gradient-to-br ${getCategoryColor(purchase.category)} p-2 rounded-lg`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{purchase.name}</h4>
                        <p className="text-xs text-gray-500">{format(endDate, 'dd MMM yyyy', { locale: fr })}</p>
                      </div>
                    </div>
                    <span className="badge bg-orange-100 text-orange-700">
                      {daysRemaining}j
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-gray-500 text-xs">Stock</p>
                      <p className="font-semibold text-gray-900">{purchase.currentStock} {purchase.unit}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Prix</p>
                      <p className="font-semibold text-gray-900">{purchase.price.toLocaleString()} FCFA</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Articles en bon état */}
      {good.length > 0 && (
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <CheckCircle className="w-6 h-6 mr-2 text-green-600" />
            ✅ Articles en bon état
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {good.map((purchase) => {
              const Icon = getCategoryIcon(purchase.category)
              const daysRemaining = getDaysRemaining(purchase)
              const endDate = calculateEndDate(purchase)

              return (
                <div key={purchase.id} className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className={`bg-gradient-to-br ${getCategoryColor(purchase.category)} p-2 rounded-lg`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <h4 className="font-bold text-gray-900 text-sm">{purchase.name}</h4>
                    </div>
                    <span className="badge bg-green-100 text-green-700 text-xs">
                      {daysRemaining}j
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Fin: {format(endDate, 'dd MMM yyyy', { locale: fr })}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default Predictions
