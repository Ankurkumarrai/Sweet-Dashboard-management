import { useState } from 'react';
import { ShoppingCart, CreditCard as Edit, Trash2, Package, Plus, Minus } from 'lucide-react';
import { Sweet } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

interface SweetCardProps {
  sweet: Sweet;
  onEdit?: (sweet: Sweet) => void;
  onDelete?: (sweetId: string) => void;
  onPurchase?: (sweetId: string, quantity: number) => Promise<{ error: string | null }>;
  onRestock?: (sweetId: string, quantity: number) => Promise<{ error: string | null }>;
}

export function SweetCard({ sweet, onEdit, onDelete, onPurchase, onRestock }: SweetCardProps) {
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [restockQuantity, setRestockQuantity] = useState(10);
  const [loading, setLoading] = useState(false);
  const [showRestockForm, setShowRestockForm] = useState(false);
  const { isAdmin } = useAuth();

  const handlePurchase = async () => {
    if (!onPurchase || purchaseQuantity <= 0 || purchaseQuantity > sweet.quantity) return;

    setLoading(true);
    const result = await onPurchase(sweet.id, purchaseQuantity);
    setLoading(false);

    if (!result.error) {
      setPurchaseQuantity(1);
    }
  };

  const handleRestock = async () => {
    if (!onRestock || restockQuantity <= 0) return;

    setLoading(true);
    const result = await onRestock(sweet.id, restockQuantity);
    setLoading(false);

    if (!result.error) {
      setRestockQuantity(10);
      setShowRestockForm(false);
    }
  };

  const isOutOfStock = sweet.quantity === 0;
  const maxPurchase = Math.min(sweet.quantity, 10);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="aspect-w-16 aspect-h-9 bg-gray-100">
        {sweet.image_url ? (
          <img
            src={sweet.image_url}
            alt={sweet.name}
            className="w-full h-48 object-cover"
          />
        ) : (
          <div className="w-full h-48 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
            <span className="text-4xl">🍬</span>
          </div>
        )}
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-xl font-semibold text-gray-900 line-clamp-1">{sweet.name}</h3>
          <span className="text-2xl font-bold text-purple-600">${sweet.price.toFixed(2)}</span>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            {sweet.category}
          </span>
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isOutOfStock
              ? 'bg-red-100 text-red-800'
              : sweet.quantity < 10
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-green-100 text-green-800'
          }`}>
            <Package size={12} />
            {sweet.quantity} in stock
          </span>
        </div>

        {sweet.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{sweet.description}</p>
        )}

        <div className="space-y-3">
          {!isOutOfStock && (
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setPurchaseQuantity(Math.max(1, purchaseQuantity - 1))}
                  disabled={purchaseQuantity <= 1}
                  className="p-2 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Minus size={16} />
                </button>
                <span className="px-3 py-2 min-w-[50px] text-center">{purchaseQuantity}</span>
                <button
                  onClick={() => setPurchaseQuantity(Math.min(maxPurchase, purchaseQuantity + 1))}
                  disabled={purchaseQuantity >= maxPurchase}
                  className="p-2 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                onClick={handlePurchase}
                disabled={loading || isOutOfStock}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                <ShoppingCart size={16} />
                {loading ? 'Purchasing...' : `Buy $${(sweet.price * purchaseQuantity).toFixed(2)}`}
              </button>
            </div>
          )}

          {isAdmin && (
            <div className="flex gap-2">
              <button
                onClick={() => setShowRestockForm(!showRestockForm)}
                className="flex items-center gap-2 px-3 py-2 text-green-600 border border-green-300 rounded-lg hover:bg-green-50 transition-colors duration-200"
                title="Restock"
              >
                <Package size={16} />
                <span className="text-sm">Restock</span>
              </button>

              {onEdit && (
                <button
                  onClick={() => onEdit(sweet)}
                  className="flex items-center gap-2 px-3 py-2 text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors duration-200"
                  title="Edit"
                >
                  <Edit size={16} />
                  <span className="text-sm">Edit</span>
                </button>
              )}

              {onDelete && (
                <button
                  onClick={() => onDelete(sweet.id)}
                  className="flex items-center gap-2 px-3 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors duration-200"
                  title="Delete"
                >
                  <Trash2 size={16} />
                  <span className="text-sm">Delete</span>
                </button>
              )}
            </div>
          )}

          {showRestockForm && isAdmin && (
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
              <input
                type="number"
                value={restockQuantity}
                onChange={(e) => setRestockQuantity(parseInt(e.target.value) || 0)}
                min="1"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Quantity to add"
              />
              <button
                onClick={handleRestock}
                disabled={loading || restockQuantity <= 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {loading ? 'Adding...' : 'Add Stock'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}