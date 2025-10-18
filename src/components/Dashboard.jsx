import { DollarSign, Package, AlertCircle, TrendingUp, Flame, Zap, Coffee, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

const Dashboard = ({ purchases, calculateEndDate, getDaysRemaining }) => {
  const getCategoryIcon = (category) => {
    const icons = {
      gaz: Flame,
      electricite: Zap,
      the: Coffee,
      cafe: Coffee,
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

  const totalSpent = purchases.reduce((sum, p) => sum + p.price, 0)
  const totalItems = purchases.length
  const criticalItems = purchases.filter(p => getDaysRemaining(p) < 7).length
  const avgDailySpending = purchases.reduce((sum, p) => {
    const days = Math.max(1, getDaysRemaining(p))
    return sum + (p.price / days)
  }, 0)

  const stats = [
    {
      label: 'Dépenses totales',
      value: `${totalSpent.toLocaleString()} FCFA`,
      icon: DollarSign,
      color: 'from-blue-500 to-indigo-600',
      change: '+12%',
    },
    {
      label: 'Articles suivis',
      value: totalItems,
      icon: Package,
      color: 'from-purple-500 to-pink-600',
      change: `${totalItems} actifs`,
    },
    {
      label: 'Alertes critiques',
      value: criticalItems,
      icon: AlertCircle,
      color: 'from-red-500 to-orange-600',
      change: criticalItems > 0 ? 'Action requise' : 'Tout va bien',
    },
    {
      label: 'Dépense moyenne/jour',
      value: `${Math.round(avgDailySpending).toLocaleString()} FCFA`,
      icon: TrendingUp,
      color: 'from-green-500 to-emerald-600',
      change: 'Estimation',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div
              key={index}
              className={`stat-card bg-gradient-to-br ${stat.color} transform hover:scale-105`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white/80 text-sm font-medium mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-white mb-2">{stat.value}</p>
                  <p className="text-white/90 text-xs">{stat.change}</p>
                </div>
                <div className="bg-white/20 p-3 rounded-lg">
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Alertes critiques */}
      {criticalItems > 0 && (
        <div className="card bg-red-50 border-2 border-red-200 animate-pulse">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-red-900 mb-2">
                ⚠️ {criticalItems} article{criticalItems > 1 ? 's' : ''} nécessite{criticalItems > 1 ? 'nt' : ''} votre attention
              </h3>
              <p className="text-red-700">
                Certains articles arrivent bientôt à épuisement. Consultez la section Prédictions pour plus de détails.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Liste des achats récents */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Package className="w-7 h-7 mr-3 text-blue-600" />
          Aperçu des achats
        </h2>
        
        {purchases.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Aucun achat enregistré</p>
            <p className="text-gray-400 text-sm mt-2">Commencez par ajouter votre premier achat</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {purchases.slice(0, 6).map((purchase) => {
              const Icon = getCategoryIcon(purchase.category)
              const daysRemaining = getDaysRemaining(purchase)
              const endDate = calculateEndDate(purchase)
              const progress = (purchase.currentStock / purchase.quantity) * 100

              return (
                <div
                  key={purchase.id}
                  className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-5 border border-gray-200 hover:shadow-lg transition-all duration-300 hover:scale-105"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`bg-gradient-to-br ${getCategoryColor(purchase.category)} p-3 rounded-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className={`badge ${
                      daysRemaining < 3 ? 'bg-red-100 text-red-700' :
                      daysRemaining < 7 ? 'bg-orange-100 text-orange-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {daysRemaining}j
                    </span>
                  </div>
                  
                  <h3 className="font-bold text-gray-900 mb-1">{purchase.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{purchase.price.toLocaleString()} FCFA</p>
                  
                  {/* Barre de progression */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Stock restant</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          progress < 20 ? 'bg-red-500' :
                          progress < 50 ? 'bg-orange-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="w-3 h-3 mr-1" />
                    Fin: {format(endDate, 'dd MMM yyyy', { locale: fr })}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
