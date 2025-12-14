import { useState, useMemo } from 'react';
import { Plus, AlertCircle, Loader2, Package, TrendingUp } from 'lucide-react';
import { useSweets } from '../hooks/useSweets';
import { useAuth } from '../hooks/useAuth';
import { Sweet } from '../lib/supabase';
import { Header } from './Header';
import { SearchFilters } from './SearchFilters';
import { SweetCard } from './SweetCard';
import { SweetForm } from './SweetForm';

export function Dashboard() {
  const { 
    sweets, 
    loading, 
    error, 
    searchSweets, 
    addSweet, 
    updateSweet, 
    deleteSweet, 
    purchaseSweet, 
    restockSweet 
  } = useSweets();
  const { isAdmin } = useAuth();
  
  const [showForm, setShowForm] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(sweets.map(sweet => sweet.category))];
    return uniqueCategories.sort();
  }, [sweets]);

  const stats = useMemo(() => {
    const totalSweets = sweets.length;
    const totalStock = sweets.reduce((sum, sweet) => sum + sweet.quantity, 0);
    const outOfStock = sweets.filter(sweet => sweet.quantity === 0).length;
    const lowStock = sweets.filter(sweet => sweet.quantity > 0 && sweet.quantity < 10).length;

    return { totalSweets, totalStock, outOfStock, lowStock };
  }, [sweets]);

  const handleFormSubmit = async (data: any) => {
    setActionLoading('form');
    
    const result = editingSweet 
      ? await updateSweet(editingSweet.id, data)
      : await addSweet(data);
    
    setActionLoading(null);
    
    if (!result.error) {
      setShowForm(false);
      setEditingSweet(null);
    }
    
    return result;
  };

  const handleEdit = (sweet: Sweet) => {
    setEditingSweet(sweet);
    setShowForm(true);
  };

  const handleDelete = async (sweetId: string) => {
    if (!confirm('Are you sure you want to delete this sweet?')) return;
    
    setActionLoading(sweetId);
    await deleteSweet(sweetId);
    setActionLoading(null);
  };

  const handlePurchase = async (sweetId: string, quantity: number) => {
    setActionLoading(sweetId);
    const result = await purchaseSweet(sweetId, quantity);
    setActionLoading(null);
    return result;
  };

  const handleRestock = async (sweetId: string, quantity: number) => {
    setActionLoading(sweetId);
    const result = await restockSweet(sweetId, quantity);
    setActionLoading(null);
    return result;
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingSweet(null);
  };

  if (loading && sweets.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-3 text-gray-600">
              <Loader2 className="animate-spin" size={24} />
              <span>Loading sweet treats...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Section for Admins */}
        {isAdmin && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Package className="text-purple-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Sweets</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalSweets}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <TrendingUp className="text-green-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Stock</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalStock}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertCircle className="text-red-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Out of Stock</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.outOfStock}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <AlertCircle className="text-yellow-600" size={20} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Low Stock</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.lowStock}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Sweet Collection</h1>
            <p className="text-gray-600 mt-1">Discover our delicious selection of treats</p>
          </div>

          {isAdmin && (
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all duration-200"
            >
              <Plus size={20} />
              Add New Sweet
            </button>
          )}
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <SearchFilters
            onSearch={searchSweets}
            categories={categories}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="text-red-600" size={20} />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Sweets Grid */}
        {sweets.length === 0 && !loading ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🍭</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No sweets found</h3>
            <p className="text-gray-600">
              {isAdmin ? 'Add some delicious treats to get started!' : 'Check back later for new treats!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sweets.map((sweet) => (
              <SweetCard
                key={sweet.id}
                sweet={sweet}
                onEdit={isAdmin ? handleEdit : undefined}
                onDelete={isAdmin ? handleDelete : undefined}
                onPurchase={handlePurchase}
                onRestock={isAdmin ? handleRestock : undefined}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sweet Form Modal */}
      {showForm && (
        <SweetForm
          sweet={editingSweet}
          onSubmit={handleFormSubmit}
          onClose={closeForm}
        />
      )}
    </div>
  );
}