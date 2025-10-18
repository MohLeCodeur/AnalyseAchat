import { ShoppingCart, BarChart3, Plus, TrendingUp, Package, Download, Upload } from 'lucide-react'

const Header = ({ activeTab, setActiveTab, exportData, importData }) => {
  const tabs = [
    { id: 'dashboard', label: 'Tableau de bord', icon: BarChart3 },
    { id: 'add', label: 'Ajouter', icon: Plus },
    { id: 'purchases', label: 'Mes achats', icon: Package },
    { id: 'statistics', label: 'Statistiques', icon: BarChart3 },
    { id: 'predictions', label: 'Prédictions', icon: TrendingUp },
  ]

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          {/* Logo et titre */}
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-xl shadow-lg">
              <ShoppingCart className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                AnalyseAchat
              </h1>
              <p className="text-sm text-gray-500">Gérez vos achats intelligemment</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={exportData}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 group"
              title="Exporter les données"
            >
              <Download className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
            </button>
            <label className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 group cursor-pointer">
              <Upload className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
              <input
                type="file"
                accept=".json"
                onChange={importData}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex space-x-1 overflow-x-auto pb-2 -mb-px">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-t-lg font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export default Header
