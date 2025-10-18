import { useState } from 'react'
import { Flame, Zap, Coffee, Package, Droplet, ShoppingBag, Save, X } from 'lucide-react'

const PurchaseForm = ({ onSubmit, initialData = null, onCancel = null }) => {
  const [formData, setFormData] = useState(initialData || {
    name: '',
    category: 'autre',
    price: '',
    quantity: '',
    unit: 'unité',
    dailyConsumption: '',
    inBox: '',
  })

  const categories = [
    { value: 'gaz', label: 'Gaz', icon: Flame, color: 'text-orange-600' },
    { value: 'electricite', label: 'Électricité', icon: Zap, color: 'text-yellow-600' },
    { value: 'the', label: 'Thé', icon: Coffee, color: 'text-green-600' },
    { value: 'cafe', label: 'Café', icon: Coffee, color: 'text-amber-700' },
    { value: 'eau', label: 'Eau', icon: Droplet, color: 'text-blue-600' },
    { value: 'autre', label: 'Autre', icon: Package, color: 'text-purple-600' },
  ]

  const units = ['unité', 'kg', 'L', 'sachets', 'bouteille', 'kWh', 'paquet', 'boîte']

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const purchase = {
      ...formData,
      price: parseFloat(formData.price),
      quantity: parseFloat(formData.quantity),
      dailyConsumption: parseFloat(formData.dailyConsumption),
      inBox: parseFloat(formData.inBox),
    }
    
    onSubmit(purchase)
    
    // Réinitialiser le formulaire si ce n'est pas une édition
    if (!initialData) {
      setFormData({
        name: '',
        category: 'autre',
        price: '',
        quantity: '',
        unit: 'unité',
        dailyConsumption: '',
        inBox: '',
      })
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const estimatedDays = formData.quantity && formData.dailyConsumption
    ? Math.ceil(parseFloat(formData.quantity) / parseFloat(formData.dailyConsumption))
    : 0

  return (
    <form onSubmit={handleSubmit} className="card space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <ShoppingBag className="w-7 h-7 mr-3 text-blue-600" />
          {initialData ? 'Modifier l\'achat' : 'Nouvel achat'}
        </h2>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        )}
      </div>

      {/* Nom de l'achat */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Nom de l'achat *
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          placeholder="Ex: Bouteille de Gaz, Thé Lipton..."
          className="input-field"
        />
      </div>

      {/* Catégorie */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Catégorie *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setFormData({ ...formData, category: cat.value })}
                className={`flex items-center space-x-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                  formData.category === cat.value
                    ? 'border-blue-500 bg-blue-50 shadow-md scale-105'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow'
                }`}
              >
                <Icon className={`w-5 h-5 ${cat.color}`} />
                <span className="font-medium text-gray-700">{cat.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Prix et Quantité */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Prix (FCFA) *
          </label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            placeholder="15000"
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Quantité totale *
          </label>
          <input
            type="number"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            placeholder="100"
            className="input-field"
          />
        </div>
      </div>

      {/* Unité et Quantité dans le carton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Unité *
          </label>
          <select
            name="unit"
            value={formData.unit}
            onChange={handleChange}
            required
            className="input-field"
          >
            {units.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Quantité dans le carton/paquet *
          </label>
          <input
            type="number"
            name="inBox"
            value={formData.inBox}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            placeholder="100"
            className="input-field"
          />
          <p className="text-xs text-gray-500 mt-1">
            Combien d'unités dans un carton/paquet complet
          </p>
        </div>
      </div>

      {/* Consommation journalière */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Consommation journalière *
        </label>
        <input
          type="number"
          name="dailyConsumption"
          value={formData.dailyConsumption}
          onChange={handleChange}
          required
          min="0"
          step="0.01"
          placeholder="3"
          className="input-field"
        />
        <p className="text-xs text-gray-500 mt-1">
          Combien d'unités consommez-vous par jour en moyenne
        </p>
      </div>

      {/* Estimation */}
      {estimatedDays > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">Durée estimée</p>
              <p className="text-2xl font-bold text-blue-600">
                {estimatedDays} jour{estimatedDays > 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Boutons */}
      <div className="flex space-x-4 pt-4">
        <button
          type="submit"
          className="btn-primary flex-1 flex items-center justify-center space-x-2"
        >
          <Save className="w-5 h-5" />
          <span>{initialData ? 'Mettre à jour' : 'Enregistrer'}</span>
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary"
          >
            Annuler
          </button>
        )}
      </div>
    </form>
  )
}

export default PurchaseForm
