import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem } from '../types';

interface CartContextType {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (varianteId: number) => void;
  updateQuantity: (varianteId: number, cantidad: number) => void;
  clearCart: () => void;
  subtotal: number;
  descuento: number;
  total: number;
  count: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    const stored = localStorage.getItem('cart');
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (item: CartItem) => {
    setItems(prev => {
      const existing = prev.find(i => i.varianteId === item.varianteId);
      if (existing) {
        return prev.map(i =>
          i.varianteId === item.varianteId
            ? { ...i, cantidad: Math.min(i.cantidad + item.cantidad, i.stockDisponible) }
            : i
        );
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (varianteId: number) => {
    setItems(prev => prev.filter(i => i.varianteId !== varianteId));
  };

  const updateQuantity = (varianteId: number, cantidad: number) => {
    setItems(prev =>
      prev.map(i =>
        i.varianteId === varianteId
          ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.stockDisponible)) }
          : i
      )
    );
  };

  const clearCart = () => setItems([]);

  const precioItem = (i: CartItem) => i.precioPromocional ?? i.precio;
  const subtotal = items.reduce((acc, i) => acc + precioItem(i) * i.cantidad, 0);
  const _subtotalOriginal = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  const descuento = Math.max(0, _subtotalOriginal - subtotal);
  const total = subtotal;
  const count = items.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, subtotal, descuento, total, count }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart debe usarse dentro de CartProvider');
  return context;
}