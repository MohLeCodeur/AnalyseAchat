import { useState } from 'react'
import { Edit2, Trash2, Calendar, TrendingDown, Package, Flame, Zap, Coffee, Droplet } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import PurchaseForm from './PurchaseForm'

const PurchaseList = ({ 
  purchases, 
  editingId, 
  setEditingId, 
  updatePurchase, 
  deletePurchase,
  calculateEndDate,
  getDaysRemaining 
}) => {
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

  const handleDelete = (id, name) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer "${name}" ?`)) {
      deletePurchase(id)
    }
  }

  const handleUpdateStock = (purchase, newStock) => {
    updatePurchase(purchase.id, { currentStock: parseFloat(newStock) })
  }

  if (editingId) {
    const purchase = purchases.find(p => p.id === editingId)
    return (
      <div className="max-w-2xl mx-auto">
        <PurchaseForm
          initialData={purchase}
          onSubmit={(data) => updatePurchase(editingId, data)}
          onCancel={() => setEditingId(null)}
        />
      </div>
    )
  }

  if (purchases.length === 0) {
    return (
      <div className="card text-center py-16">
        <Package className="w-20 h-20 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-700 mb-2">Aucun achat trouvé</h3>
        <p className="text-gray-500">Commencez par ajouter votre premier achat</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <Package className="w-7 h-7 mr-3 text-blue-600" />
          Mes achats ({purchases.length})
        </h2>
      </div>

      {purchases.map((purchase) => {
        const Icon = getCategoryIcon(purchase.category)
        const daysRemaining = getDaysRemaining(purchase)
        const endDate = calculateEndDate(purchase)
        const progress = (purchase.currentStock / purchase.quantity) * 100

        return (
          <div
            key={purchase.id}
            className="card hover:shadow-xl transition-all duration-300 animate-slide-up"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              {/* Informations principales */}
              <div className="flex items-start space-x-4 flex-1">
                <div className={`bg-gradient-to-br ${getCategoryColor(purchase.category)} p-4 rounded-xl shadow-lg flex-shrink-0`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{purchase.name}</h3>
                      <p className="text-sm text-gray-500 capitalize">{purchase.category}</p>
                    </div>
                    <span className={`badge ml-2 ${
                      daysRemaining < 3 ? 'bg-red-100 text-red-700 animate-pulse' :
                      daysRemaining < 7 ? 'bg-orange-100 text-orange-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {daysRemaining} jour{daysRemaining > 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Détails */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Prix</p>
                      <p className="font-semibold text-gray-900">{purchase.price.toLocaleString()} FCFA</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Quantité initiale</p>
                      <p className="font-semibold text-gray-900">{purchase.quantity} {purchase.unit}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Consommation/jour</p>
                      <p className="font-semibold text-gray-900">{purchase.dailyConsumption} {purchase.unit}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Date d'achat</p>
                      <p className="font-semibold text-gray-900">
                        {format(new Date(purchase.purchaseDate), 'dd/MM/yyyy', { locale: fr })}
                      </p>
                    </div>
                  </div>

                  {/* Stock actuel */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-gray-700">Stock actuel</label>
                      <input
                        type="number"
                        value={purchase.currentStock}
                        onChange={(e) => handleUpdateStock(purchase, e.target.value)}
                        className="w-24 px-3 py-1 text-sm border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                        step="0.01"
                        min="0"
                        max={purchase.quantity}
                      />
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-3 rounded-full transition-all duration-500 ${
                          progress < 20 ? 'bg-gradient-to-r from-red-500 to-red-600' :
                          progress < 50 ? 'bg-gradient-to-r from-orange-500 to-orange-600' :
                          'bg-gradient-to-r from-green-500 to-green-600'
                        }`}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>{purchase.currentStock} {purchase.unit}</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                  </div>

                  {/* Date de fin estimée */}
                  <div className="mt-4 flex items-center space-x-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600">
                      Fin estimée: <span className="font-semibold text-gray-900">
                        {format(endDate, 'dd MMMM yyyy', { locale: fr })}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex lg:flex-col space-x-2 lg:space-x-0 lg:space-y-2">
                <button
                  onClick={() => setEditingId(purchase.id)}
                  className="flex-1 lg:flex-none flex items-center justify-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200"
                >
                  <Edit2 className="w-4 h-4" />
                  <span className="font-medium">Modifier</span>
                </button>
                <button
                  onClick={() => handleDelete(purchase.id, purchase.name)}
                  className="flex-1 lg:flex-none flex items-center justify-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="font-medium">Supprimer</span>
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default PurchaseList
