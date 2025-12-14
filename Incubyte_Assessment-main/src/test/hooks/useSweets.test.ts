import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useSweets } from '../../hooks/useSweets';

const mockSweets = [
  {
    id: '1',
    name: 'Chocolate Chip Cookie',
    category: 'Cookies',
    price: 2.50,
    quantity: 100,
    description: 'Delicious cookie',
    image_url: 'https://example.com/cookie.jpg',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    created_by: 'admin-id',
  },
  {
    id: '2',
    name: 'Gummy Bears',
    category: 'Gummies',
    price: 1.99,
    quantity: 50,
    description: 'Chewy gummy bears',
    image_url: 'https://example.com/gummies.jpg',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    created_by: 'admin-id',
  },
];

// Mock Supabase
const mockSupabase = {
  from: vi.fn(() => ({
    select: vi.fn(() => ({
      order: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(),
        })),
        ilike: vi.fn(() => ({
          eq: vi.fn(() => ({
            gte: vi.fn(() => ({
              lte: vi.fn(),
            })),
          })),
        })),
      })),
      eq: vi.fn(() => ({
        single: vi.fn(),
      })),
    })),
    insert: vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn(),
      })),
    })),
    update: vi.fn(() => ({
      eq: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(),
        })),
      })),
    })),
    delete: vi.fn(() => ({
      eq: vi.fn(),
    })),
  })),
  auth: {
    getUser: vi.fn(),
  },
};

vi.mock('../../lib/supabase', () => ({
  supabase: mockSupabase,
}));

describe('useSweets', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Default successful response
    mockSupabase.from().select().order.mockResolvedValue({
      data: mockSweets,
      error: null,
    });
  });

  it('should fetch sweets on mount', async () => {
    const { result } = renderHook(() => useSweets());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.sweets).toEqual(mockSweets);
    expect(result.current.error).toBe(null);
  });

  it('should handle fetch error', async () => {
    const errorMessage = 'Failed to fetch';
    mockSupabase.from().select().order.mockResolvedValue({
      data: null,
      error: { message: errorMessage },
    });

    const { result } = renderHook(() => useSweets());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.sweets).toEqual([]);
    expect(result.current.error).toBe(errorMessage);
  });

  it('should add a new sweet successfully', async () => {
    const newSweet = {
      name: 'New Candy',
      category: 'Hard Candy',
      price: 3.99,
      quantity: 25,
      description: 'A new candy',
      image_url: 'https://example.com/candy.jpg',
    };

    const addedSweet = {
      id: '3',
      ...newSweet,
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z',
      created_by: 'admin-id',
    };

    mockSupabase.from().insert().select().single.mockResolvedValue({
      data: addedSweet,
      error: null,
    });

    const { result } = renderHook(() => useSweets());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const addResult = await result.current.addSweet(newSweet);

    expect(addResult.error).toBe(null);
    expect(addResult.data).toEqual(addedSweet);
    expect(result.current.sweets[0]).toEqual(addedSweet);
  });

  it('should handle add sweet error', async () => {
    const errorMessage = 'Name already exists';
    mockSupabase.from().insert().select().single.mockResolvedValue({
      data: null,
      error: { message: errorMessage },
    });

    const { result } = renderHook(() => useSweets());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const newSweet = {
      name: 'Duplicate Name',
      category: 'Cookies',
      price: 2.50,
      quantity: 10,
    };

    const addResult = await result.current.addSweet(newSweet);

    expect(addResult.error).toBe(errorMessage);
    expect(addResult.data).toBe(null);
  });

  it('should update a sweet successfully', async () => {
    const updatedSweet = {
      ...mockSweets[0],
      price: 3.00,
      quantity: 75,
    };

    mockSupabase.from().update().eq().select().single.mockResolvedValue({
      data: updatedSweet,
      error: null,
    });

    const { result } = renderHook(() => useSweets());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const updateResult = await result.current.updateSweet('1', {
      price: 3.00,
      quantity: 75,
    });

    expect(updateResult.error).toBe(null);
    expect(updateResult.data).toEqual(updatedSweet);
  });

  it('should delete a sweet successfully', async () => {
    mockSupabase.from().delete().eq.mockResolvedValue({
      error: null,
    });

    const { result } = renderHook(() => useSweets());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const deleteResult = await result.current.deleteSweet('1');

    expect(deleteResult.error).toBe(null);
    expect(result.current.sweets).not.toContain(
      expect.objectContaining({ id: '1' })
    );
  });

  it('should handle purchase sweet successfully', async () => {
    const mockUser = { id: 'user-123' };
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockUser },
    });

    mockSupabase.from().insert.mockResolvedValue({
      error: null,
    });

    const updatedSweet = {
      ...mockSweets[0],
      quantity: 95, // 100 - 5
    };

    mockSupabase.from().update().eq().select().single.mockResolvedValue({
      data: updatedSweet,
      error: null,
    });

    const { result } = renderHook(() => useSweets());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const purchaseResult = await result.current.purchaseSweet('1', 5);

    expect(purchaseResult.error).toBe(null);
    
    // Find the updated sweet in the state
    const updatedSweetInState = result.current.sweets.find(s => s.id === '1');
    expect(updatedSweetInState?.quantity).toBe(95);
  });

  it('should handle purchase with insufficient stock', async () => {
    const { result } = renderHook(() => useSweets());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Try to purchase more than available (cookie has 100, trying to buy 150)
    const purchaseResult = await result.current.purchaseSweet('1', 150);

    expect(purchaseResult.error).toBe('Not enough stock available');
  });

  it('should restock a sweet successfully', async () => {
    const updatedSweet = {
      ...mockSweets[0],
      quantity: 110, // 100 + 10
    };

    mockSupabase.from().update().eq().select().single.mockResolvedValue({
      data: updatedSweet,
      error: null,
    });

    const { result } = renderHook(() => useSweets());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const restockResult = await result.current.restockSweet('1', 10);

    expect(restockResult.error).toBe(null);
    
    const updatedSweetInState = result.current.sweets.find(s => s.id === '1');
    expect(updatedSweetInState?.quantity).toBe(110);
  });

  it('should search sweets by name', async () => {
    const searchResults = [mockSweets[0]]; // Only cookie
    
    const mockSearchQuery = mockSupabase.from().select().order();
    mockSearchQuery.ilike.mockReturnValue(mockSearchQuery);
    mockSearchQuery.ilike().mockResolvedValue({
      data: searchResults,
      error: null,
    });

    const { result } = renderHook(() => useSweets());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await result.current.searchSweets('cookie');

    expect(mockSearchQuery.ilike).toHaveBeenCalledWith('name', '%cookie%');
  });
});