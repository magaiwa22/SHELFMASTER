
"use client";

import * as React from 'react';
import type { CartItem, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useProducts } from '@/hooks/use-products.tsx';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
}

const CartContext = React.createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = React.useState<CartItem[]>([]);
  const { products } = useProducts();
  const { toast } = useToast();

  const addToCart = (product: Product) => {
    const stock = product?.stock ?? 0;

    if (stock <= 0) {
      toast({
        variant: "destructive",
        title: "Out of Stock",
        description: `${product.name} is currently out of stock.`,
      });
      return;
    }
    
    const existingItem = cartItems.find((item) => item.id === product.id);
    const currentQuantityInCart = existingItem?.quantity ?? 0;

    if (currentQuantityInCart + 1 > stock) {
        toast({
            variant: "destructive",
            title: "Stock Limit Exceeded",
            description: `Only ${stock} units of ${product.name} are available.`,
        });
        return;
    }

    if (existingItem) {
        setCartItems(prevItems => prevItems.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        ));
    } else {
        setCartItems(prevItems => [...prevItems, { ...product, quantity: 1 }]);
    }
    
    toast({
        title: "Added to cart",
        description: `${product.name} has been added to your cart.`,
    });
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    const productInDB = products.find(p => p.id === productId);
    const stock = productInDB?.stock ?? 0;

    if (quantity > stock) {
        toast({
            variant: "destructive",
            title: "Stock Limit Exceeded",
            description: `Only ${stock} units of ${productInDB?.name} are available.`,
        });
        return;
    }

    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartTotal = React.useMemo(() => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cartItems]);

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = React.useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
