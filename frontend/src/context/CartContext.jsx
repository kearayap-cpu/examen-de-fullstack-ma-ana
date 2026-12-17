import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('asere_cart') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('asere_cart', JSON.stringify(cart));
  }, [cart]);

  /** Agregar producto respetando stock máximo */
  const addToCart = (product) => {
    if (!product) return { ok: false, message: 'Producto inválido' };
    const maxStock = product.stock != null ? Number(product.stock) : 0;
    if (maxStock <= 0) return { ok: false, message: 'Sin stock' };

    let result = { ok: true, message: 'Agregado al carrito' };
    setCart((prev) => {
      const exists = prev.find((i) => i.id === product.id);
      if (exists) {
        if (exists.cantidad >= maxStock) {
          result = { ok: false, message: `Máximo disponible: ${maxStock}` };
          return prev;
        }
        return prev.map((i) =>
          i.id === product.id
            ? { ...i, stock: maxStock, cantidad: Math.min(i.cantidad + 1, maxStock) }
            : i
        );
      }
      return [...prev, { ...product, stock: maxStock, cantidad: 1 }];
    });
    return result;
  };

  const updateQty = (id, cantidad) => {
    setCart((prev) => {
      const item = prev.find((i) => i.id === id);
      if (!item) return prev;
      const max = item.stock != null ? Number(item.stock) : 99;
      if (cantidad <= 0) return prev.filter((i) => i.id !== id);
      return prev.map((i) =>
        i.id === id ? { ...i, cantidad: Math.min(cantidad, max) } : i
      );
    });
  };

  const removeItem = (id) => setCart((prev) => prev.filter((i) => i.id !== id));
  const clearCart = () => setCart([]);
  const totalItems = cart.reduce((a, i) => a + i.cantidad, 0);
  const totalPrice = cart.reduce((a, i) => a + Number(i.price) * i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, updateQty, removeItem, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart dentro de CartProvider');
  return ctx;
}
