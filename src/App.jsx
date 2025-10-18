import { useState, useEffect } from 'react'
import { 
  ShoppingCart, TrendingUp, AlertCircle, Calendar, 
  Plus, Trash2, Edit2, Save, X, BarChart3, 
  Zap, Coffee, Flame, Package, DollarSign,
  Clock, Target, Award, TrendingDown, Filter,
  Download, Upload, Search, Bell, Settings
} from 'lucide-react'
import { format, addDays, differenceInDays } from 'date-fns'
import { fr } from 'date-fns/locale'
import Dashboard from './components/Dashboard'
import PurchaseForm from './components/PurchaseForm'
import PurchaseList from './components/PurchaseList'
import Statistics from './components/Statistics'
import Predictions from './components/Predictions'
import Header from './components/Header'

function App() {
  const [purchases, setPurchases] = useState([])
  const [activeTab, setActiveTab] = useState('dashboard')
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')

  // Charger les données depuis localStorage
  useEffect(() => {
    const savedPurchases = localStorage.getItem('purchases')
    if (savedPurchases) {
      setPurchases(JSON.parse(savedPurchases))
    } else {
      // Données d'exemple
      const exampleData = [
        {
          id: Date.now() + 1,
          name: 'Bouteille de Gaz',
          category: 'gaz',
          price: 15000,
          quantity: 1,
          unit: 'bouteille',
          dailyConsumption: 0.05,
          purchaseDate: new Date().toISOString(),
          inBox: 1,
          currentStock: 0.8,
        },
        {
          id: Date.now() + 2,
          name: 'Thé Lipton',
          category: 'the',
          price: 2500,
          quantity: 100,
          unit: 'sachets',
          dailyConsumption: 3,
          purchaseDate: new Date().toISOString(),
          inBox: 100,
          currentStock: 65,
        },
        {
          id: Date.now() + 3,
          name: 'Électricité',
          category: 'electricite',
          price: 25000,
          quantity: 100,
          unit: 'kWh',
          dailyConsumption: 5,
          purchaseDate: new Date().toISOString(),
          inBox: 100,
          currentStock: 45,
        },
      ]
      setPurchases(exampleData)
      localStorage.setItem('purchases', JSON.stringify(exampleData))
    }
  }, [])

  // Sauvegarder dans localStorage
  useEffect(() => {
    if (purchases.length > 0) {
      localStorage.setItem('purchases', JSON.stringify(purchases))
    }
  }, [purchases])

  const addPurchase = (purchase) => {
    const newPurchase = {
      ...purchase,
      id: Date.now(),
      purchaseDate: new Date().toISOString(),
      currentStock: purchase.quantity,
    }
    setPurchases([...purchases, newPurchase])
  }

  const updatePurchase = (id, updatedPurchase) => {
    setPurchases(purchases.map(p => p.id === id ? { ...p, ...updatedPurchase } : p))
    setEditingId(null)
  }

  const deletePurchase = (id) => {
    setPurchases(purchases.filter(p => p.id !== id))
  }

  const calculateEndDate = (purchase) => {
    const daysRemaining = Math.ceil(purchase.currentStock / purchase.dailyConsumption)
    return addDays(new Date(), daysRemaining)
  }

  const getDaysRemaining = (purchase) => {
    const endDate = calculateEndDate(purchase)
    return differenceInDays(endDate, new Date())
  }

  const exportData = () => {
    const dataStr = JSON.stringify(purchases, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `analyse-achat-${format(new Date(), 'yyyy-MM-dd')}.json`
    link.click()
  }

  const importData = (event) => {
    const file = event.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result)
          setPurchases(imported)
        } catch (error) {
          alert('Erreur lors de l\'importation des données')
        }
      }
      reader.readAsText(file)
    }
  }

  const filteredPurchases = purchases.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="min-h-screen pb-8">
      <Header 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        exportData={exportData}
        importData={importData}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Barre de recherche et filtres */}
        {(activeTab === 'purchases' || activeTab === 'dashboard') && (
          <div className="mb-6 flex flex-col sm:flex-row gap-4 animate-fade-in">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher un achat..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 outline-none bg-white"
            >
              <option value="all">Toutes catégories</option>
              <option value="gaz">Gaz</option>
              <option value="electricite">Électricité</option>
              <option value="the">Thé</option>
              <option value="cafe">Café</option>
              <option value="eau">Eau</option>
              <option value="autre">Autre</option>
            </select>
          </div>
        )}

        {/* Contenu selon l'onglet actif */}
        <div className="animate-fade-in">
          {activeTab === 'dashboard' && (
            <Dashboard 
              purchases={filteredPurchases}
              calculateEndDate={calculateEndDate}
              getDaysRemaining={getDaysRemaining}
            />
          )}

          {activeTab === 'add' && (
            <div className="max-w-2xl mx-auto">
              <PurchaseForm onSubmit={addPurchase} />
            </div>
          )}

          {activeTab === 'purchases' && (
            <PurchaseList
              purchases={filteredPurchases}
              editingId={editingId}
              setEditingId={setEditingId}
              updatePurchase={updatePurchase}
              deletePurchase={deletePurchase}
              calculateEndDate={calculateEndDate}
              getDaysRemaining={getDaysRemaining}
            />
          )}

          {activeTab === 'statistics' && (
            <Statistics purchases={purchases} />
          )}

          {activeTab === 'predictions' && (
            <Predictions
              purchases={purchases}
              calculateEndDate={calculateEndDate}
              getDaysRemaining={getDaysRemaining}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
