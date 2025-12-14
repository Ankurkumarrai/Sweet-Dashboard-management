import { render, screen, fireEvent, waitFor } from '../utils/test-utils';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SweetCard } from '../../components/SweetCard';
import { Sweet } from '../../lib/supabase';

// Mock useAuth hook
const mockUseAuth = vi.fn();

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('SweetCard', () => {
  const mockSweet: Sweet = {
    id: '1',
    name: 'Chocolate Chip Cookie',
    category: 'Cookies',
    price: 2.50,
    quantity: 100,
    description: 'Delicious homemade cookie',
    image_url: 'https://example.com/cookie.jpg',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    created_by: 'admin-id',
  };

  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnPurchase = vi.fn();
  const mockOnRestock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({ isAdmin: false });
    mockOnPurchase.mockResolvedValue({ error: null });
    mockOnRestock.mockResolvedValue({ error: null });
  });

  it('renders sweet information correctly', () => {
    render(<SweetCard sweet={mockSweet} />);

    expect(screen.getByText('Chocolate Chip Cookie')).toBeInTheDocument();
    expect(screen.getByText('$2.50')).toBeInTheDocument();
    expect(screen.getByText('Cookies')).toBeInTheDocument();
    expect(screen.getByText('100 in stock')).toBeInTheDocument();
    expect(screen.getByText('Delicious homemade cookie')).toBeInTheDocument();
  });

  it('displays image when image_url is provided', () => {
    render(<SweetCard sweet={mockSweet} />);

    const image = screen.getByAltText('Chocolate Chip Cookie');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/cookie.jpg');
  });

  it('displays placeholder when no image_url', () => {
    const sweetWithoutImage = { ...mockSweet, image_url: undefined };
    render(<SweetCard sweet={sweetWithoutImage} />);

    expect(screen.getByText('🍬')).toBeInTheDocument();
  });

  it('handles out of stock items correctly', () => {
    const outOfStockSweet = { ...mockSweet, quantity: 0 };
    render(<SweetCard sweet={outOfStockSweet} />);

    expect(screen.getByText('0 in stock')).toBeInTheDocument();
    expect(screen.queryByText('Buy')).not.toBeInTheDocument();
  });

  it('allows quantity adjustment for purchase', () => {
    render(
      <SweetCard 
        sweet={mockSweet} 
        onPurchase={mockOnPurchase}
      />
    );

    const plusButton = screen.getByRole('button', { name: /plus/i });
    const minusButton = screen.getByRole('button', { name: /minus/i });
    
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('Buy $2.50')).toBeInTheDocument();

    fireEvent.click(plusButton);
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Buy $5.00')).toBeInTheDocument();

    fireEvent.click(minusButton);
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('handles purchase action', async () => {
    render(
      <SweetCard 
        sweet={mockSweet} 
        onPurchase={mockOnPurchase}
      />
    );

    const purchaseButton = screen.getByText('Buy $2.50');
    fireEvent.click(purchaseButton);

    await waitFor(() => {
      expect(mockOnPurchase).toHaveBeenCalledWith('1', 1);
    });
  });

  it('shows admin controls when user is admin', () => {
    mockUseAuth.mockReturnValue({ isAdmin: true });

    render(
      <SweetCard 
        sweet={mockSweet} 
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onRestock={mockOnRestock}
      />
    );

    expect(screen.getByText('Restock')).toBeInTheDocument();
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('handles edit action', () => {
    mockUseAuth.mockReturnValue({ isAdmin: true });

    render(
      <SweetCard 
        sweet={mockSweet} 
        onEdit={mockOnEdit}
      />
    );

    fireEvent.click(screen.getByText('Edit'));
    expect(mockOnEdit).toHaveBeenCalledWith(mockSweet);
  });

  it('handles delete action', () => {
    mockUseAuth.mockReturnValue({ isAdmin: true });

    render(
      <SweetCard 
        sweet={mockSweet} 
        onDelete={mockOnDelete}
      />
    );

    fireEvent.click(screen.getByText('Delete'));
    expect(mockOnDelete).toHaveBeenCalledWith('1');
  });

  it('shows restock form when restock button is clicked', () => {
    mockUseAuth.mockReturnValue({ isAdmin: true });

    render(
      <SweetCard 
        sweet={mockSweet} 
        onRestock={mockOnRestock}
      />
    );

    fireEvent.click(screen.getByText('Restock'));
    
    expect(screen.getByPlaceholderText('Quantity to add')).toBeInTheDocument();
    expect(screen.getByText('Add Stock')).toBeInTheDocument();
  });

  it('handles restock action', async () => {
    mockUseAuth.mockReturnValue({ isAdmin: true });

    render(
      <SweetCard 
        sweet={mockSweet} 
        onRestock={mockOnRestock}
      />
    );

    fireEvent.click(screen.getByText('Restock'));
    
    const quantityInput = screen.getByPlaceholderText('Quantity to add');
    fireEvent.change(quantityInput, { target: { value: '20' } });

    const addStockButton = screen.getByText('Add Stock');
    fireEvent.click(addStockButton);

    await waitFor(() => {
      expect(mockOnRestock).toHaveBeenCalledWith('1', 20);
    });
  });

  it('limits maximum purchase quantity', () => {
    const lowStockSweet = { ...mockSweet, quantity: 3 };
    
    render(
      <SweetCard 
        sweet={lowStockSweet} 
        onPurchase={mockOnPurchase}
      />
    );

    const plusButton = screen.getByRole('button', { name: /plus/i });
    
    // Click plus button multiple times
    fireEvent.click(plusButton);
    fireEvent.click(plusButton);
    fireEvent.click(plusButton);
    fireEvent.click(plusButton);

    // Should be limited to available stock (3)
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('shows correct stock status colors', () => {
    const lowStockSweet = { ...mockSweet, quantity: 5 };
    const { rerender } = render(<SweetCard sweet={lowStockSweet} />);

    // Low stock should have yellow styling
    expect(screen.getByText('5 in stock')).toHaveClass('bg-yellow-100', 'text-yellow-800');

    // Out of stock should have red styling
    const outOfStockSweet = { ...mockSweet, quantity: 0 };
    rerender(<SweetCard sweet={outOfStockSweet} />);
    expect(screen.getByText('0 in stock')).toHaveClass('bg-red-100', 'text-red-800');
  });
});