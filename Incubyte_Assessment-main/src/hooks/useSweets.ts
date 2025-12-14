import { useState, useEffect } from 'react';
import { supabase, Sweet, CreateSweetData, UpdateSweetData } from '../lib/supabase';

export function useSweets() {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSweets = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('sweets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setSweets(data || []);
        setError(null);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSweets();
  }, []);

  const searchSweets = async (query: string, category?: string, minPrice?: number, maxPrice?: number) => {
    try {
      setLoading(true);
      let queryBuilder = supabase
        .from('sweets')
        .select('*')
        .order('created_at', { ascending: false });

      if (query) {
        queryBuilder = queryBuilder.ilike('name', `%${query}%`);
      }

      if (category) {
        queryBuilder = queryBuilder.eq('category', category);
      }

      if (minPrice !== undefined) {
        queryBuilder = queryBuilder.gte('price', minPrice);
      }

      if (maxPrice !== undefined) {
        queryBuilder = queryBuilder.lte('price', maxPrice);
      }

      const { data, error } = await queryBuilder;

      if (error) {
        setError(error.message);
      } else {
        setSweets(data || []);
        setError(null);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const addSweet = async (sweetData: CreateSweetData) => {
    try {
      const { data, error } = await supabase
        .from('sweets')
        .insert([sweetData])
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }

      setSweets(prev => [data, ...prev]);
      return { data, error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      return { data: null, error: errorMessage };
    }
  };

  const updateSweet = async (id: string, sweetData: UpdateSweetData) => {
    try {
      const { data, error } = await supabase
        .from('sweets')
        .update(sweetData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }

      setSweets(prev => prev.map(sweet => sweet.id === id ? data : sweet));
      return { data, error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      return { data: null, error: errorMessage };
    }
  };

  const deleteSweet = async (id: string) => {
    try {
      const { error } = await supabase
        .from('sweets')
        .delete()
        .eq('id', id);

      if (error) {
        throw new Error(error.message);
      }

      setSweets(prev => prev.filter(sweet => sweet.id !== id));
      return { error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      return { error: errorMessage };
    }
  };

  const purchaseSweet = async (sweetId: string, quantity: number) => {
    try {
      const sweet = sweets.find(s => s.id === sweetId);
      if (!sweet) {
        throw new Error('Sweet not found');
      }

      if (sweet.quantity < quantity) {
        throw new Error('Not enough stock available');
      }

      const totalPrice = sweet.price * quantity;

      // Create purchase record
      const { error: purchaseError } = await supabase
        .from('purchases')
        .insert([{
          sweet_id: sweetId,
          user_id: (await supabase.auth.getUser()).data.user?.id,
          quantity,
          total_price: totalPrice,
        }]);

      if (purchaseError) {
        throw new Error(purchaseError.message);
      }

      // Update sweet quantity
      const newQuantity = sweet.quantity - quantity;
      const { data, error: updateError } = await supabase
        .from('sweets')
        .update({ quantity: newQuantity })
        .eq('id', sweetId)
        .select()
        .single();

      if (updateError) {
        throw new Error(updateError.message);
      }

      setSweets(prev => prev.map(s => s.id === sweetId ? data : s));
      return { error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      return { error: errorMessage };
    }
  };

  const restockSweet = async (sweetId: string, additionalQuantity: number) => {
    try {
      const sweet = sweets.find(s => s.id === sweetId);
      if (!sweet) {
        throw new Error('Sweet not found');
      }

      const newQuantity = sweet.quantity + additionalQuantity;
      const { data, error } = await supabase
        .from('sweets')
        .update({ quantity: newQuantity })
        .eq('id', sweetId)
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }

      setSweets(prev => prev.map(s => s.id === sweetId ? data : s));
      return { error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      return { error: errorMessage };
    }
  };

  return {
    sweets,
    loading,
    error,
    fetchSweets,
    searchSweets,
    addSweet,
    updateSweet,
    deleteSweet,
    purchaseSweet,
    restockSweet,
  };
}